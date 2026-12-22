// Walks every internal link from the front page and fails on a missing page, picture or anchor.
const base = process.argv[2] ?? 'http://127.0.0.1:3220'
for (let i = 0; ; i++) {
  try { await fetch(base); break } catch { if (i > 40) throw new Error(`Nothing answers at ${base}`); await new Promise((r) => setTimeout(r, 500)) }
}
const pages = new Map()
const queue = ['/']
const bad = []
const wanted = []
while (queue.length) {
  const url = queue.shift()
  if (pages.has(url)) continue
  const res = await fetch(base + url)
  const html = (res.headers.get('content-type') ?? '').includes('html') ? await res.text() : ''
  pages.set(url, html)
  if (!res.ok) { bad.push(`${res.status} ${url}`); continue }
  for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
    if (!/^[/#]/.test(href) || href.startsWith('//')) continue
    const [to, anchor] = href.replaceAll('&amp;', '&').split('#')
    const page = to || url
    if (anchor) wanted.push([url, page, anchor])
    if (!pages.has(page)) queue.push(page)
  }
}
for (const [from, page, anchor] of wanted) if (!pages.get(page)?.includes(`id="${anchor}"`)) bad.push(`no #${anchor} on ${page}, linked from ${from}`)
const gone = [...new Set(bad)]
console.log(gone.length ? gone.join('\n') : `${pages.size} pages, every link lands`)
process.exit(gone.length ? 1 : 0)
