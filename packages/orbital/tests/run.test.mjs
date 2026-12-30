import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'
import './ts.mjs'

// Loaded after the helper above, so these files also run on their own with a plain `node --test`.
const { canonical, describe, emptyRun, fingerprint, openRequest, reduce, Refused, standing } = await import('../kit/ax/contracts.ts')
const { scripted } = await import('../kit/ax/scripted.ts')
const { LEASE } = await import('../content/lease.ts')

const until = async (runtime, ready) => {
  for (let i = 0; i < 400; i++) {
    if (ready(runtime.get())) return runtime.get()
    await sleep(5)
  }
  assert.fail(`stuck at ${runtime.get().state}`)
}
const reach = async () => {
  const r = scripted(LEASE, { pace: 0.004 })
  r.begin(LEASE.question)
  await until(r, openRequest)
  return r
}

test('a fingerprint ignores field order and notices any change', async () => {
  assert.equal(canonical({ b: 1, a: [2, { d: 3, c: 4 }] }), canonical({ a: [2, { c: 4, d: 3 }], b: 1 }))
  assert.notEqual(await fingerprint({ amount: 12.4 }), await fingerprint({ amount: 12.41 }))
})

test('approving the exact request, twice, produces one receipt for exactly that intent', async () => {
  const r = await reach()
  const request = openRequest(r.get())
  assert.equal(standing(r.get()), 'checked')
  r.decide(request.id, request.print, 'approved')
  r.decide(request.id, request.print, 'approved')
  const run = await until(r, (x) => x.state === 'done')
  assert.equal(run.receipts.length, 1)
  assert.deepEqual(run.receipts[0].intent, request.intent)
  assert.equal(run.requests.length, 1)
})

test('an approval for anything other than what was read is refused and asked again', async () => {
  const r = await reach()
  r.decide(openRequest(r.get()).id, '0'.repeat(64), 'approved')
  const run = await until(r, (x) => x.requests.length === 2 && openRequest(x))
  assert.equal(run.requests[0].state, 'changed')
  assert.equal(run.receipts.length, 0)
})

test('an edit after the check makes the check out of date and voids the open request', async () => {
  const r = await reach()
  const before = openRequest(r.get())
  r.edit(`${r.get().draft.versions.at(-1).body}\n\nOne more line.`)
  const run = await until(r, (x) => x.requests.length === 2 && openRequest(x))
  assert.equal(standing(run), 'out of date')
  assert.notEqual(openRequest(run).print, before.print)
  r.decide(before.id, before.print, 'approved')
  await sleep(20)
  assert.equal(r.get().receipts.length, 0)
})

test('saying no sends nothing and still finishes', async () => {
  const r = await reach()
  const request = openRequest(r.get())
  r.decide(request.id, request.print, 'declined')
  const run = await until(r, (x) => x.state === 'done')
  assert.equal(run.receipts.length, 0)
  assert.equal(run.steps.at(-1).result, 'Nothing was sent')
})

test('a connection lost while sending is reported as unknown, then settled without sending twice', async () => {
  const r = await reach()
  const request = openRequest(r.get())
  r.decide(request.id, request.print, 'approved')
  await until(r, (x) => x.steps.some((s) => s.id === 'post' && s.state === 'running'))
  r.lose()
  const cut = r.get()
  assert.equal(cut.state, 'interrupted')
  assert.ok(cut.halt.unknown)
  assert.equal(cut.steps.at(-1).state, 'unknown')
  assert.match(describe(cut), /unconfirmed/)
  r.resume()
  const run = await until(r, (x) => x.state === 'done')
  assert.equal(run.receipts.length, 1)
})

test('if the outside world says nothing arrived there is no receipt, and the person is asked again', async () => {
  const beats = LEASE.beats.map((b) => (b.ask ? { ...b, ask: { ...b.ask, arrived: false } } : b))
  const r = scripted({ ...LEASE, beats }, { pace: 0.004 })
  r.begin(LEASE.question)
  await until(r, openRequest)
  const request = openRequest(r.get())
  r.decide(request.id, request.print, 'approved')
  await until(r, (x) => x.steps.some((s) => s.id === 'post' && s.state === 'running'))
  r.lose()
  r.resume()
  const run = await until(r, openRequest)
  assert.equal(run.receipts.length, 0)
  assert.equal(run.steps.at(-1).state, 'failed')
  assert.notEqual(openRequest(run).id, request.id)
  assert.equal(openRequest(run).print, request.print)
})

test('work stops before it passes the limit and carries on when the limit is raised', async () => {
  const r = scripted(LEASE, { pace: 0.004 })
  r.setLimit(1)
  r.begin(LEASE.question)
  const run = await until(r, (x) => x.state === 'stopped')
  assert.ok(run.spent <= 1)
  assert.match(run.halt.reason, /limit/)
  r.setLimit(6)
  r.resume()
  await until(r, openRequest)
})

test('pause holds, stop ends, and both can be resumed', async () => {
  const r = scripted(LEASE, { pace: 0.02 })
  r.begin(LEASE.question)
  await until(r, (x) => x.steps.length > 0)
  r.pause()
  const held = r.get()
  await sleep(60)
  assert.equal(r.get(), held)
  r.stop()
  assert.equal(r.get().state, 'stopped')
  r.resume()
  await until(r, openRequest)
})

test('a check that comes back late does not count for the version written since', () => {
  const version = (id) => ({ type: 'draft', title: 'Letter', version: { id, label: id, by: 'You', at: '', body: id } })
  const check = (of, state) => ({ type: 'check', check: { by: 'Second reader', of, state, notes: [] } })
  const run = [version('v1'), check('v1', 'running'), version('v2'), check('v1', 'passed')].reduce(reduce, emptyRun('x', [], 1))
  assert.equal(standing(run), 'out of date')
  assert.equal(standing(reduce(run, check('v2', 'passed'))), 'checked')
})

test('an agent saying it is finished never counts as checked', () => {
  let run = reduce(emptyRun('x', [], 1), { type: 'answer', text: 'Yes.' })
  assert.equal(standing(run), 'own word')
  run = reduce(run, { type: 'state', state: 'done' })
  assert.match(describe(run), /Nobody else has checked/)
})

const travelling = async (...fates) => {
  const acts = []
  const r = scripted(LEASE, { pace: 0.004, travel: { takes: 500, fate: () => fates.shift() ?? 'arrives' }, onAct: (id) => acts.push(id) })
  r.begin(LEASE.question)
  await until(r, (x) => openRequest(x)?.print)
  return { r, acts, asked: openRequest(r.get()) }
}

test('a lost answer is found again under the same request and is never acted on twice', async () => {
  const { r, acts, asked } = await travelling('lost', 'lost')
  await assert.rejects(r.decide(asked.id, asked.print, 'approved'), (e) => !(e instanceof Refused))
  assert.equal(acts.length, 1)
  assert.equal(r.get().receipts.length, 0)
  assert.equal(openRequest(r.get()).id, asked.id, 'the page still waits')
  assert.equal(await r.lookUp(asked.id, asked.print), 'approved')
  const run = await until(r, (x) => x.state === 'done')
  assert.equal(run.receipts.length, 1)
  assert.deepEqual(acts, [asked.id])
})

test('even a page that sends a lost answer again gets one action', async () => {
  const { r, acts, asked } = await travelling('lost', 'arrives')
  await assert.rejects(r.decide(asked.id, asked.print, 'approved'))
  await r.decide(asked.id, asked.print, 'approved')
  await until(r, (x) => x.state === 'done')
  assert.deepEqual(acts, [asked.id])
})

test('an answer that failed did nothing, and looking it up says so', async () => {
  const { r, acts, asked } = await travelling('refused')
  await assert.rejects(r.decide(asked.id, asked.print, 'approved'), Refused)
  assert.equal(await r.lookUp(asked.id, asked.print), 'nothing')
  assert.deepEqual(acts, [])
  assert.equal(openRequest(r.get()).id, asked.id)
})

test('words that change while an answer is lost do not hide what was done for the old ones', async () => {
  const { r, acts, asked } = await travelling('lost')
  await assert.rejects(r.decide(asked.id, asked.print, 'approved'))
  r.edit(`${r.get().draft.versions.at(-1).body}\n\nOne more line.`)
  await until(r, (x) => openRequest(x)?.print && openRequest(x).id !== asked.id)
  assert.equal(await r.lookUp(asked.id, asked.print), 'approved')
  const run = r.get()
  assert.equal(run.receipts.length, 1)
  assert.equal(await fingerprint(run.receipts[0].intent), asked.print)
  assert.equal(run.ended[run.receipts[0].reference].now, openRequest(run).print)
  assert.deepEqual(acts, [asked.id])
})

test('a receipt keeps the version it was for, and ends when the text changes and not before', async () => {
  const r = await reach()
  const { id, print } = openRequest(r.get())
  r.decide(id, print, 'approved')
  const { receipts: [receipt], draft } = await until(r, (x) => x.state === 'done')
  assert.equal(await fingerprint(receipt.intent), print, 'the version can be worked out from the receipt alone')
  assert.notEqual(receipt.fingerprint, print, 'the fingerprint of the receipt is not the version')
  assert.deepEqual(r.get().ended ?? {}, {})
  const body = draft.versions.at(-1).body
  r.edit(`${body}\n\nOne more line.`)
  const run = await until(r, (x) => x.ended?.[receipt.reference])
  assert.deepEqual(run.receipts, [receipt], 'the receipt itself is not touched')
  assert.notEqual(run.ended[receipt.reference].now, print)
  assert.ok(Date.parse(run.ended[receipt.reference].at))
  assert.deepEqual(reduce(run, { type: 'ended', reference: receipt.reference }).ended, {})
})

test('another answer to a request that was already done does not change what was done', async () => {
  for (const second of ['arrives', 'refused', 'lost']) {
    const { r, acts, asked } = await travelling('lost', second)
    await assert.rejects(r.decide(asked.id, asked.print, 'approved'))
    assert.equal(openRequest(r.get()).unanswered, 'approved', 'a page that opens again knows that an answer is out')
    assert.equal(await r.decide(asked.id, asked.print, 'declined'), 'approved', 'it hears what was really decided')
    const run = await until(r, (x) => x.state === 'done')
    assert.equal(run.requests[0].state, 'approved')
    assert.equal(run.receipts.length, 1)
    assert.equal(await r.lookUp(asked.id, asked.print), 'approved')
    assert.deepEqual(acts, [asked.id])
  }
})

test('looking up an answer again changes nothing, with and without an edit in between', async () => {
  const { r, asked } = await travelling('lost')
  await assert.rejects(r.decide(asked.id, asked.print, 'approved'))
  await r.lookUp(asked.id, asked.print)
  assert.equal(await r.lookUp(asked.id, asked.print), 'approved', 'also while it is still being done')
  const run = await until(r, (x) => x.state === 'done')
  assert.equal(await r.lookUp(asked.id, asked.print), 'approved')
  assert.equal(r.get(), run)
  assert.equal(run.receipts.length, 1)
  assert.deepEqual(run.ended ?? {}, {})

  const other = await travelling('lost')
  await assert.rejects(other.r.decide(other.asked.id, other.asked.print, 'approved'))
  other.r.edit(`${other.r.get().draft.versions.at(-1).body}\n\nOne more line.`)
  await until(other.r, (x) => openRequest(x)?.print && openRequest(x).id !== other.asked.id)
  await Promise.all([other.r.lookUp(other.asked.id, other.asked.print), other.r.lookUp(other.asked.id, other.asked.print)])
  await other.r.lookUp(other.asked.id, other.asked.print)
  assert.equal(other.r.get().receipts.length, 1)
})
