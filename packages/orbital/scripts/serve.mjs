// Serves the built folder exactly as a plain static host would. Used by the browser tests.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const root = join(import.meta.dirname, '../out')
const port = Number(process.env.PORT ?? 4317)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.webm': 'video/webm', '.mp4': 'video/mp4' }

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname)).replace(/^([/\\]?\.\.)+/, '')
  let file = join(root, path)
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  const found = file.startsWith(root) && existsSync(file)
  const send = found ? file : join(root, '404.html')
  const { size } = statSync(send)
  const head = { 'content-type': types[extname(send)] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': path.startsWith('/_next/static') ? 'public, max-age=31536000, immutable' : 'no-cache' }
  const piece = found && /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '')
  if (piece && Number(piece[1]) < size) {
    const start = Number(piece[1]), end = Math.min(size - 1, piece[2] ? Number(piece[2]) : size - 1)
    response.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 })
    return createReadStream(send, { start, end }).pipe(response)
  }
  response.writeHead(found ? 200 : 404, { ...head, 'content-length': size })
  createReadStream(send).pipe(response)
}).listen(port, () => console.log(`http://localhost:${port}`))
