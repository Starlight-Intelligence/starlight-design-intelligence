import assert from 'node:assert/strict'
import { test } from 'node:test'
import './resolve-ts.mjs'

// Loaded after the hook above, so the file also runs from the repository's own test command.
const { ApprovalDesk, ARM_MS, Attempts, GRANT_MS, canonical, describe, formatMoney, isUnaltered, makeReceipt } = await import('../kit/core/index.ts')

const intent = (quantity = 2) => ({
  journey: 'buy', action: 'Place order', lines: [{ label: 'Lamp', value: `${quantity}, smoke` }],
  total: { amount: quantity * 180, currency: 'EUR' }, data: { quantity, finish: 'smoke' },
})
/** A clock that moves a second each time it is read, so a question is never brand new. */
const ticking = (t = 0) => () => (t += 1000)
const open = (now = ticking()) => { const d = new ApprovalDesk(now); d.setIntent(intent()); return d }

test('canonical text ignores key order and keeps values apart', () => {
  assert.equal(canonical({ b: 1, a: [{ d: 1, c: 2 }] }), canonical({ a: [{ c: 2, d: 1 }], b: 1 }))
  assert.notEqual(canonical({ a: 1 }), canonical({ a: '1' }))
  assert.equal(canonical({ a: undefined, b: null }), '{"b":null}')
})

test('the sentence for the agent carries every line and the total', () => {
  assert.equal(describe(intent()), 'Place order. Lamp: 2, smoke. Total: €360.00')
  assert.equal(formatMoney({ amount: 29, currency: 'EUR', per: 'month' }), '€29.00 a month')
})

test('a yes works once', async () => {
  const d = open(); const asked = d.request()
  assert.equal(d.getState().waiting.data.quantity, 2)
  assert.equal(d.approve(true), true)
  assert.equal(await asked, 'approved')
  assert.ok(d.consume()); assert.equal(d.consume(), null)
})

test('a scripted click cannot approve', async () => {
  const d = open(); const asked = d.request()
  assert.equal(d.approve(false), false)
  assert.ok(d.getState().waiting)
  d.decline(); assert.equal(await asked, 'declined'); assert.equal(d.consume(), null)
})

test('any change closes the question, and changing it back does not reopen it', async () => {
  const d = open(); const asked = d.request()
  d.setIntent(intent(3)); d.setIntent(intent(2))
  assert.equal(await asked, 'changed')
  assert.equal(d.approve(true), false); assert.equal(d.consume(), null)
})

test('a change after the yes and before the press voids it', async () => {
  const d = open(); const asked = d.request(); d.approve(true); await asked
  d.setIntent(intent(9)); assert.equal(d.consume(), null)
  d.setIntent(intent(2)); assert.equal(d.consume(), null)
})

test('a yes expires', async () => {
  let t = 0; const d = open(() => t); const asked = d.request(); t = ARM_MS; d.approve(true); await asked
  t += GRANT_MS + 1; assert.equal(d.consume(), null)
})

test('a click that was already on its way cannot approve', async () => {
  let t = 0; const d = open(() => t); const asked = d.request()
  t = ARM_MS - 1; assert.equal(d.approve(true), false); assert.ok(d.getState().waiting)
  t = ARM_MS; assert.equal(d.approve(true), true); assert.equal(await asked, 'approved')
})

test('a second question cannot replace the first', async () => {
  const d = open(); const first = d.request()
  assert.equal(await d.request(), 'busy')
  d.approve(true); assert.equal(await first, 'approved')
})

test('asking again clears an unused yes', async () => {
  const d = open(); const first = d.request(); d.approve(true); await first
  const second = d.request(); assert.equal(d.consume(), null); d.decline(); await second
})

test('an aborted or empty question is never a yes', async () => {
  assert.equal(await new ApprovalDesk().request(), 'expired')
  const d = open(); const c = new AbortController(); const asked = d.request(c.signal); c.abort()
  assert.equal(await asked, 'expired'); assert.equal(d.approve(true), false)
})

test('rendering the same request again changes nothing', async () => {
  const d = open(); const asked = d.request(); let calls = 0; d.subscribe(() => calls++)
  d.setIntent(intent()); assert.equal(calls, 0); assert.ok(d.getState().waiting)
  d.approve(true); assert.equal(await asked, 'approved')
})

test('a request without an answer keeps its id, also after another request in between', () => {
  let n = 0; const a = new Attempts(() => `id${++n}`)
  assert.equal(a.idFor('A'), 'id1'); assert.equal(a.idFor('B'), 'id2'); assert.equal(a.idFor('A'), 'id1')
  a.settle('A'); assert.equal(a.idFor('A'), 'id3'); assert.equal(a.idFor('B'), 'id2')
})

test('a receipt shows when it was edited', async () => {
  const r = await makeReceipt({ intent: intent(), by: 'agent-with-approval', approvedAt: '2026-12-22T10:00:00Z', completedAt: '2026-12-22T10:00:01Z', reference: 'S-1' })
  assert.match(r.fingerprint, /^[0-9a-f]{64}$/)
  assert.equal(await isUnaltered(r), true)
  assert.equal(await isUnaltered({ ...r, reference: 'S-2' }), false)
  assert.equal(await isUnaltered({ ...r, fingerprint: null }), false)
})
