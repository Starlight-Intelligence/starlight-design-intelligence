import assert from 'node:assert/strict'
import { test } from 'node:test'
import './resolve-ts.mjs'

// Loaded after the hook above, so the file also runs from the repository's own test command.
const { ApprovalDesk, ARM_MS, Attempts, GRANT_MS, canonical, describe, formatMoney, isUnaltered, makeReceipt } = await import('../kit/core/index.ts')

const intent = (quantity = 2) => ({
  journey: 'buy', action: 'Place order', lines: [{ label: 'Lamp', value: `${quantity}, smoke` }],
  total: { amount: quantity * 180, currency: 'EUR' }, data: { quantity, finish: 'smoke' },
})
const decision = { by: 'agent-with-approval', approvedAt: '2026-12-24T10:00:00Z' }
/** One browser tab's storage. */
const tab = () => { const m = new Map(), s = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; return () => s }
/** A clock that moves a second each time it is read, so a question is never brand new. */
const ticking = (t = 0) => () => (t += 1000)
const open = (now = ticking()) => { const d = new ApprovalDesk(now); d.setIntent(intent()); return d }

test('canonical text ignores key order and keeps values apart', () => {
  assert.equal(canonical({ b: 1, a: [{ d: 1, c: 2 }] }), canonical({ a: [{ c: 2, d: 1 }], b: 1 }))
  assert.notEqual(canonical({ a: 1 }), canonical({ a: '1' }))
  assert.equal(canonical({ a: undefined, b: null }), '{"b":null}')
})

test('a value that has no exact text is refused, so a yes for one date never fits another', () => {
  for (const bad of [new Date(0), new Map([['a', 1]]), new Set([1]), new (class { a = 1 })(), () => 1, 1n, Symbol('a')]) assert.throws(() => canonical({ data: { bad } }), TypeError)
  assert.equal(new Set([NaN, Infinity, -Infinity, null].map((n) => canonical({ n }))).size, 4)
  assert.equal(canonical(Object.assign(Object.create(null), { a: 1 })), '{"a":1}')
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

test('a request without an answer keeps its id, also after another request in between', async () => {
  let n = 0; const a = new Attempts('buy', tab(), () => `id${++n}`), id = async (q) => (await a.begin(intent(q), decision)).id
  assert.equal(await id(1), 'id1'); assert.equal(await id(2), 'id2'); assert.equal(await id(1), 'id1')
  a.settle('id1'); assert.equal(await id(1), 'id3'); assert.equal(await id(2), 'id2')
})

test('a reloaded page finds the id and the first decision again, and no order details are stored', async () => {
  const storage = tab(), first = await new Attempts('buy', storage).begin(intent(), decision)
  const reloaded = new Attempts('buy', storage), again = await reloaded.begin({ ...intent(), lines: [], action: 'Bestellen' }, { by: 'person', approvedAt: 'later' })
  assert.deepEqual(again, { ...first, again: true }); assert.equal(first.again, false)
  assert.equal(await reloaded.unanswered(intent()), 'this'); assert.equal(await reloaded.unanswered(intent(5)), 'earlier')
  assert.equal(await new Attempts('book', storage).unanswered(intent()), null)
  assert.doesNotMatch(storage().getItem('agent-ready:buy'), /smoke|quantity|amount|EUR/)
  reloaded.settle((await reloaded.begin(intent(), decision)).id); assert.equal(await reloaded.unanswered(intent()), null); assert.equal(storage().getItem('agent-ready:buy'), null)
})

test('blocked or full storage still keeps the id while the page is open', async () => {
  const full = () => ({ getItem: () => null, setItem() { throw new Error('full') }, removeItem() {} })
  for (const storage of [() => { throw new Error('blocked') }, full]) {
    const a = new Attempts('buy', storage), first = await a.begin(intent(), decision)
    assert.equal((await a.begin(intent(), decision)).id, first.id); assert.equal(await a.unanswered(intent()), 'this')
    a.settle(first.id); assert.equal(await a.unanswered(intent()), null)
  }
})

test('nobody is asked while a request is being sent', async () => {
  const d = open(); d.hold(true); assert.equal(await d.request(), 'busy'); assert.equal(d.getState().waiting, null)
  d.hold(false); const asked = d.request(); assert.ok(d.getState().waiting); d.decline(); await asked
})

test('a receipt shows when it was edited', async () => {
  const r = await makeReceipt({ intent: intent(), by: 'agent-with-approval', approvedAt: '2026-12-22T10:00:00Z', completedAt: '2026-12-22T10:00:01Z', reference: 'S-1' })
  assert.match(r.fingerprint, /^[0-9a-f]{64}$/)
  assert.equal(await isUnaltered(r), true)
  assert.equal(await isUnaltered({ ...r, reference: 'S-2' }), false)
  assert.equal(await isUnaltered({ ...r, fingerprint: null }), false)
})

test('after a later change, the same choice gets a new id', async () => {
  const a = new Attempts('account', tab())
  const first = await a.begin(intent(3), decision)
  await a.begin(intent(4), decision, { replaces: true })
  assert.equal(await a.unanswered(intent(3)), 'earlier')
  assert.equal((await a.begin(intent(4), decision, { replaces: true })).again, true)
  const again = await a.begin(intent(3), decision, { replaces: true })
  assert.deepEqual([again.again, again.id === first.id], [false, false])
})
