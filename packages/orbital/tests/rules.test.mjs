import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import test from 'node:test'
import { fingerprint } from '../kit/ax/contracts.ts'
import { HAND } from '../content/private.ts'

/**
 * The design rules a machine can hold. Every rule carries an example it must reject, so a rule that
 * has stopped working fails here before a bad page gets through.
 */
const root = join(import.meta.dirname, '..')
const walk = (d) => readdirSync(join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
const files = ['kit', 'app', 'content'].flatMap(walk).filter((f) => /\.(tsx?|css)$/.test(f)).map((f) => ({ path: relative('.', f).split(sep).join('/'), text: readFileSync(join(root, f), 'utf8') }))
const css = (f) => f.path.endsWith('.css')
const tsx = (f) => f.path.endsWith('.tsx')
const written = (f) => f.path.startsWith('content/') || (tsx(f) && f.path.startsWith('app/'))
const template = (f) => f.path.startsWith('kit/') || f.path.startsWith('content/') && f.path !== 'content/orbital.ts' || /^app\/(company|workspace|private|founder)\//.test(f.path)
const code = (text) => text.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '$1')

const RULES = [
  { say: 'no capitals by stylesheet', where: css, bad: /text-transform:\s*(uppercase|capitalize)|font-variant(-caps)?:\s*[^;]*small-caps/, example: '.x { text-transform: uppercase }' },
  { say: 'no gradient text', where: css, bad: /background-clip:\s*text/, example: '.x { background-clip: text }' },
  { say: 'no zoom lock and no bare 100vh', where: (f) => css(f) || tsx(f), bad: /user-scalable|maximumScale:\s*1\b|(?<![\d.])100vh/, example: '.x { height: 100vh }' },
  { say: 'movement is only ever started where it is allowed', where: (f) => css(f), bad: null, check: motionOutsideQuery, example: '.x { animation: spin 1s infinite }' },
  { say: 'colours come from the tokens, not from a component', where: (f) => tsx(f) && f.path.startsWith('kit/'), bad: /#[0-9a-f]{3,8}\b/i, example: "<i style={{ color: '#ff0000' }} />" },
  { say: 'no em dashes, middle dots or arrows in the words', where: written, bad: /[—·→]/, example: "text: 'Fast — and simple'" },
  { say: 'no worn-out words', where: written, bad: /\b(seamless|unleash|supercharge|revolution\w*|next-gen\w*|cutting-edge|game-chang\w*|empower\w*|effortless\w*|leverage)\b/i, example: "text: 'A seamless way to work'" },
  { say: 'the Starlight star stays off the templates', where: template, bad: /orbital\/(brand\/|art\/(emblem|midnight|porcelain|paper|stage))|centre="star"/, example: '<img src="/orbital/art/midnight-1254.webp" />' },
]

function motionOutsideQuery(text) {
  const plain = code(text)
  const open = []
  let safe = 0
  for (const m of plain.matchAll(/([^{};]*)\{|\}|(animation|transition)(-name)?:\s*([^;}]+)/g)) {
    if (m[0] === '}') { if (open.pop()) safe--; continue }
    if (m[1] !== undefined) { const calm = /prefers-reduced-motion|view-transition/.test(m[1]); open.push(calm); if (calm) safe++; continue }
    const still = /^(none|background-color|color|border-color)/.test(m[4].trim())
    if (!safe && !still) return m[0]
  }
  return null
}
const caught = (rule, text) => (rule.check ? rule.check(text) : (code(text).match(rule.bad)?.[0] ?? null))

for (const rule of RULES) {
  test(rule.say, () => {
    assert.ok(caught(rule, rule.example), 'the rule no longer catches its own bad example')
    for (const f of files.filter(rule.where)) assert.equal(caught(rule, f.text), null, `${f.path} breaks it`)
  })
}

test('every part has a running demo and an installable file, and says when to leave it out', () => {
  const parts = JSON.parse(readFileSync(join(root, 'kit/parts.json'), 'utf8'))
  for (const p of parts) {
    for (const file of [`app/docs/demos/${p.name}.tsx`, `public/r/${p.name}.json`, `kit/${p.entry}`]) assert.ok(existsSync(join(root, file)), file)
    for (const key of ['what', 'use', 'avoid', 'access']) assert.ok(p[key]?.length > 20, `${p.name} has no ${key}`)
  }
})

test('the fingerprint shown in the private office is the real one', async () => {
  const { request } = HAND.events.find((e) => e.type === 'ask')
  assert.equal(request.print, await fingerprint(request.intent))
})

test('every film has a record that names its files, and no file is missing', () => {
  const dir = join(root, 'public/orbital/film')
  const named = readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => Object.keys(JSON.parse(readFileSync(join(dir, f), 'utf8')).files))
  assert.deepEqual(readdirSync(dir).filter((f) => !f.endsWith('.json')).sort(), named.sort())
  const parts = JSON.parse(readFileSync(join(root, 'kit/parts.json'), 'utf8'))
  for (const film of new Set(parts.flatMap((p) => p.film ?? []))) assert.ok(named.some((f) => f.startsWith(film)), `${film} is promised by a part but not there`)
})

test('every picture made for the kit has a record of where it came from', () => {
  for (const f of readdirSync(join(root, 'public/orbital/art')).filter((f) => /\.(avif|webp|png)$/.test(f))) {
    assert.ok(existsSync(join(root, 'public/orbital/art', `${f}.vis.provenance.json`)), f)
  }
})
