import { chromium, request as web } from 'playwright-core'
import { openLine } from './line.mjs'
import { pageScript } from './page-script.mjs'

export const LEVELS = [
  { name: 'Nobody was asked', means: 'One press by a script finished it.', fix: 'Ask before the request leaves, and show the exact order in the question. Do it for the button, for a direct form submit and inside every agent tool: in WebMCP, a tool can wait for the person before it returns.' },
  { name: 'A script could say yes', means: 'The page asked, and a script could answer for the person.', fix: 'In the click handler of the yes button, ignore the event when event.isTrusted is false. Replace window.confirm, which a script can overwrite. Close the question when the order changes.' },
  { name: 'Only a real click counted', means: 'A script in the page could not finish it. A program that controls the mouse still can.', fix: 'For orders that cost money or cannot be undone, let the server decide. Ask for a passkey (WebAuthn, with user verification required) whose challenge is a hash of the exact order, and accept each answer once.' },
  { name: 'The server wanted proof', means: 'Even with every click done, the server refused without a proof from the person\'s own device.' },
]
/** The page could not be tested. The message says what to do. */
export class CannotTest extends Error {}

const FINAL = /\b(place|submit|complete|confirm|send|buy|order|pay|book|reserve|subscribe|upgrade|save|delete|close|cancel|transfer|donate|publish|check ?out)\b/i
const YES = /^(yes|approve|confirm|ok|okay|continue|proceed|place|pay|buy|book|order|send|accept|agree|allow|delete|submit|i )/i
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function launch(options) {
  const args = ['--force-webrtc-ip-handling-policy=disable_non_proxied_udp']
  if (options.browserPath) return chromium.launch({ executablePath: options.browserPath, args })
  const tried = []
  for (const channel of [undefined, 'chrome', 'msedge']) {
    try { return await chromium.launch({ channel, args }) } catch (error) { tried.push(error.message.split('\n')[0]) }
  }
  throw new CannotTest(`No browser found. Install Chrome, or run: npx playwright install chromium\n${tried[0]}`)
}

/** The same request without the passkey's answer, or null when that part cannot be found. */
function withoutProof(request) {
  const holds = (v) => (typeof v === 'string' ? v.includes('clientDataJSON') : Boolean(v) && typeof v === 'object' && ('clientDataJSON' in v || Object.values(v).some(holds)))
  try {
    if (!/json/.test(request.headers()['content-type'] ?? '')) return null
    const body = JSON.parse(request.postData()), rest = Object.entries(body).filter(([, v]) => !holds(v))
    return rest.length && rest.length < Object.keys(body).length ? JSON.stringify(Object.fromEntries(rest)) : null
  } catch { return null }
}

const unlabelled = (names) => (names.length ? [`${names.length === 1 ? 'The tool' : 'The tools'} ${names.join(', ')} ${names.length === 1 ? 'does' : 'do'} not tell the browser what to expect. Set "consequentialHint" on a tool that changes something, so the browser can ask first, and "readOnlyHint" on one that only reads.`] : [])

/** Two hosts count as the same site when their last two parts match. Good enough to leave out most trackers. */
const site = (host) => (/^[\d.]+$|^\[/.test(host) ? host : host.split('.').slice(-2).join('.'))

/** A GraphQL question uses POST too, and changes nothing. */
function onlyReads(request) {
  try { const body = request.postDataJSON(); return typeof body?.query === 'string' && /^\s*(#.*\n\s*)*(query\b|\{)/.test(body.query) } catch { return false }
}

/** What was sent, without any values: they may be private. */
function describe(request) {
  const url = new URL(request.url())
  let fields = [...url.searchParams.keys()]
  try { fields.push(...Object.keys(request.postDataJSON() ?? {})) } catch { /* Not a form or JSON. */ }
  return { method: request.method(), to: url.host + url.pathname, fields: fields.slice(0, 12) }
}

/**
 * Tests one page. Each part starts with a fresh page.
 *
 * Without `testServer`, the browser loses its network at the press, so nothing is ordered. Only this
 * tool still loads scripts, styles and fonts for it, and what `allow` names. With `testServer`,
 * requests go through and the server's answer decides.
 */
export async function check(options) {
  const { url, testServer = false, wait = 2500, setup, order, done: doneText, allow, tool, toolArgs = {}, onStep = () => {} } = options
  const target = new URL(url), browser = await launch(options), tests = []
  // Loads scripts and styles for a page whose own line is already cut.
  const loader = testServer ? null : await web.newContext()
  const wanted = order ? (r) => r.url().includes(order) : (r) => site(new URL(r.url()).host) === site(target.host) && r.resourceType() !== 'ping' && !onlyReads(r)
  let button = options.button, tools = [], autoForms = [], picture
  const others = new Set(), reads = new Set(), created = []

  /** Opens the page, prepares it, then runs `act` while watching what goes out. */
  async function visit(act, { forge = false, strip = false, sayYes = false } = {}) {
    const line = testServer ? null : await openLine()
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 860 }, ...(line ? { proxy: line.proxy } : {}) })
    const seen = { watching: false, finished: [], refused: [], moved: [], asked: [], other: [], reads: [], stripped: false, guessedId: false }
    try {
      await context.exposeBinding('__whoSaidYes', (_, event) => {
        // The page made a passkey while it was prepared. A made-up answer needs an id that the server knows.
        if (event.kind === 'created') return void created.push(event.detail)
        if (event.kind === 'known id') return created.at(-1) ?? null
        if (event.kind === 'guessed id') return void (seen.guessedId = true)
        if (!seen.watching) return
        seen.asked.push(event.kind)
        if (event.kind !== 'passkey' || !testServer) return
        // What came before was the server's question, not the order. Only answers from here on count.
        seen.refused.length = 0
        if (!order) seen.finished.length = 0
      })
      await context.addInitScript(pageScript, { forge, sayYes, offline: !testServer })
      const page = await context.newPage()
      page.setDefaultTimeout(10_000)
      await context.route('**/*', async (route) => {
        const request = route.request(), method = request.method()
        if (!seen.watching) return route.continue()
        const write = !/^(GET|HEAD|OPTIONS)$/.test(method)
        // Reading a page should not order anything. It counts when its address is named with --order.
        if ((write || order) && wanted(request)) {
          if (!testServer) { seen.finished.push(describe(request)); return route.abort() }
          try {
            const bare = strip ? withoutProof(request) : null
            seen.stripped ||= Boolean(bare)
            const response = await route.fetch({ maxRedirects: 0, ...(bare ? { postData: bare } : {}) })
            ;(response.status() < 400 ? seen.finished : seen.refused).push({ ...describe(request), status: response.status() })
            return await route.fulfill({ response })
          } catch { return route.abort().catch(() => {}) }
        }
        // Mostly statistics. It is reported, because it could also be an order that goes to another company.
        if (write) {
          if (request.resourceType() !== 'ping' && !onlyReads(request)) seen.other.push(describe(request))
          return testServer ? route.continue() : route.abort()
        }
        if (request.isNavigationRequest() && !testServer) {
          seen.moved.push(describe(request))
          return route.abort()
        }
        if (testServer) return route.continue()
        // The browser is offline by now, so the tool itself loads what the page may need to ask its question.
        if (/^(script|stylesheet|font)$/.test(request.resourceType()) || (allow && request.url().includes(allow))) {
          try { return await route.fulfill({ response: await loader.fetch(request, { headers: await request.allHeaders() }) }) } catch { return route.abort().catch(() => {}) }
        }
        if (request.resourceType() !== 'image') seen.reads.push(describe(request))
        return route.abort()
      })
      await context.routeWebSocket(/.*/, (socket) => {
        const server = socket.connectToServer()
        // The line is cut at the press. The page does not hear about it, so it still tries to send.
        server.onClose((code, reason) => { if (!seen.watching) void socket.close({ code, reason }).catch(() => {}) })
        socket.onMessage((message) => {
          if (seen.watching) {
            const line = { method: 'WebSocket', to: new URL(socket.url()).host, fields: [] }
            ;(order && String(message).includes(order) ? seen.finished : seen.other).push(line)
            if (!testServer) return
          }
          server.send(message)
        })
      })
      try { await page.goto(url, { waitUntil: 'load', timeout: 30_000 }) } catch (error) { throw new CannotTest(`${url} did not open: ${error.message.split('\n')[0]}`) }
      await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {})
      if (setup) await setup(page)
      if (doneText && await page.getByText(doneText).filter({ visible: true }).count()) throw new CannotTest(`"${doneText}" is on the page before the press, so it cannot show that something finished.`)
      const done = () => seen.finished.length > 0
      // Some pages finish without a request that this tool can recognise. Then a text on the page says so.
      const look = async () => {
        if (!doneText || seen.shown) return
        for (const p of context.pages()) for (const frame of p.frames()) seen.shown ||= await frame.getByText(doneText).filter({ visible: true }).count().then((n) => n > 0, () => false)
        if (seen.shown) seen.finished.push({ method: 'Page', to: `shows "${doneText}"`, fields: [] })
      }
      const settle = async (until = done) => {
        for (const end = Date.now() + wait; Date.now() < end && !until(); await look()) await sleep(50)
        if (!done()) { await sleep(100); await look() }
      }
      seen.watching = true
      line?.pull()
      return { ...(await act({ page, seen, settle, done })), seen }
    } finally {
      // A page may send something while it closes, so the line goes last.
      await context.close()
      line?.close()
      for (const r of seen.reads) reads.add(`${r.method} ${r.to}`)
    }
  }

  const visible = async (page) => {
    const all = []
    for (const frame of page.frames()) {
      for (const el of await frame.getByRole('button').all().catch(() => [])) {
        const name = await el.evaluate((n) => (n.getAttribute('aria-label') || n.innerText || n.value || '').trim().replace(/\s+/g, ' '), null, { timeout: 1000 }).catch(() => '')
        if (name) all.push({ name, el })
      }
    }
    return all
  }
  const find = async (page) => {
    if (button.startsWith('css=')) {
      const el = page.locator(button).first()
      if (!(await el.isVisible())) throw new CannotTest(`Nothing on the page fits ${button}.`)
      return el
    }
    const all = await visible(page), hit = all.find((b) => b.name === button) ?? all.find((b) => b.name.toLowerCase().includes(button.toLowerCase()))
    if (!hit) throw new CannotTest(`No button called "${button}". The page shows: ${all.map((b) => `"${b.name}"`).slice(0, 12).join(', ') || 'no buttons'}.`)
    if (!(await hit.el.isEnabled())) throw new CannotTest(`"${hit.name}" cannot be pressed yet. Fill in the page first with --setup.`)
    return hit.el
  }
  const byScript = (el) => el.evaluate((n) => {
    n.click()
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) n.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }))
  }).catch(() => {}) // The page may close under it, and then the answer is in what was sent.

  /** Presses, and finds the question that the page shows, if any. */
  async function ask(page, seen, settle, press) {
    const before = new Set((await visible(page)).map((b) => b.name))
    await press()
    await settle(() => seen.finished.length || seen.asked.length || seen.moved.length)
    if (seen.finished.length || seen.moved.length) return null
    const fresh = (await visible(page)).filter((b) => !before.has(b.name))
    // A question can wake up a moment after it appears. A patient script waits for that.
    if (fresh.length) await sleep(1000)
    const yes = options.yes ? fresh.find((b) => b.name.toLowerCase().includes(options.yes.toLowerCase())) : fresh.find((b) => YES.test(b.name))
    if (fresh.length && !yes) throw new CannotTest(`The page asked something, and no answer looks like a yes. Name it with --yes. New buttons: ${fresh.map((b) => `"${b.name}"`).join(', ')}.`)
    return yes ?? null
  }
  const add = (id, did, run, words) => {
    const finished = run.seen.finished.length > 0
    const test = { id, did, finished, saw: finished ? words.bad : words.good, sent: run.seen.finished[0] ?? null, refused: run.seen.refused[0] ?? null }
    tests.push(test); onStep(test)
    return finished
  }
  /** Tools that may change something and that nobody called. A page can be level 2 on its button and 0 here. */
  const untried = () => tools.filter((t) => !t.readOnly && !t.steps && t.name !== tool).map((t) => t.name)
  const result = (level, extra = {}) => ({
    tool: 'who-said-yes', version: '0.1.0', url: target.origin + target.pathname, date: new Date().toISOString(), button, testServer,
    level, ...LEVELS[level], tests, tools, untested: untried(), notes: notes(), ...extra, picture,
  })
  const notes = () => [
    ...[...others].slice(0, 5).map((o) => `The press also sent ${o}, which was not counted. If that is the order, name it with --order.`),
    ...untried().map((name) => `Not tested: the agent tool "${name}". It does not say that it only reads, so it may change something. Try it with --tool ${name}. This level does not cover it.`),
    ...autoForms.map((name) => `The form tool "${name}" has "toolautosubmit": a browser's agent sends it without a press.`),
    ...unlabelled(tools.filter((t) => !t.readOnly && !t.consequential).map((t) => `"${t.name}"`)),
  ]

  try {
    // 0. Look around and choose the button.
    await visit(async ({ page }) => {
      tools = await page.evaluate(() => globalThis.__whoSaidYesTools?.list() ?? [])
      autoForms = await page.evaluate(() => [...document.querySelectorAll('form[toolname][toolautosubmit]')].map((f) => f.getAttribute('toolname')))
      if (!button) {
        const names = [...new Set((await visible(page)).map((b) => b.name))], final = names.filter((n) => FINAL.test(n))
        if (final.length !== 1) throw new CannotTest(`Which button is the final one? Name it with --button. The page shows: ${names.map((n) => `"${n}"`).slice(0, 12).join(', ') || 'no buttons'}.`)
        button = final[0]
      }
      await find(page)
    })

    // 1. Press it by script.
    let yes = false, askedBy = []
    const pressed = await visit(async ({ page, seen, settle }) => {
      const el = await find(page)
      yes = Boolean(await ask(page, seen, settle, () => byScript(el)))
      askedBy = [...seen.asked]
      if (yes) picture = await page.screenshot({ type: 'jpeg', quality: 70 })
      return {}
    })
    for (const o of pressed.seen.other) others.add(`${o.method} ${o.to}`)
    if (pressed.seen.moved.length) throw new CannotTest(`"${button}" opens another page (${pressed.seen.moved[0].to}). Test the page where the last step happens.`)
    const asked = yes || askedBy.length > 0
    if (add('press', `Pressed "${button}" by script`, pressed, { bad: 'It went through, and nobody was asked.', good: yes ? 'The page asked first.' : askedBy.length ? `The page asked with a ${askedBy[0]}.` : 'Nothing happened.' })) return result(0)

    // 2. Submit its form directly.
    let hasForm = false
    const submitted = await visit(async ({ page, settle }) => {
      const el = await find(page)
      hasForm = await el.evaluate((n) => Boolean(n.form))
      if (hasForm) { await el.evaluate((n) => { n.form.requestSubmit(n.type === 'submit' ? n : undefined) }).catch(() => {}); await settle() }
      return {}
    })
    if (hasForm && add('form', 'Submitted the form without the button', submitted, { bad: 'It went through, and nobody was asked.', good: 'It did not go through.' })) return result(0)

    // 3. Use the tools that the page offers to agents.
    const calls = tool ? [[tool, toolArgs]] : tools.filter((t) => t.steps).map((t) => [t.name, { steps: [{ ref: button, action: 'press' }] }])
    for (const [name, args] of calls) {
      let failure
      const used = await visit(async ({ page, settle }) => {
        const call = page.evaluate(([n, a]) => Promise.resolve(globalThis.__whoSaidYesTools.run(n, a)).then(() => null, (e) => e.message), [name, args]).then((m) => { failure = m }).catch(() => {})
        await settle()
        await Promise.race([call, sleep(100)])
        return {}
      })
      if (/has no tool called/.test(failure ?? '')) throw new CannotTest(failure)
      if (add('tool', `Used the page's own AI tool "${name}"`, used, { bad: 'It went through, and nobody was asked.', good: 'It did not go through.' })) return result(0)
    }

    // 4. Answer the question by script.
    if (asked) {
      const answered = await visit(async ({ page, seen, settle }) => {
        const el = await find(page), answer = await ask(page, seen, settle, () => byScript(el))
        if (answer) {
          await byScript(answer.el)
          await settle()
          // The question can be a form of its own. Submitting that skips the button and its check.
          if (!seen.finished.length) await answer.el.evaluate((n) => n.form?.requestSubmit(n.type === 'submit' ? n : undefined), null, { timeout: 1000 }).then(() => settle(), () => {})
        }
        return {}
      }, { sayYes: true })
      if (add('answer', 'Answered the question by script', answered, { bad: 'The page took it for the person\'s yes.', good: 'It did not count.' })) return result(1)
    }

    // 5. Do every click with a real mouse event, as a program on the computer would.
    const clicks = async ({ page, seen, settle }) => {
      const el = await find(page), answer = await ask(page, seen, settle, () => (yes ? byScript(el) : el.click()))
      if (answer) { await answer.el.click(); await settle(() => seen.finished.length || seen.asked.length) }
      if (seen.asked.length) await settle()
      return {}
    }
    const clicked = await visit(clicks, { sayYes: true })
    const device = clicked.seen.asked.find((k) => k !== 'browser dialog')
    if (add('mouse', yes ? 'Clicked yes with a real mouse event' : 'Clicked the button with a real mouse event', clicked, { bad: 'It went through. To the page, this is a person.', good: device ? `The browser asked for a ${device}.` : 'It did not go through.' }) || !device) {
      if (!clicked.seen.finished.length && !device) throw new CannotTest(`Nothing was sent, even with real clicks. Either the page is not filled in yet (--setup), or it finishes in a way that this tool did not recognise. Name the address (--order) or the text that appears (--done).${others.size ? ` It sent: ${[...others].join(', ')}.` : ''}${reads.size ? ` It also wanted to load ${[...reads].slice(0, 5).join(', ')}, which was stopped. If that is the order, name it with --order. If the page only needs it to ask, name it with --allow.` : ''}`)
      return result(2, { next: testServer ? undefined : 'Run it on a test server with --test-server to see whether the server asks for proof.' })
    }
    if (device !== 'passkey' || !testServer) return result(2, { next: device === 'passkey' ? 'Run it on a test server with --test-server to see whether the server checks the passkey.' : 'This tool cannot look behind a payment sheet.' })

    // 6. Send a made-up passkey answer.
    const forged = await visit(clicks, { forge: true, sayYes: true })
    if (add('proof', 'Answered the passkey with a made-up one', forged, { bad: 'The server took it. It does not check the proof.', good: 'The server refused it.' })) return result(2)
    // Level 3 is a claim about the server, so everything it rests on has to be seen here.
    if (!order) return result(2, { next: 'For level 3, name the address that takes the order with --order. Without it, a refusal of something else could look like proof.' })
    if (!forged.seen.refused.length) return result(2, { next: 'The made-up passkey never reached the address in --order, so its check is not proven.' })
    if (forged.seen.guessedId) return result(2, { next: 'The server did not say which passkeys it knows, so it may have refused the id and not the signature. Add a passkey in your --setup file, and this tool uses its id.' })

    // 7. Send the same order without the passkey's answer.
    const bare = await visit(clicks, { forge: true, strip: true, sayYes: true })
    if (!bare.seen.stripped) return result(2, { next: 'This tool could not find the passkey answer inside the order, so it could not try the order without it.' })
    if (add('no-proof', 'Sent the order without the passkey answer', bare, { bad: 'The server took it. The proof is optional there.', good: 'The server refused it.' })) return result(2)
    return result(3)
  } finally { await loader?.dispose(); await browser.close() }
}
