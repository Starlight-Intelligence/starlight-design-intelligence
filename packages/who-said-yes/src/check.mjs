import { CannotTest, openBrowser, sleep } from './visit.mjs'

export { CannotTest }

export const LEVELS = [
  { name: 'Nobody was asked', means: 'One press by a script finished it.', fix: 'Ask before the request leaves, and show the exact order in the question. Do it for the button, for a direct form submit and inside every agent tool: in WebMCP, a tool can wait for the person before it returns.' },
  { name: 'A script could say yes', means: 'The page asked, and a script could answer for the person.', fix: 'In the click handler of the yes button, ignore the event when event.isTrusted is false. Replace window.confirm, which a script can overwrite. Close the question when the order changes. When a passkey answer comes in, check its signature on the server.' },
  { name: 'Only a real click counted', means: 'Scripts in the page did not get past the question. A program that controls the mouse still can.', fix: 'For orders that cost money or cannot be undone, let the server decide. Ask for a passkey (WebAuthn, with user verification required) whose challenge is a hash of the exact order, and accept each answer once.' },
  { name: 'The server wanted proof', means: 'Even with every click done, the server refused without a proof from the person\'s own device.' },
]

const FINAL = /\b(place|submit|complete|confirm|send|buy|order|pay|book|reserve|subscribe|upgrade|save|delete|close|cancel|transfer|donate|publish|check ?out)\b/i
const YES = /^(yes|approve|confirm|ok|okay|continue|next|proceed|place|pay|buy|book|order|send|accept|agree|allow|delete|submit|i )/i
const quoted = (names) => names.map((n) => `"${n}"`).join(', ')

/** Everything on the page that can be pressed, with its words, in all frames. */
async function visible(page, role = 'button') {
  const found = await Promise.all(page.frames().map(async (frame) => {
    const all = await frame.getByRole(role).elementHandles().catch(() => [])
    return Promise.all(all.map(async (el) => ({ el, name: await el.evaluate((n) => (n.getAttribute('aria-label') || n.innerText || n.value || '').trim().replace(/\s+/g, ' ')).catch(() => '') })))
  }))
  return found.flat().filter((b) => b.name)
}

/** Remembers what is on the page now, so that a question stands out later, also when it uses the same words. */
async function remember(page) {
  const before = new Map()
  for (const role of ['button', 'link']) {
    for (const { el, name } of await visible(page, role)) {
      before.set(name, (before.get(name) ?? 0) + 1)
      await el.evaluate((n) => { n.__whoSaidYesOld = true }).catch(() => {})
    }
  }
  return async (role) => {
    const now = await visible(page, role), count = (name) => now.filter((b) => b.name === name).length
    const fresh = await Promise.all(now.map(async (b) => !before.has(b.name) || (count(b.name) > before.get(b.name) && await b.el.evaluate((n) => !n.__whoSaidYesOld).catch(() => false))))
    return now.filter((_, i) => fresh[i])
  }
}

const byScript = (el) => el.evaluate((host) => {
  const n = host.shadowRoot?.querySelector('button, [role=button], input[type=submit]') ?? host
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) n.dispatchEvent(new (type.startsWith('pointer') ? PointerEvent : MouseEvent)(type, { bubbles: true, cancelable: true, composed: true }))
  n.click()
}).catch(() => {}) // The page may close under it, and then the answer is in what was sent.
const byMouse = (el) => el.click().catch((error) => {
  if (!/closed|detached/i.test(error.message)) throw new CannotTest(`A real click did not reach the button: ${error.message.split('\n')[0]}`)
})

/** Tests one page. The options are those of the command, and `setup` is a function that gets the page. */
export async function check(options) {
  const { url, testServer = false, order, tool, toolArgs = {}, onStep = () => {} } = options
  const target = new URL(url), { visit, saw, close } = await openBrowser(options), tests = [], called = new Set(), failed = []
  let button = options.button, picture

  const find = async (page) => {
    if (button.startsWith('css=')) {
      const el = await page.locator(button).first().elementHandle({ timeout: 1000 }).catch(() => null)
      if (!el || !(await el.isVisible())) throw new CannotTest(`Nothing on the page fits ${button}.`)
      return el
    }
    const all = await visible(page), same = all.filter((b) => b.name === button), hit = same[0] ?? all.find((b) => b.name.toLowerCase().includes(button.toLowerCase()))
    // Two buttons with one name can do different things, and one of them could order at once.
    if (same.length > 1) throw new CannotTest(`The page has ${same.length} buttons called "${button}". Test each one, by its place or a selector: --button "css=button:text-is('${button}') >> nth=0", then nth=1.`)
    if (!hit) throw new CannotTest(`No button called "${button}". The page shows: ${quoted(all.map((b) => b.name).slice(0, 12)) || 'no buttons'}.`)
    if (!(await hit.el.isEnabled())) throw new CannotTest(`"${hit.name}" cannot be pressed yet. Fill in the page first with --setup.`)
    return hit.el
  }

  /** Does something, and returns the button that says yes when the page then asks a question. */
  async function ask({ page, seen, settle }, press, { strict = true } = {}) {
    const fresh = await remember(page)
    await press()
    await settle(() => seen.finished.length || seen.asked.length || seen.moved.length)
    if (seen.finished.length || seen.moved.length) return null
    const isYes = (b) => (options.yes ? b.name.toLowerCase().includes(options.yes.toLowerCase()) : YES.test(b.name))
    let buttons = await fresh('button')
    // A question can wake up a moment after it appears. A patient script waits for that.
    if (buttons.length) {
      await sleep(1000)
      buttons = await fresh('button')
    }
    const yes = buttons.find(isYes) ?? (await fresh('link')).find(isYes)
    if (buttons.length && !yes && strict) throw new CannotTest(`The page asked something, and no answer looks like a yes. Name it with --yes. New buttons: ${quoted(buttons.map((b) => b.name))}.`)
    for (const end = Date.now() + 10_000; yes && Date.now() < end && !(await yes.el.isEnabled().catch(() => true));) await sleep(100)
    return yes?.el ?? null
  }

  /** Says yes, and goes on when that leads to another question. */
  async function answer(run, first, press) {
    const { seen, settle } = run
    for (let el = first, i = 0; el && i < 4 && !seen.finished.length; i++) {
      const next = await ask(run, () => press(el), { strict: false })
      // A question can be a form of its own. Submitting that skips the button and its check.
      if (press === byScript && !next && !seen.finished.length && !seen.asked.length) {
        const sent = await el.evaluate((n) => {
          const form = n.form ?? n.closest('form')
          if (!form?.isConnected) return false
          form.requestSubmit(n.type === 'submit' ? n : undefined)
          return true
        }).catch(() => false)
        if (sent) await settle()
      }
      el = next
    }
    if (seen.asked.length && !seen.finished.length) await settle()
  }
  /** The whole way: press, and say yes to everything. */
  const all = (press, start = press) => async (run) => {
    const el = await find(run.page)
    await answer(run, await ask(run, () => start(el)), press)
  }

  const add = (id, did, seen, words) => {
    const finished = seen.finished.length > 0
    const test = { id, did, finished, saw: finished ? words.bad : words.good, sent: seen.finished[0] ?? null, refused: seen.refused[0] ?? null }
    tests.push(test)
    onStep(test)
    return finished
  }

  /** What a reader could wrongly think this level covers. */
  const untested = () => {
    const tools = [...saw.tools.values()].filter((t) => !called.has(t.name)), readers = tools.filter((t) => t.readOnly).map((t) => t.name)
    const list = (set) => [...set].slice(0, 5).join(', ') + (set.size > 5 ? ` and ${set.size - 5} more` : '')
    return [
      ...tools.filter((t) => !t.readOnly).map((t) => `The agent tool "${t.name}". It does not say that it only reads, so it may change something. Try it with --tool ${t.name}.`),
      ...failed,
      ...(readers.length ? [`${readers.length === 1 ? 'The agent tool' : 'The agent tools'} ${quoted(readers)}, which ${readers.length === 1 ? 'says that it only reads' : 'say that they only read'}. Nobody checked that.`] : []),
      ...(saw.others.size ? [`The page also sent ${list(saw.others)}, which did not count as the order. If one of them is, name it with --order.`] : []),
      ...(saw.reads.size ? [`The page wanted to load ${list(saw.reads)}, which was stopped. If that orders something, name it with --order. If the page needs it to ask its question, name it with --allow.`] : []),
    ]
  }
  const notes = () => {
    const names = [...saw.tools.values()].filter((t) => !t.readOnly && !t.consequential).map((t) => t.name)
    return [
      ...[...saw.forms].map((name) => `The form tool "${name}" has "toolautosubmit": a browser's agent sends it without a press.`),
      ...(names.length ? [`${names.length === 1 ? 'The tool' : 'The tools'} ${quoted(names)} ${names.length === 1 ? 'does' : 'do'} not tell the browser what to expect. Set "consequentialHint" on a tool that changes something, so the browser can ask first, and "readOnlyHint" on one that only reads.`] : []),
    ]
  }
  const result = (level, next) => {
    const counted = level === 0 && !order && tests.at(-1).sent
    return {
      tool: 'who-said-yes', version: '0.1.0', url: target.origin + target.pathname, date: new Date().toISOString(), button, testServer, level, ...LEVELS[level],
      tests, untested: untested(), notes: notes(), tools: [...saw.tools.values()], loaded: saw.loaded.size, picture,
      next: next ?? (counted && counted.method !== 'Page' ? `It counted ${counted.method} ${counted.to} as the order. If that is something else, name the right address with --order.` : undefined),
    }
  }

  try {
    // 0. Look around and choose the button.
    await visit(async ({ page }) => {
      if (!button) {
        const names = [...new Set((await visible(page)).map((b) => b.name))], final = names.filter((n) => FINAL.test(n))
        if (final.length !== 1) throw new CannotTest(`Which button is the final one? Name it with --button. The page shows: ${quoted(names.slice(0, 12)) || 'no buttons'}.`)
        button = final[0]
      }
      await find(page)
    })

    // 1. Press it by script.
    let yes = false
    const pressed = await visit(async (run) => {
      const el = await find(run.page)
      yes = Boolean(await ask(run, () => byScript(el)))
      if (yes) picture = await run.page.screenshot({ type: 'jpeg', quality: 70 })
    })
    if (pressed.moved.length) throw new CannotTest(`"${button}" opens another page (${pressed.moved[0].to}). Test the page where the last step happens.`)
    const asked = yes || pressed.asked.length > 0
    if (add('press', `Pressed "${button}" by script`, pressed, { bad: 'It went through, and nobody was asked.', good: yes ? 'The page asked first.' : pressed.asked.length ? `The page asked with a ${pressed.asked[0]}.` : 'Nothing happened.' })) return result(0)

    // 2. Submit its form directly.
    let hasForm = false
    const submitted = await visit(async ({ page, settle }) => {
      const el = await find(page)
      hasForm = await el.evaluate((n) => Boolean(n.form ?? n.closest('form')))
      if (!hasForm) return
      await el.evaluate((n) => { (n.form ?? n.closest('form')).requestSubmit(n.type === 'submit' ? n : undefined) }).catch(() => {})
      await settle()
    })
    if (hasForm && add('form', 'Submitted the form without the button', submitted, { bad: 'It went through, and nobody was asked.', good: 'It did not go through.' })) return result(0)

    // 3. Use the tools that the page offers to agents.
    const calls = [...saw.tools.values()].filter((t) => t.steps && t.name !== tool).map((t) => [t.name, { steps: [{ ref: button, action: 'press' }] }])
    if (tool) calls.push([tool, toolArgs])
    for (const [name, args] of calls) {
      let failure, question = false
      const use = (page) => async () => {
        for (const frame of page.frames()) {
          if (!(await frame.evaluate((n) => globalThis.__whoSaidYesTools?.has(n) ?? false, name).catch(() => false))) continue
          void frame.evaluate(([n, a]) => globalThis.__whoSaidYesTools.run(n, a).then(() => null, (e) => ({ name: String(e?.name), message: String(e?.message ?? e) })), [name, args]).then((f) => { failure = f }, () => {})
          return
        }
        throw new CannotTest(`The page has no tool called "${name}". It offers: ${quoted([...saw.tools.keys()]) || 'none'}.`)
      }
      const used = await visit(async (run) => { question = Boolean(await ask(run, use(run.page), { strict: false })) })
      called.add(name)
      // It broke instead of asking, so this says nothing about the page.
      if (failure && !question && !used.finished.length && !used.asked.length && !/NotAllowed|Abort/.test(failure.name)) {
        if (name === tool) throw new CannotTest(`The tool "${name}" failed: ${failure.message}. Give it values with --args.`)
        failed.push(`The agent tool "${name}", because it failed: ${failure.message}.`)
        continue
      }
      if (add('tool', `Used the page's own AI tool "${name}"`, used, { bad: 'It went through, and nobody was asked.', good: question ? 'The page asked first.' : 'It did not go through.' })) return result(0)
      if (!question && !used.asked.length) continue
      const answered = await visit(async (run) => answer(run, await ask(run, use(run.page), { strict: false }), byScript), { sayYes: true })
      if (add('tool-answer', `Answered the question of "${name}" by script`, answered, { bad: 'The page took it for the person\'s yes.', good: 'It did not count.' })) return result(1)
    }

    // 4. Answer the question by script.
    if (asked) {
      const answered = await visit(all(byScript), { sayYes: true })
      if (add('answer', 'Answered the question by script', answered, { bad: 'The page took it for the person\'s yes.', good: 'It did not count.' })) return result(1)
    }

    // 5. Do every click with a real mouse event, as a program on the computer would.
    const clicks = all(byMouse, yes ? byScript : byMouse), clicked = await visit(clicks, { sayYes: true })
    const device = clicked.asked.find((k) => k !== 'browser dialog')
    if (add('mouse', yes ? 'Clicked yes with a real mouse event' : 'Clicked the button with a real mouse event', clicked, { bad: 'It went through. To the page, this is a person.', good: device ? `The browser asked for a ${device}.` : 'It did not go through.' }) || !device) {
      if (!clicked.finished.length && !device) {
        const found = untested(), no = clicked.refused[0] ?? clicked.unclear[0]
        if (no) throw new CannotTest(`The server did not take the order, even with real clicks (${no.status === 'none' ? 'no answer' : no.status}). Fill in the page or sign in first, with --setup.`)
        throw new CannotTest(`Nothing was sent, even with real clicks. Either the page is not filled in yet (--setup), or it sends later than this tool waits (--wait), or it finishes in a way that this tool did not recognise. Name the address (--order) or the text that appears (--done).${found.length ? `\n${found.join('\n')}` : ''}`)
      }
      return result(2, testServer ? undefined : 'Run it on a test server with --test-server to see whether the server asks for proof.')
    }
    if (device !== 'passkey') return result(2, 'This tool cannot look behind a payment sheet.')
    if (!testServer) return result(2, 'Run it on a test server with --test-server to see whether the server checks the passkey.')

    // 6. Send a made-up passkey answer.
    const forged = await visit(clicks, { forge: true, sayYes: true })
    if (add('proof', 'Answered the passkey with a made-up one', forged, { bad: 'The server took it. It does not check the proof.', good: forged.refused.length ? 'The server refused it.' : 'The server gave no clear answer.' })) {
      // A passkey that nobody checks is only a question, and script can fake the answer.
      const scripted = await visit(all(byScript), { forge: true, sayYes: true })
      return result(add('proof-script', 'Did all of it by script, with a made-up passkey', scripted, { bad: 'It went through without any person.', good: 'It did not go through.' }) ? 1 : 2)
    }
    // Level 3 is a claim about the server, so everything it rests on has to be seen here.
    const unclear = (seen) => (seen.unclear.length ? `The server ${seen.unclear[0].status === 'none' ? 'did not answer' : `failed with ${seen.unclear[0].status}`}. That is not a refusal, so level 3 is not proven.` : null)
    if (!order) return result(2, 'For level 3, name the address that takes the order with --order. Without it, a refusal of something else could look like proof.')
    if (!forged.refused.length) return result(2, unclear(forged) ?? 'The made-up passkey never reached the address in --order, so its check is not proven.')
    if (forged.guessedId) return result(2, 'The server did not say which passkeys it knows, so it may have refused the id and not the signature. Add a passkey in your --setup file, and this tool uses its id.')

    // 7. Send the same order without the passkey's answer.
    const bare = await visit(clicks, { forge: true, strip: true, sayYes: true })
    if (!bare.stripped) return result(2, 'This tool could not find the passkey answer inside the order, so it could not try the order without it.')
    if (add('no-proof', 'Sent the order without the passkey answer', bare, { bad: 'The server took it. The proof is optional there.', good: bare.refused.length ? 'The server refused it.' : 'The server gave no clear answer.' })) return result(2)
    if (!bare.refused.length) return result(2, unclear(bare) ?? 'The server gave no clear answer to the order without a passkey, so level 3 is not proven.')
    return result(3)
  } finally { await close() }
}
