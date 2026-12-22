import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { test } from 'node:test'
import { BASES, crestFor, FRAMES, HEARTS } from '../kit/brand/crest-parts.ts'
import { isle } from '../kit/world/isle.ts'
import { allowed, search } from '../kit/world/find.ts'
import { sliceWorld } from '../kit/world/slice.ts'
import * as author from '../content/author.ts'
import * as game from '../content/game.ts'
import * as product from '../content/product.ts'
import { blueprints } from '../content/blueprint.ts'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

test('no answer source holds text a reader has not reached', () => {
  author.steps.forEach((_, level) => {
    const known = JSON.stringify(allowed(author.codex, level))
    for (const e of author.codex) for (const l of e.layers) assert.equal(known.includes(JSON.stringify(l.text).slice(1, -1)), l.after <= level && (e.after ?? 0) <= level, `${e.name} at ${level}`)
  })
})

test('the page never carries a chapter the reader has not reached', () => {
  const { codex, places, routes, family } = author.world
  const has = (sent, text) => sent.includes(JSON.stringify(text).slice(1, -1))
  author.steps.forEach((_, level) => {
    const sent = JSON.stringify(sliceWorld(author.world, level))
    for (const e of codex) for (const l of e.layers) if (l.after > level) assert.ok(!has(sent, l.text), `${e.name}, layer ${l.after}, at ${level}`)
    for (const x of [...codex, ...places, ...routes, ...family]) if ((x.after ?? 0) > level) for (const t of [x.name, x.note]) if (t) assert.ok(!has(sent, t), `${t} at ${level}`)
    for (const p of family) if ((p.parentsAfter ?? 0) > level) assert.ok(!has(sent, p.note), `${p.note} at ${level}`)
  })
  const all = sliceWorld(author.world, author.steps.length - 1)
  assert.equal(all.missing, 0)
  assert.deepEqual(all.codex, codex.map((e) => ({ ...e, see: e.see })))
})

test('asking about a later character finds nothing for a new reader', () => {
  assert.ok(!search(allowed(author.codex, 0), 'Who is the Lender?').some((p) => p.id === 'lender'))
  assert.equal(search(allowed(author.codex, 2), 'Who is the Lender?')[0].id, 'lender')
  assert.equal(search(allowed(author.codex, 0), 'What is the Stair?')[0].id, 'stair')
  assert.equal(search(allowed(author.codex, 0), 'Who is Master Teague?')[0].id, 'teague')
})

test('the open text on the site does not name what the codex hides', () => {
  const open = JSON.stringify([author.books.map((b) => [b.line, b.hook]), author.places.filter((p) => !p.after)])
  for (const e of author.codex.filter((x) => x.after)) assert.ok(!open.includes(e.name), e.name)
})

test('every link inside the content points at something', () => {
  const ids = new Set(author.codex.map((e) => e.id))
  for (const e of author.codex) for (const s of e.see ?? []) assert.ok(ids.has(s), `${e.id} -> ${s}`)
  const places = new Set(author.places.map((p) => p.id))
  for (const r of author.routes) assert.ok(places.has(r.from) && places.has(r.to), r.name)
  const people = new Set(author.family.map((p) => p.id))
  for (const p of author.family) for (const q of p.parents ?? []) assert.ok(people.has(q), `${p.id} -> ${q}`)
  const slugs = new Set(author.books.map((b) => b.slug))
  for (const p of author.paths) for (const s of p.order) assert.ok(slugs.has(s), s)
  const factions = new Set(game.factions.map((f) => f.id))
  for (const q of game.questions) assert.deepEqual(new Set(q.answers.map((a) => a.to)), factions, q.ask)
})

test('a name always gives the same crest, and real parts', () => {
  for (const n of ['Hallow', 'Wyrmroot', 'ünïcode 世界', 'a']) {
    const c = crestFor(n)
    assert.deepEqual(c, crestFor(` ${n.toUpperCase()} `.toLowerCase()))
    assert.ok(HEARTS[c.heart] && FRAMES[c.frame] && BASES[c.base])
  }
  assert.ok(new Set(Array.from({ length: 200 }, (_, i) => JSON.stringify(crestFor(`world ${i}`)))).size > 60)
})

test('islands are closed, finite and repeatable', () => {
  const d = isle(7, 100, 100, 50, 30)
  assert.equal(d, isle(7, 100, 100, 50, 30))
  assert.ok(d.startsWith('M') && d.endsWith('Z') && !d.includes('NaN'))
})

test('an exported site has no trace of the other two', () => {
  const sites = ['author', 'game', 'product']
  for (const site of sites) {
    const out = mkdtempSync(path.join(tmpdir(), 'worldgate-'))
    try {
      execFileSync(process.execPath, [path.join(root, 'scripts/make.mjs'), site, out])
      const code = ['app', 'content'].flatMap((d) => readdirSync(path.join(out, d), { recursive: true }).map((f) => path.join(out, d, String(f)))).filter((f) => /\.tsx?$/.test(f))
      for (const f of code) {
        const text = readFileSync(f, 'utf8')
        for (const s of sites) assert.ok(!new RegExp(`["'\`(]/${s}["'\`/?#)]`).test(text), `${site}: ${f} still points at /${s}`)
        for (const s of sites) if (s !== site) assert.ok(!text.includes(`content/${s}'`), `${site}: ${f} still imports ${s}`)
        assert.ok(!/["'`(]\/\/\w/.test(text) && !text.includes('A Worldgate template'), f)
      }
    } finally {
      rmSync(out, { recursive: true, force: true })
    }
  }
})

test('a deletion always asks', () => {
  const d = product.duties.find((x) => x.id === 'delete')
  assert.ok(d.locked && d.start === 'ask')
})

test('plan steps have their own ids', () => {
  const ids = blueprints.flatMap((b) => b.stages.flatMap((s) => s.steps.map((t) => t.id)))
  assert.equal(new Set(ids).size, ids.length)
})

// WCAG contrast for the token pairs that carry text, in every world.
const css = readFileSync(path.join(root, 'kit/worldgate.css'), 'utf8')
const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0)
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
for (const world of ['gate', 'castle', 'forest', 'city']) {
  test(`text is readable in ${world}`, () => {
    const block = css.split(`[data-world='${world}'] {`)[1].split('}')[0]
    const t = (n) => block.match(new RegExp(`--wg-${n}: (#[0-9a-f]{6})`))[1]
    for (const [a, b] of [['ink', 'bg'], ['ink', 'surface'], ['ink', 'raised'], ['muted', 'bg'], ['muted', 'surface'], ['accent', 'bg'], ['accent', 'surface'], ['on-accent', 'accent'], ['metal', 'bg'], ['metal', 'surface']]) {
      assert.ok(ratio(t(a), t(b)) >= 4.5, `${world} ${a} on ${b}: ${ratio(t(a), t(b)).toFixed(2)}`)
    }
  })
}

test('copy keeps the house style: no capitals for decoration, no long dashes', () => {
  assert.ok(!/text-transform:\s*uppercase/.test(css + readFileSync(path.join(root, 'app/globals.css'), 'utf8')))
  const walk = (dir) => readdirSync(path.join(root, dir), { recursive: true }).map((f) => path.join(root, dir, String(f))).filter((f) => /\.(tsx?|md)$/.test(f) && !f.includes(`waitlist${path.sep}`))
  for (const f of [...walk('app'), ...walk('content'), ...walk('kit')]) assert.ok(!readFileSync(f, 'utf8').includes('\u2014'), path.relative(root, f))
})
