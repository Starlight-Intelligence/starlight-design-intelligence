// Serves the built folder exactly as a plain static host would. Used by the browser tests.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const root = join(import.meta.dirname, '../out')
const port = Number(process.env.PORT ?? 4317)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' }

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname)).replace(/^([/\\]?\.\.)+/, '')
  let file = join(root, path)
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  const found = file.startsWith(root) && existsSync(file)
  const send = found ? file : join(root, '404.html')
  response.writeHead(found ? 200 : 404, { 'content-type': types[extname(send)] ?? 'application/octet-stream', 'cache-control': path.startsWith('/_next/static') ? 'public, max-age=31536000, immutable' : 'no-cache' })
  createReadStream(send).pipe(response)
}).listen(port, () => console.log(`http://localhost:${port}`))
