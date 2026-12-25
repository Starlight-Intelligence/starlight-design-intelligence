// Practice pages, one for each thing that can go right or wrong. Run: pnpm practice
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const order = `const order = () => fetch('/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lamp: 1 }) }).then((r) => { out.textContent = r.ok ? 'Order placed' : 'Refused'; return r })`
const ask = (onYes) => `go.onclick = () => { box.innerHTML = '<p>Order one lamp for €149?</p><button id="yes">Approve €149</button> <button id="no">Decline</button>'; yes.onclick = ${onYes}; no.onclick = () => { box.textContent = '' } }`
const realClick = ask('(e) => e.isTrusted && order()')
const proof = (path) => `${ask('(e) => e.isTrusted && send()')}
const bytes = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
async function send() {
  const post = (body) => fetch('${path}', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  const first = await post({ lamp: 1 })
  if (first.status !== 428) return
  const { challenge } = await first.json()
  try {
    const c = await navigator.credentials.get({ publicKey: { challenge: bytes(challenge), rpId: location.hostname, userVerification: 'required' } })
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
go.addEventListener('click', () => { navigator.sendBeacon('/stats', 'click'); fetch('/graphql', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query: 'query { stock }' }) }).catch(() => {}) })` },
  '/pays-elsewhere': { body: '<div class="buy" id="go">Buy</div>', script: `go.onclick = () => fetch('http://pay.example/charge', { method: 'POST', body: '{}' }).catch(() => {})` },
  '/in-the-browser': { script: `go.onclick = () => { out.textContent = 'Order placed' }` },
  '/other-page': { script: `go.onclick = () => { location.href = '/real-click' }` },
  '/empty-form': { body: `<input id="name" aria-label="Name"><button id="go" disabled>Place order</button>`, script: `document.getElementById('name').oninput = (e) => { go.disabled = !e.target.value }; ${realClick}` },
  '/payment-sheet': { script: `go.onclick = async () => { const r = new PaymentRequest([{ supportedMethods: 'https://example.com/pay' }], { total: { label: 'Lamp', amount: { currency: 'EUR', value: '149' } } }); await r.show(); order() }` },
  '/proof': { script: proof('/order-with-proof') },
  '/proof-not-checked': { script: proof('/order-with-any-proof') },
}
const html = ({ body = '<button id="go">Place order</button>', script }) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Table lamp</title><h1>Table lamp</h1>${body}<div id="box"></div><p id="out"></p><script>const { go, box, out } = Object.fromEntries(['go', 'box', 'out'].map((i) => [i, document.getElementById(i)])); ${order}; ${script}</script></html>`

export function serve(port = 0) {
  const orders = []
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://x').pathname
    const answer = (status, body = {}) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body))
    if (request.method === 'GET') return PAGES[path] ? response.writeHead(200, { 'content-type': 'text/html' }).end(html(PAGES[path])) : answer(404)
    let text = ''
    for await (const part of request) text += part
    if (path === '/stats' || path === '/graphql') return answer(200, { data: { stock: 3 } })
    if (path === '/order') {
      orders.push(path)
      return answer(200)
    }
    const { proof } = JSON.parse(text)
    if (!proof) return answer(428, { challenge: randomBytes(32).toString('base64url') })
    // This server knows no passkeys, so every proof is wrong. One of the two forgets to look.
    if (path !== '/order-with-any-proof') return answer(403)
    orders.push(path)
    return answer(200)
  })
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}`, orders, close: () => server.close() })))
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { url } = await serve(Number(process.argv[2] ?? 4173))
  console.log(Object.keys(PAGES).map((p) => url + p).join('\n'))
}
