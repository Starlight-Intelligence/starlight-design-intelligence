// Measures the built site with Lighthouse on its default phone profile, one page after another so they do not disturb each other.
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const PAGES = { store: '/', company: '/company/', workspace: '/workspace/', private: '/private/', founder: '/founder/', docs: '/docs/approval/' }
const out = join(import.meta.dirname, '../e2e/.report')
mkdirSync(out, { recursive: true })
const server = spawn(process.execPath, [join(import.meta.dirname, 'serve.mjs')], { stdio: 'ignore' })
await new Promise((go) => setTimeout(go, 800))
const rows = []
try {
  for (const [name, path] of Object.entries(PAGES)) {
    const file = join(out, `lighthouse-${name}.json`)
    execFileSync('npx', ['--yes', 'lighthouse@13.9.1', `http://localhost:4317${path}`, '--quiet', '--output=json', `--output-path=${file}`, '--only-categories=performance,accessibility,best-practices', '--chrome-flags=--headless=new --no-sandbox'], { stdio: ['ignore', 'ignore', 'inherit'] })
    const { categories: c, audits: a } = JSON.parse(readFileSync(file, 'utf8'))
    const score = (k) => Math.round(c[k].score * 100)
    rows.push({ page: name, performance: score('performance'), accessibility: score('accessibility'), bestPractices: score('best-practices'), lcp: a['largest-contentful-paint'].displayValue, cls: a['cumulative-layout-shift'].displayValue, tbt: a['total-blocking-time'].displayValue, weight: a['total-byte-weight'].displayValue })
  }
} finally { server.kill() }
writeFileSync(join(out, 'speed.json'), JSON.stringify(rows, null, 2))
console.table(rows)
const low = rows.filter((r) => r.performance < 90 || r.accessibility < 100)
if (low.length) { console.error(`Below the bar of 90 for speed and 100 for access: ${low.map((r) => r.page).join(', ')}`); process.exit(1) }
