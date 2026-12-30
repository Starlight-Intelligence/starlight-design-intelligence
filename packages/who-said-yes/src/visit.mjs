import { chromium, request as web } from 'playwright-core'
import { openLine } from './line.mjs'
import { pageScript } from './page-script.mjs'

/** The page could not be tested. The message says what to do. */
export class CannotTest extends Error {}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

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
    const body = JSON.parse(request.postData()), rest = Object.entries(body).filter(([, v]) => !holds(v))
    return rest.length && rest.length < Object.keys(body).length ? JSON.stringify(Object.fromEntries(rest)) : null
  } catch { return null }
}

/** Two hosts count as the same site when their last two parts match. Good enough to leave out most trackers. */
const site = (host) => (/^[\d.]+(:\d+)?$|^\[/.test(host) ? host : host.split('.').slice(-2).join('.'))
/** Certificates that somebody made for their own machine are fine there, and nowhere else. */
const local = (host) => /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|.+\.(localhost|test))$/.test(host)

/** A GraphQL question uses POST too, and changes nothing. */
function onlyAsks(request) {
  const reads = (q) => typeof q?.query === 'string' && /^\s*(#.*\n\s*)*(query\b|\{)/.test(q.query)
  try { const body = request.postDataJSON(); return Array.isArray(body) ? body.length > 0 && body.every(reads) : reads(body) } catch { return false }
}

/** Statistics, and reports that browsers send by themselves. */
const harmless = (request) => request.resourceType() === 'ping' || /csp-report|reports\+json/.test(request.headers()['content-type'] ?? '') || onlyAsks(request)

/** What was sent, without any values: they may be private. */
function describe(request) {
  const url = new URL(request.url())
  const fields = [...url.searchParams.keys()]
  try { fields.push(...Object.keys(request.postDataJSON() ?? {})) } catch { /* Not a form or JSON. */ }
  return { method: request.method(), to: url.host + url.pathname, fields: fields.slice(0, 12) }
}
const inside = (request) => { try { return request.frame().parentFrame() !== null } catch { return false } }

/**
 * Opens a browser for one page. Every visit starts from nothing and gets its own network line.
 *
 * Without `testServer`, the page loses its network at the press, so nothing that it sends can arrive. Only this tool
 * still loads scripts, styles and fonts for it, and what `allow` names. With `testServer`, requests go
 * through and the server's answer decides.
 */
export async function openBrowser(options) {
  const { url, testServer = false, wait = 2500, setup, order, done: doneText, allow } = options
  const target = new URL(url), browser = await launch(options), ignoreHTTPSErrors = local(target.hostname)
  const wanted = order ? (r) => r.url().includes(order) && !onlyAsks(r) : (r) => site(new URL(r.url()).host) === site(target.host) && !harmless(r)
  /** What came up in any visit and is not part of a test. */
  const saw = { tools: new Map(), forms: new Set(), others: new Set(), reads: new Set(), loaded: new Set() }
  const created = []

  /** Tools can sit in a frame, and can turn up after the press. */
  async function collect(context) {
    for (const page of context.pages()) for (const frame of page.frames()) {
      const found = await frame.evaluate(() => ({ tools: globalThis.__whoSaidYesTools?.list() ?? [], forms: [...document.querySelectorAll('form[toolname][toolautosubmit]')].map((f) => f.getAttribute('toolname')) })).catch(() => ({ tools: [], forms: [] }))
      for (const t of found.tools) saw.tools.set(t.name, t)
      for (const f of found.forms) saw.forms.add(f)
    }
  }

  /** Opens the page, prepares it, cuts the line, then runs `act` while watching what goes out. */
  async function visit(act, { forge = false, strip = false, sayYes = false } = {}) {
    const line = testServer ? null : await openLine()
    const loader = line && (await web.newContext({ ignoreHTTPSErrors }))
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 860 }, ignoreHTTPSErrors, ...(line ? { proxy: line.proxy } : {}) })
    // `refused` is a clear no from the server. `unclear` is an error or no answer at all, which proves nothing.
    const seen = { watching: false, finished: [], refused: [], unclear: [], moved: [], asked: [], other: [], reads: [], pending: 0, stripped: false, guessedId: false }
    const watch = async (route) => {
      const request = route.request()
      if (!seen.watching) return route.continue()
      const write = !/^(GET|HEAD|OPTIONS)$/.test(request.method())
      // Reading a page should not order anything. It counts when its address is named with --order.
      if ((write || order) && wanted(request)) {
        if (!testServer) { seen.finished.push(describe(request)); return route.abort() }
        const bare = strip ? withoutProof(request) : null
        seen.stripped ||= Boolean(bare)
        const sent = bare ? { ...describe(request), fields: Object.keys(JSON.parse(bare)).slice(0, 12) } : describe(request)
        seen.pending++
        try {
          const response = await route.fetch({ maxRedirects: 0, timeout: 20_000, ...(bare ? { postData: bare } : {}) }), status = response.status()
          ;(status < 400 ? seen.finished : status < 500 ? seen.refused : seen.unclear).push({ ...sent, status })
          return await route.fulfill({ response })
        } catch {
          seen.unclear.push({ ...sent, status: 'none' })
          return route.abort().catch(() => {})
        } finally { seen.pending-- }
      }
      // Mostly statistics. It is reported, because it could also be an order that goes to another company.
      if (write) {
        // A beacon is nearly always statistics, but an order can leave that way too, so it is named.
        if (request.resourceType() === 'ping' || !harmless(request)) seen.other.push(describe(request))
        return testServer ? route.continue() : route.abort()
      }
      if (testServer) return route.continue()
      if (request.isNavigationRequest() && !inside(request)) { seen.moved.push(describe(request)); return route.abort() }
      // The page is offline by now, so the tool itself loads what the page may need to ask its question.
      if (/^(script|stylesheet|font)$/.test(request.resourceType()) || (allow && request.url().includes(allow))) {
        const { host, pathname } = new URL(request.url())
        saw.loaded.add(host + pathname)
        try { return await route.fulfill({ response: await loader.fetch(request, { headers: await request.allHeaders() }) }) } catch { return route.abort().catch(() => {}) }
      }
      seen.reads.push(describe(request))
      return route.abort()
    }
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
      await context.route('**/*', watch)
      await context.routeWebSocket(/.*/, (socket) => {
        const server = socket.connectToServer()
        // The line is cut at the press. The page does not hear about it, so it still tries to send.
        server.onClose((code, reason) => { if (!seen.watching) void socket.close({ code, reason }).catch(() => {}) })
        socket.onMessage((message) => {
          if (seen.watching) {
            const sent = { method: 'WebSocket', to: new URL(socket.url()).host, fields: [] }
            ;(order && String(message).includes(order) ? seen.finished : seen.other).push(sent)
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
        // A slow answer from a test server is still an answer.
        for (const end = Date.now() + 25_000; seen.pending && Date.now() < end;) await sleep(50)
        if (!done()) { await sleep(100); await look() }
      }
      seen.watching = true
      line?.pull()
      await act({ page, seen, settle })
      await Promise.race([collect(context), sleep(1000)])
      return seen
    } finally {
      // A page may send something while it closes, so the line goes last.
      await context.close()
      line?.close()
      await loader?.dispose()
      for (const r of seen.other) saw.others.add(`${r.method} ${r.to}`)
      for (const r of [...seen.reads, ...seen.moved]) saw.reads.add(`${r.method} ${r.to}`)
    }
  }
  return { visit, saw, close: () => browser.close() }
}
