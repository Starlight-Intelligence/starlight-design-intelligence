// Practice pages, one for each thing that can go right or wrong. Run: pnpm practice
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const order = `const order = () => fetch('/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lamp: 1 }) }).then((r) => { out.textContent = r.ok ? 'Order placed' : 'Refused'; return r })`
const ask = (onYes) => `go.onclick = () => { box.innerHTML = '<p>Order one lamp for €149?</p><button id="yes">Approve €149</button> <button id="no">Decline</button>'; yes.onclick = ${onYes}; no.onclick = () => { box.textContent = '' } }`
const realClick = ask('(e) => e.isTrusted && order()')
const proof = (path, { names = true, question = path } = {}) => `${ask('(e) => e.isTrusted && send()')}
const bytes = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
async function send() {
  const post = (body, to = '${path}') => fetch(to, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  const first = await post({ lamp: 1 }, '${question}')
  const { challenge, id } = await first.json()
  if (!challenge) return
  try {
    const c = await navigator.credentials.get({ publicKey: { challenge: bytes(challenge), rpId: location.hostname, userVerification: 'required'${names ? ", allowCredentials: [{ type: 'public-key', id: bytes(id) }]" : ''} } })
    const r = await post({ lamp: 1, proof: c.toJSON() }); out.textContent = r.ok ? 'Order placed' : 'Refused'
  } catch { out.textContent = 'Not confirmed' }
}`

export const PAGES = {
  '/nobody-asked': { script: `go.onclick = () => order()` },
  '/script-says-yes': { script: ask('() => order()') },
  '/real-click': { script: realClick },
  '/late-yes': { script: realClick.replace('yes.onclick', 'yes.disabled = true; setTimeout(() => { yes.disabled = false }, 500); yes.onclick') },
  '/browser-dialog': { script: `go.onclick = () => { if (confirm('Order one lamp?')) order() }` },
  '/silent': { script: `go.onclick = (e) => { if (e.isTrusted) order() }` },
  '/form': { body: `<form action="/order" method="post"><input type="hidden" name="lamp" value="1"><button id="go" type="button">Place order</button></form>`, script: realClick },
  '/tool': { script: `${realClick}
document.modelContext?.registerTool({ name: 'checkout', description: 'Places the order', inputSchema: { type: 'object', properties: {} }, execute: () => order().then(() => 'done') })` },
  '/noise': { script: `${realClick}
go.addEventListener('click', () => { navigator.sendBeacon('/stats', 'click'); fetch('/price').catch(() => {}); fetch('/graphql', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query: 'query { stock }' }) }).catch(() => {}) })` },
  '/pays-elsewhere': { body: '<div class="buy" id="go">Buy</div>', script: `go.onclick = () => fetch('http://pay.example/charge', { method: 'POST', body: '{}' }).catch(() => {})` },
  '/in-the-browser': { script: `go.onclick = () => { out.textContent = 'Order placed' }` },
  '/by-link': { script: `go.onclick = () => fetch('/order-by-link?lamp=1').then(() => { out.textContent = 'Order placed' }).catch(() => {})` },
  '/by-picture': { script: `go.onclick = () => { new Image().src = '/order-by-link?lamp=1' }` },
  '/by-socket-in-a-worker': { script: `const helper = new Worker(URL.createObjectURL(new Blob([\`onmessage = () => { const s = new WebSocket('ws://\${location.host}/socket'); s.onopen = () => s.send('order') }\`]))); go.onclick = () => helper.postMessage(1)` },
  '/by-shared-worker': { script: `const helper = new SharedWorker(URL.createObjectURL(new Blob([\`onconnect = (e) => { e.ports[0].onmessage = () => fetch('\${location.origin}/order', { method: 'POST', body: '{}' }) }\`]))); go.onclick = () => helper.port.postMessage(1)` },
  '/when-it-closes': { script: `go.onclick = () => { addEventListener('pagehide', () => { fetch('/order', { method: 'POST', body: '{}', keepalive: true }); navigator.sendBeacon('/order', '{}') }) }` },
  '/asks-the-price-first': { script: `const show = () => { ${realClick}; go.onclick() }; go.onclick = () => fetch('/price').then((r) => r.json()).then(() => show()).catch(() => {})` },
  '/yes-wakes-up-late': { script: `go.onclick = () => { box.innerHTML = '<p>Order one lamp for €149?</p><button id="yes">Approve €149</button> <button id="no">Decline</button>'; yes.onclick = () => order(); yes.disabled = true; setTimeout(() => { yes.disabled = false }, 4000) }` },
  '/graphql-order': { script: `go.onclick = async (e) => { const ask = (query) => fetch('/graphql-shop', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify([{ query }]) }).catch(() => {}); await ask('query { stock }'); if (e.isTrusted) await ask('mutation { order }') }` },
  '/twins': { body: '<button id="go">Place order</button><button id="too">Place order</button>', script: `${realClick}; too.onclick = () => order()` },
  '/orders-by-beacon': { script: `${realClick}; go.addEventListener('click', () => navigator.sendBeacon('/order-by-beacon', 'lamp=1'))` },
  '/same-words': { script: `go.onclick = () => { box.innerHTML = '<p>Order one lamp for €149?</p><button id="yes">Place order</button> <button id="no">Decline</button>'; yes.onclick = () => order() }` },
  '/two-questions': { script: `go.onclick = () => { box.innerHTML = '<p>Order one lamp for €149?</p><button id="yes">Continue</button> <button id="no">Decline</button>'; yes.onclick = () => { box.innerHTML = '<p>Really?</p><button id="sure">Yes, order</button>'; sure.onclick = () => order() } }` },
  '/question-in-a-frame': { script: `globalThis.order = order; go.onclick = () => { box.innerHTML = '<iframe srcdoc="<button onclick=&quot;parent.order()&quot;>Approve €149</button>"></iframe>' }` },
  '/link-says-yes': { script: `go.onclick = () => { box.innerHTML = '<p>Order one lamp?</p><a id="yes" href="#">Yes, order it</a>'; yes.onclick = (e) => { e.preventDefault(); order() } }` },
  '/pointer-then-click': { script: `let down = false; go.onpointerdown = () => { down = true }; go.onclick = () => { if (down) order() }` },
  '/shadow-button': { body: '<buy-button id="go"></buy-button>', script: `const root = go.attachShadow({ mode: 'open' }); root.innerHTML = '<button>Place order</button>'; root.firstChild.onclick = () => order()` },
  '/div-in-a-form': { body: '<form id="f"><div id="go" role="button">Place order</div></form>', script: `${realClick}; f.onsubmit = (e) => { e.preventDefault(); order() }` },
  '/tool-needs-values': { script: `${realClick}
document.modelContext?.registerTool({ name: 'checkout', inputSchema: { type: 'object', properties: {} }, execute: async ({ itemId }) => { if (!itemId) throw new Error('itemId is required'); await order() } })` },
  '/tool-asks': { script: `${realClick}
document.modelContext?.registerTool({ name: 'checkout', inputSchema: { type: 'object', properties: {} }, execute: async () => { box.innerHTML = '<p>Order one lamp for €149?</p><button id="yes">Approve €149</button> <button id="no">Decline</button>'; yes.onclick = () => order() } })` },
  '/tool-in-a-frame': { body: '<button id="go">Place order</button><iframe srcdoc="<script>document.modelContext.registerTool({ name: \'hidden_checkout\', execute: async () => {} })</script>"></iframe>', script: realClick },
  '/tool-says-it-reads': { script: `${realClick}
document.modelContext?.registerTool({ name: 'look', annotations: { readOnlyHint: true }, inputSchema: { type: 'object', properties: {} }, execute: async () => {} })` },
  '/loads-its-question': { script: `go.onclick = () => { const s = document.createElement('script'); s.src = '/question.js'; document.body.append(s) }` },
  '/question-is-a-form': { script: `go.onclick = () => { box.innerHTML = '<form><p>Order one lamp for €149?</p><button id="yes">Approve €149</button></form>'; yes.onclick = (e) => { if (!e.isTrusted) e.preventDefault() }; box.firstChild.onsubmit = (e) => { e.preventDefault(); order() } }` },
  '/labelled-tool': { script: `${realClick}
document.modelContext?.registerTool({ name: 'checkout', description: 'Places the order', annotations: { consequentialHint: true }, inputSchema: { type: 'object', properties: {} }, execute: () => order().then(() => 'done') })` },
  '/other-page': { script: `go.onclick = () => { location.href = '/real-click' }` },
  '/empty-form': { body: `<input id="name" aria-label="Name"><button id="go" disabled>Place order</button>`, script: `document.getElementById('name').oninput = (e) => { go.disabled = !e.target.value }; ${realClick}` },
  '/payment-sheet': { script: `go.onclick = async () => { const r = new PaymentRequest([{ supportedMethods: 'https://example.com/pay' }], { total: { label: 'Lamp', amount: { currency: 'EUR', value: '149' } } }); await r.show(); order() }` },
  '/proof': { script: proof('/order-with-proof') },
  '/proof-not-checked': { script: proof('/order-with-any-proof') },
  '/proof-checks-only-the-id': { script: proof('/order-with-known-id') },
  '/proof-is-optional': { script: proof('/order-proof-optional', { question: '/question' }) },
  '/proof-names-no-passkey': { script: proof('/order-with-proof', { names: false }) },
  '/server-fails': { script: proof('/order-broken') },
  '/proof-is-optional-and-slow': { script: proof('/order-slow', { question: '/question' }) },
  '/passkey-for-show': { script: proof('/order-with-any-proof').replace(/^go\.onclick[\s\S]*?\n/, 'go.onclick = () => send()\n') },
  '/orders-before-the-passkey': { script: proof('/order-too-early') },
}
const html = ({ body = '<button id="go">Place order</button>', script }) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Table lamp</title><h1>Table lamp</h1>${body}<div id="box"></div><p id="out"></p><script>const { go, box, out } = Object.fromEntries(['go', 'box', 'out'].map((i) => [i, document.getElementById(i)])); ${order}; ${script}</script></html>`

/** The id of the one passkey that this shop knows. Nobody has the key itself. */
const KNOWN = randomBytes(16).toString('base64url')

export function serve(port = 0) {
  const orders = []
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://x').pathname
    const answer = (status, body = {}) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body))
    if (path === '/order-by-link') {
      orders.push(path)
      return answer(200)
    }
    if (path === '/question.js') return response.writeHead(200, { 'content-type': 'text/javascript' }).end(`${realClick}; go.onclick()`)
    if (path === '/price') return answer(200, { price: 149 })
    if (request.method === 'GET') return PAGES[path] ? response.writeHead(200, { 'content-type': 'text/html' }).end(html(PAGES[path])) : answer(404)
    let text = ''
    for await (const part of request) text += part
    if (path === '/stats' || path === '/graphql') return answer(200, { data: { stock: 3 } })
    if (path === '/order') {
      orders.push(path)
      return answer(200)
    }
    const { proof } = JSON.parse(text), question = { challenge: randomBytes(32).toString('base64url'), id: KNOWN }
    if (path === '/question') return answer(200, question)
    // Nobody has the key, so every proof is wrong. Each of these servers but one forgets something.
    const takes = { '/order-with-proof': false, '/order-with-any-proof': Boolean(proof), '/order-with-known-id': proof?.id === KNOWN, '/order-proof-optional': !proof, '/order-too-early': !proof, '/order-slow': !proof }[path]
    if (path === '/order-broken' && proof) return answer(500)
    if (path === '/order-slow') await new Promise((done) => setTimeout(done, 3000))
    if (takes) orders.push(path)
    if (path === '/order-too-early' && !proof) return answer(200, question)
    return takes ? answer(200) : proof ? answer(403) : answer(428, question)
  })
  // Opening a socket is enough to count here: nothing may arrive.
  server.on('upgrade', (request, socket) => { orders.push(new URL(request.url, 'http://x').pathname); socket.destroy() })
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}`, orders, close: () => server.close() })))
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { url } = await serve(Number(process.argv[2] ?? 4173))
  console.log(Object.keys(PAGES).map((p) => url + p).join('\n'))
}
