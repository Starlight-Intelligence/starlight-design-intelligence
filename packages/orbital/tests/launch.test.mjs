import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'
import './ts.mjs'

const { counter, declined } = await import('../kit/launch/count.ts')
const { needed, read } = await import('../kit/launch/reading.ts')
const { readJoin } = await import('../kit/launch/list.ts')
const { collect, join, readBatch } = await import('../kit/launch/server.ts')

test('each step counts once, and joining is sent at once', () => {
  const sent = []
  const c = counter({ page: '/', arms: () => ({ first: 'b' }), send: (b) => sent.push(b) })
  for (let i = 0; i < 5; i++) c.add({ name: 'tried', place: 'approval' })
  assert.equal(sent.length, 0)
  c.add({ name: 'joined', place: 'orbital' })
  assert.deepEqual(sent, [{ v: 1, page: '/', said: [{ name: 'tried', place: 'approval' }, { name: 'joined', place: 'orbital' }], arms: { first: 'b' } }])
  c.flush()
  assert.equal(sent.length, 1)
})

test('people who asked not to be tracked are left alone', () => {
  assert.equal(declined({ doNotTrack: '1' }), true)
  assert.equal(declined({ globalPrivacyControl: true }), true)
  assert.equal(declined({ doNotTrack: null }), false)
})

test('the size of a test agrees with the textbook', () => {
  // Two-sided 5 percent, 80 percent power, from 3.8 to 4.56 percent, worked out by hand: 10,886 give or take rounding.
  assert.ok(Math.abs(needed(0.038, 0.2) - 10_886) < 15, String(needed(0.038, 0.2)))
  assert.ok(needed(0.038, 0.1) > 3.5 * needed(0.038, 0.2))
  for (const [rate, lift] of [[0, 0.2], [0.1, 0], [0.9, 0.5], [NaN, 1]]) assert.throws(() => needed(rate, lift))
})

test('a test that is not finished has no winner, however good it looks', () => {
  assert.deepEqual(read({ visitors: 100, joined: 1 }, { visitors: 100, joined: 30 }, 1000), { say: 'too early', needed: 1000, missing: 900 })
  assert.equal(read({ visitors: 11_000, joined: 418 }, { visitors: 11_000, joined: 517 }, 10_900).say, 'b')
  assert.equal(read({ visitors: 11_000, joined: 517 }, { visitors: 11_000, joined: 418 }, 10_900).say, 'a')
  assert.equal(read({ visitors: 11_000, joined: 418 }, { visitors: 11_000, joined: 430 }, 10_900).say, 'no clear difference')
  assert.equal(read({ visitors: 10, joined: 0 }, { visitors: 10, joined: 0 }, 10).say, 'no clear difference')
})

test('two versions that are the same rarely look different', () => {
  let seed = 7
  const luck = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  const arm = () => { let joined = 0; for (let i = 0; i < 2000; i++) if (luck() < 0.05) joined++; return { visitors: 2000, joined } }
  let wrong = 0
  for (let i = 0; i < 400; i++) if (['a', 'b'].includes(read(arm(), arm(), 2000).say)) wrong++
  assert.ok(wrong / 400 > 0.02 && wrong / 400 < 0.085, `${wrong} of 400`)
})

const post = (body, headers = { origin: 'https://kit.example' }) => new Request('https://kit.example/api', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) })
const memory = () => {
  const rows = new Map()
  let lock = Promise.resolve()
  return { rows, update: (p, e, change) => (lock = lock.then(async () => { const before = rows.get(e) ?? null; await sleep(1); rows.set(e, change(before, rows.size + 1)); return { created: !before } })) }
}
const person = { productId: 'orbital', email: ' Ada@Example.com ', consent: true, source: '/' }

const open = (store, more = {}) => ({ products: ['orbital'], origins: ['https://kit.example'], store, ...more })

test('an address is stored once, and the browser that joined can add answers', async () => {
  const store = memory(), written = []
  const options = open(store, { joined: async (e) => void written.push(e.email) })
  const { key } = await (await join(post(person), options)).json()
  await join(post({ ...person, source: '/later', key, priceBand: '100-299', urgency: 'now' }), options)
  await join(post(person), options)
  const row = store.rows.get('ada@example.com')
  assert.equal(store.rows.size, 1)
  assert.deepEqual([row.position, row.source, row.priceBand, row.urgency], [1, '/', '100-299', 'now'])
  assert.deepEqual(written, ['ada@example.com'], 'one message, for the first time only')
})

test('somebody who only knows the address cannot change its answers, and does not learn that it is there', async () => {
  const store = memory(), options = open(store)
  const { key } = await (await join(post(person), options)).json()
  await join(post({ ...person, key, priceBand: '300-999' }), options)
  const stranger = await join(post({ ...person, priceBand: 'free-only', pain: 'x' }), options)
  const body = await stranger.json()
  assert.equal(stranger.status, 200)
  assert.deepEqual(Object.keys(body), ['ok', 'key'])
  assert.notEqual(body.key, key)
  await join(post({ ...person, key: body.key, priceBand: 'free-only' }), options)
  const row = store.rows.get('ada@example.com')
  assert.deepEqual([row.priceBand, row.pain, row.key], ['300-999', undefined, key])
  assert.equal(row.others.length, 2)
})

test('two requests at the same moment lose nothing and send one message', async () => {
  const store = memory(), written = []
  const options = open(store, { joined: async () => void written.push(1) })
  await Promise.all([join(post(person), options), join(post({ ...person, priceBand: '100-299' }), options)])
  const row = store.rows.get('ada@example.com')
  assert.equal(written.length, 1)
  assert.equal(row.priceBand ?? row.others?.[0].priceBand, '100-299')
})

test('the answer does not wait for the message, so its speed tells nothing', async () => {
  let work
  const slow = open(memory(), { joined: () => sleep(400), later: (w) => { work = w } })
  const start = performance.now()
  await join(post(person), slow)
  assert.ok(performance.now() - start < 200)
  await work
})

test('without agreement, with a wrong address or from another site, nothing is stored', async () => {
  const store = memory(), options = { products: ['orbital'], origins: ['https://kit.example'], store }
  assert.equal((await join(post({ ...person, consent: 'yes' }), options)).status, 400)
  assert.equal((await join(post({ ...person, email: 'ada' }), options)).status, 400)
  assert.equal((await join(post({ ...person, productId: 'other' }), options)).status, 404)
  assert.equal((await join(post(person, { origin: 'https://bad.example' }), options)).status, 403)
  assert.equal((await join(post(person, {}), options)).status, 403)
  assert.equal((await join(post('{'), options)).status, 400)
  assert.equal((await join(post({ ...person, pain: 'x'.repeat(5000) }), options)).status, 400)
  assert.equal(store.rows.size, 0)
})

test('when the storage fails, the person is told and the address is not in the log', async (t) => {
  const log = t.mock.method(console, 'error', () => {})
  const answer = await join(post(person), { products: ['orbital'], origins: ['https://kit.example'], store: { update: async () => { throw new Error('down ada@example.com') } } })
  assert.equal(answer.status, 503)
  assert.doesNotMatch(JSON.stringify(log.mock.calls.map((c) => c.arguments)), /ada/i)
})

test('answers that are not on the list are dropped', () => {
  assert.deepEqual(readJoin({ ...person, priceBand: 'a million', urgency: 'now', extra: 'x' }), { productId: 'orbital', email: 'ada@example.com', consent: true, source: '/', urgency: 'now' })
})

test('counts cannot carry a name or an address', async () => {
  const said = [{ name: 'tried', place: 'ada@example.com' }, { name: 'stolen', place: 'x' }, { name: 'tried', place: 'approval', email: 'ada@example.com' }]
  assert.deepEqual(readBatch({ v: 1, page: '/', said, arms: { 'first-screen': 'b', 'x y': 'b', c: 'z' } }), { v: 1, page: '/', said: [{ name: 'tried', place: 'approval' }], arms: { 'first-screen': 'b' } })
  const kept = []
  const options = { origins: ['https://kit.example'], write: async (b) => void kept.push(b) }
  assert.equal((await collect(post({ v: 1, page: '/', said }), options)).status, 204)
  assert.equal((await collect(post({ v: 1, page: '/?email=ada@example.com', said }), options)).status, 400)
  assert.equal(kept.length, 1)
  assert.equal(readBatch({ v: 1, page: '/caf%C3%A9/~ada/', said }).page, '/caf%C3%A9/~ada/', 'letters a browser writes in its own way')
  for (const page of ['/ada%40example.com', 'ada', '/a b', '/?x']) assert.equal(readBatch({ v: 1, page, said }), null, page)
})
