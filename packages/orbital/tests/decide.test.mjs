import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'
import './ts.mjs'

const { after, canMove, estimate, heldBy, replan } = await import('../kit/ax/planning.ts')
const { allow, give, may } = await import('../kit/ax/rules.ts')
const { canonical, openRequest, ranOut, reduce, emptyRun } = await import('../kit/ax/contracts.ts')
const { scripted } = await import('../kit/ax/scripted.ts')
const { events } = await import('../kit/adapters/ai-sdk.ts')
const { MACHINE, PLAN, PUBLISH, RENT, RULES } = await import('../content/release.ts')

const now = new Date('2026-12-25T12:00:00Z')
const euros = (amount) => ({ amount, currency: 'EUR' })

test('leaving a step out takes along what depends on it, and taking one back in restores what it needs', () => {
  const steps = [{ id: 'a', title: 'A', by: 'x', estimate: 1 }, { id: 'b', title: 'B', by: 'x', needs: ['a'], estimate: 2 }, { id: 'c', title: 'C', by: 'x', needs: ['b'], estimate: 4 }, { id: 'd', title: 'D', by: 'x', estimate: 8 }]
  assert.deepEqual(after(steps, 'a'), ['b', 'c'])
  const without = replan(steps, { type: 'skip', id: 'a', skip: true })
  assert.deepEqual(without.filter((s) => s.skip).map((s) => s.id), ['a', 'b', 'c'])
  assert.equal(estimate(without), 8)
  const back = replan(without, { type: 'skip', id: 'c', skip: false })
  assert.deepEqual(back.filter((s) => s.skip), [])
})

test('a step that has to happen keeps itself and everything it needs', () => {
  for (const id of ['preview', 'check', 'build']) {
    assert.ok(heldBy(PLAN, id), id)
    assert.equal(replan(PLAN, { type: 'skip', id, skip: true }), PLAN)
  }
  assert.equal(heldBy(PLAN, 'pictures'), null)
})

test('no step can stand before something it needs, however it is moved', () => {
  let steps = PLAN
  for (let i = 0; i < 400; i++) {
    const { id } = steps[(i * 7) % steps.length]
    const by = i % 3 ? -1 : 1
    if (!canMove(steps, id, by)) assert.equal(replan(steps, { type: 'move', id, by }), steps)
    steps = replan(steps, { type: 'move', id, by })
    steps.forEach((s, at) => s.needs?.forEach((need) => assert.ok(steps.findIndex((x) => x.id === need) < at, `${s.id} came before ${need}`)))
  }
  assert.deepEqual(steps.map((s) => s.id).sort(), PLAN.map((s) => s.id).sort())
})

test('a step cannot be emptied', () => {
  assert.equal(replan(PLAN, { type: 'write', id: 'build', title: '   ' }), PLAN)
})

test('anything that is not clearly allowed is asked', () => {
  const rule = { ...RENT, level: 'alone' }
  const ask = (rules, asked, at = now) => may(rules, asked, at).level
  assert.equal(ask([rule], { action: 'machine.rent', amount: euros(2) }), 'alone')
  assert.equal(ask([], { action: 'machine.rent', amount: euros(1) }), 'ask', 'no rule')
  assert.equal(ask([rule], { action: 'machine.buy', amount: euros(1) }), 'ask', 'another action')
  assert.equal(ask([rule], { action: 'machine.rent', amount: euros(2.01) }), 'ask', 'above the limit')
  assert.equal(ask([rule], { action: 'machine.rent' }), 'ask', 'the amount is not known')
  assert.equal(ask([rule], { action: 'machine.rent', amount: { amount: 1, currency: 'USD' } }), 'ask', 'another currency')
  assert.equal(ask([rule], { action: 'machine.rent', amount: euros(NaN) }), 'ask', 'not a number')
  assert.equal(ask([rule], { action: 'machine.rent', amount: euros(1) }, new Date('2027-02-01T00:00:00Z')), 'ask', 'it ran out')
  assert.equal(ask([{ ...rule, until: 'soon' }], { action: 'machine.rent', amount: euros(1) }), 'ask', 'a date nobody can read')
  assert.equal(ask([{ ...rule, upTo: undefined }], { action: 'machine.rent', amount: euros(1) }), 'ask', 'money without a limit')
  assert.equal(ask([{ ...rule, locked: true }], { action: 'machine.rent', amount: euros(1) }), 'ask', 'locked')
  assert.equal(ask([rule], { action: 'machine.rent', amount: { ...euros(1), per: 'month' } }), 'ask', 'once is not every month')
  for (const amount of [NaN, undefined, Infinity, -1]) for (const upTo of [undefined, rule.upTo]) assert.equal(ask([{ ...rule, upTo }], { action: 'machine.rent', amount: euros(amount) }), 'ask', `${amount} with ${upTo?.amount}`)
  assert.equal(ask([{ ...rule, level: 'never' }], { action: 'machine.rent', amount: euros(1) }), 'never')
})

test('a locked action cannot be opened by a setting or by an offer', () => {
  const locked = RULES.find((r) => r.locked)
  assert.equal(allow(RULES, locked.action, 'alone', now).find((r) => r.action === locked.action).level, 'ask')
  assert.equal(give(RULES, { ...locked, locked: false, level: 'alone' }, now), RULES)
  assert.equal(allow(RULES, locked.action, 'never', now).find((r) => r.action === locked.action).level, 'never')
})

test('taking a permission back forgets when it was given, and giving it again starts a new count', () => {
  const back = allow(RULES, 'machine.rent', 'ask', now).find((r) => r.action === 'machine.rent')
  assert.equal(back.given, undefined)
  assert.equal(back.until, undefined)
  const again = give(RULES, RENT, now).find((r) => r.action === 'machine.rent')
  assert.deepEqual([again.used, again.given, again.until], [0, now.toISOString(), RENT.until])
})

const until = async (runtime, ready) => { for (let i = 0; i < 400; i++) { if (ready(runtime.get())) return runtime.get(); await sleep(5) } assert.fail(`stuck at ${runtime.get().state}`) }
const printed = (run) => openRequest(run)?.print

test('a yes that comes too late does nothing, and the same question can be asked again', async () => {
  let at = now.getTime()
  const r = scripted(PUBLISH, { pace: 0.01, now: () => new Date(at) })
  r.begin('go')
  const first = openRequest(await until(r, printed))
  assert.equal(ranOut(first, new Date(at)), false)
  at += 31 * 60_000
  r.decide(first.id, first.print, 'approved')
  assert.equal(r.get().requests[0].state, 'expired')
  assert.equal(r.get().receipts.length, 0)
  r.askAgain(first.id)
  const second = openRequest(await until(r, printed))
  assert.notEqual(second.id, first.id)
  assert.ok(Date.parse(second.until) > at)
  r.decide(second.id, second.print, 'approved')
  assert.equal((await until(r, (x) => x.state === 'done')).receipts.length, 1)
})

test('a question that is still open cannot be asked twice', async () => {
  const r = scripted(MACHINE, { pace: 0.01 })
  r.begin('go')
  const open = openRequest(await until(r, printed))
  r.askAgain(open.id)
  await sleep(20)
  assert.equal(r.get().requests.length, 1)
})

test('the reason for a no stays with the no', async () => {
  const r = scripted(PUBLISH, { pace: 0.01 })
  r.begin('go')
  const open = openRequest(await until(r, printed))
  r.decide(open.id, open.print, 'declined', 'Show it to ten people first')
  const run = await until(r, (x) => x.state === 'done')
  assert.equal(run.requests[0].because, 'Show it to ten people first')
  assert.equal(run.receipts.length, 0)
})

test('with the AI SDK, the reason for a no is shown where the step stands', () => {
  const part = { type: 'tool-send', toolCallId: '1', state: 'output-denied', input: {}, approval: { id: 'q', approved: false, reason: 'Not today' } }
  const list = events({ messages: [{ id: 'm', role: 'assistant', parts: [part] }], status: 'ready' }, { parties: [], limit: 1, tools: { send: { doing: () => 'Send it' } } })
  const run = list.reduce(reduce, emptyRun('x', [], 1))
  assert.match(run.steps[0].result, /Not today/)
})

test('a time limit nobody can read counts as over', () => {
  for (const until of ['in 15 minutes', 'NaN', '2026-99-99']) assert.equal(ranOut({ until }, now), true, until)
  assert.equal(ranOut({}, now), false)
})

test('with the AI SDK, the first time limit stays, however often the chat is read again', () => {
  const part = { type: 'tool-send', toolCallId: '1', state: 'approval-requested', input: {}, approval: { id: 'q' } }
  const intent = { journey: 'x', action: 'Send', lines: [], data: {} }
  const tools = { send: { doing: () => 'Send it', ask: () => ({ intent, why: '', ifNot: '', undo: '', yes: 'Send', until: '2030-01-01T00:00:00Z' }) } }
  const list = events({ messages: [{ id: 'm', role: 'assistant', parts: [part] }], status: 'ready' }, { parties: [], limit: 1, tools }, { [canonical(intent)]: 'abc' }, { q: '2026-12-25T12:15:00Z' })
  assert.equal(list.find((e) => e.type === 'ask').request.until, '2026-12-25T12:15:00Z')
})
