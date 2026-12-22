import assert from 'node:assert/strict'
import test from 'node:test'
import { DRAFTS, LEASE, PARTIES, SOURCES } from '../content/lease.ts'

const cents = (n) => Math.round(n * 100) / 100
const euro = (n) => `€${cents(n).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const events = LEASE.beats.flatMap((b) => b.events)
const claims = Object.fromEntries(events.filter((e) => e.type === 'claim').map((e) => [e.claim.id, e.claim]))
const source = (id) => SOURCES.find((s) => s.id === id)
const words = (text) => text.split(/\s+/).length

const first = 5700
const billed25 = cents(first * 1.041), billed26 = cents(billed25 * 1.041), offer = cents(billed26 * 1.041)
const fair25 = cents(first * 1.03), fair26 = cents(fair25 * 1.03), fair27 = cents(fair26 * 1.03)
const over = cents((billed25 - fair25) * 12 + (billed26 - fair26) * 12)

test('every figure in the sample case follows from the first rent', () => {
  for (const n of [first, billed25, billed26]) assert.ok(source('invoices').excerpt.includes(euro(n)), euro(n))
  assert.ok(source('offer').excerpt.includes(euro(offer)))
  assert.ok(claims.over.text.includes(euro(over)))
  for (const n of [billed25, fair25, cents(billed25 - fair25), billed26, fair26, cents(billed26 - fair26)]) assert.ok(claims.over.working.includes(euro(n)), euro(n))
  assert.ok(claims.fair.text.includes(euro(fair27)) && claims.fair.text.includes(euro(offer - fair27)))
  for (const draft of DRAFTS) assert.ok(draft.body.includes(euro(over)) && draft.body.includes(euro(fair27)))
})

test('every claim points at passages that were already read, or says nothing was found', () => {
  const read = new Set()
  for (const event of events) {
    if (event.type === 'source') read.add(event.source.id)
    if (event.type !== 'claim') continue
    const { id, support, sources, working } = event.claim
    if (support === 'missing') assert.equal(sources.length, 0)
    else assert.ok(sources.length > 0, id)
    for (const s of sources) assert.ok(read.has(s), `${id} cites ${s} before it is read`)
    if (support === 'derived') assert.ok(working, `${id} shows no working`)
  }
})

test('the word count on screen is the real one, and nobody passes their estimate', () => {
  const step = events.find((e) => e.type === 'step' && e.step.id === 'draft' && e.step.result).step
  assert.ok(step.result.includes(`${words(DRAFTS[0].body)} words`), `the draft has ${words(DRAFTS[0].body)} words`)
  const spent = {}
  for (const e of events) if (e.type === 'spend') spent[e.by] = cents((spent[e.by] ?? 0) + e.amount)
  for (const party of PARTIES) assert.ok(spent[party.id] <= party.estimate, party.id)
  assert.ok(Object.values(spent).reduce((a, b) => a + b, 0) < LEASE.limit)
})
