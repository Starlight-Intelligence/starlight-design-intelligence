import http from 'node:http'
import net from 'node:net'

/**
 * The browser's only way to the network. Pull it, and nothing the page starts can leave any more:
 * no worker, no socket, no request sent while the page closes. The tool does not have to know how a
 * page sends its order to stop it.
 */
export async function openLine() {
  const live = new Set()
  let plugged = true
  const keep = (thing) => {
    live.add(thing)
    thing.on('close', () => live.delete(thing))
    thing.on('error', () => thing.destroy())
    return thing
  }
  const bare = (host) => host.replace(/^\[|\]$/g, '')
  // Plain http arrives as a request with a full address, everything else as a tunnel.
  const server = http.createServer((request, response) => {
    if (!plugged) return request.socket.destroy()
    let url
    try { url = new URL(request.url) } catch { return response.writeHead(400).end() }
    const { 'proxy-connection': _, ...headers } = request.headers
    const out = keep(http.request({ host: bare(url.hostname), port: url.port || 80, path: url.pathname + url.search, method: request.method, headers, agent: false }, (answer) => {
      response.writeHead(answer.statusCode, answer.headers)
      answer.pipe(response)
    }))
    out.on('error', () => response.destroy())
    request.pipe(out)
  })
  server.on('connection', (socket) => { plugged ? keep(socket) : socket.destroy() })
  server.on('connect', (request, socket, head) => {
    if (!plugged) return socket.destroy()
    const url = new URL(`http://${request.url}`)
    const out = keep(net.connect(Number(url.port) || Number(request.url.split(':').at(-1)) || 443, bare(url.hostname), () => {
      socket.write('HTTP/1.1 200 Connection Established\r\n\r\n')
      if (head.length) out.write(head)
      out.pipe(socket).pipe(out)
    }))
    out.on('close', () => socket.destroy())
    socket.on('close', () => out.destroy())
  })
  await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done))
  return {
    // The second part sends even localhost through here, which Chrome would leave out.
    args: [`--proxy-server=http://127.0.0.1:${server.address().port}`, '--proxy-bypass-list=<-loopback>', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp'],
    pull() { plugged = false; for (const thing of live) thing.destroy() },
    plug() { plugged = true },
    close() { this.pull(); server.close() },
  }
}
