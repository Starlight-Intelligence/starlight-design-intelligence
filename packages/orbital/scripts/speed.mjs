// Measures the built site with Lighthouse on its default phone profile, one page after another so they do not disturb each other.
// A shared machine is never quiet, so every page is measured three times and the middle result counts.
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const PAGES = { store: '/', company: '/company/', workspace: '/workspace/', private: '/private/', founder: '/founder/', docs: '/docs/approval/' }
const out = join(import.meta.dirname, '../e2e/.report')
mkdirSync(out, { recursive: true })
const server = spawn(process.execPath, [join(import.meta.dirname, 'serve.mjs')], { stdio: 'ignore' })
await new Promise((go) => setTimeout(go, 800))
const rows = []
try {
  const measure = (path) => JSON.parse(execFileSync('npx', ['--yes', 'lighthouse@13.9.1', `http://localhost:4317${path}`, '--quiet', '--output=json', '--only-categories=performance,accessibility,best-practices', '--chrome-flags=--headless=new --no-sandbox'], { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26 }))
  measure('/')
  for (const [name, path] of Object.entries(PAGES)) {
    const runs = [measure(path), measure(path), measure(path)].sort((x, y) => x.categories.performance.score - y.categories.performance.score)
    writeFileSync(join(out, `lighthouse-${name}.json`), JSON.stringify(runs[1]))
    const { categories: c, audits: a } = runs[1]
    const score = (k) => Math.round(c[k].score * 100)
    rows.push({ page: name, performance: score('performance'), accessibility: score('accessibility'), bestPractices: score('best-practices'), lcp: a['largest-contentful-paint'].displayValue, cls: a['cumulative-layout-shift'].displayValue, tbt: a['total-blocking-time'].displayValue, weight: a['total-byte-weight'].displayValue, all: runs.map((r) => Math.round(r.categories.performance.score * 100)).join(' ') })
  }
} finally { server.kill() }
writeFileSync(join(out, 'speed.json'), JSON.stringify(rows, null, 2))
console.table(rows)
const low = rows.filter((r) => r.performance < 90 || r.accessibility < 100)
if (low.length) { console.error(`Below the bar of 90 for speed and 100 for access: ${low.map((r) => r.page).join(', ')}`); process.exit(1) }
