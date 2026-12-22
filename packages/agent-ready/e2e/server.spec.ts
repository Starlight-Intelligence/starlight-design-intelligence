import { type APIRequestContext, expect, test } from '@playwright/test'
import { CASES } from './helpers'

/** The sample server, called directly. The body has the shape the README example sends. */
const order = (over: object = {}) => ({
  journey: 'buy', action: 'Place order', lines: [], idempotencyKey: crypto.randomUUID(),
  data: { sku: 'halden-table', quantity: 2, option: 'smoke', giftWrap: false }, total: { amount: 360, currency: 'EUR' }, ...over,
})
const post = async (request: APIRequestContext, data: unknown) => {
  const r = await request.post('/api/complete', { data: data as object })
  return { status: r.status(), body: await r.json() }
}

test('the README example body is accepted, and a repeat gets the same reference', async ({ request }) => {
  const body = order()
  const first = await post(request, body)
  expect(first.status).toBe(200)
  expect(await post(request, body)).toEqual(first)
})

test('a wrong price, currency or item is refused', async ({ request }) => {
  for (const over of [{ total: { amount: 1, currency: 'EUR' } }, { total: { amount: 360, currency: 'JPY' } }, { total: 360 }, { total: undefined }, { data: { sku: 'other', quantity: 2, option: 'smoke', giftWrap: false } }, { journey: 'gift' }])
    expect((await post(request, order(over))).status, JSON.stringify(over)).toBe(409)
})

test('an order without an id is refused, and an id cannot be reused for another order', async ({ request }) => {
  expect((await post(request, order({ idempotencyKey: undefined }))).status).toBe(400)
  expect((await post(request, 'nonsense')).status).toBe(400)
  const body = order()
  expect((await post(request, body)).status).toBe(200)
  expect((await post(request, { ...body, data: { ...body.data, quantity: 1 }, total: { amount: 180, currency: 'EUR' } })).status).toBe(409)
})

test('a booking needs a real, open day', async ({ request }) => {
  const [guests, date, time] = CASES[1]!.fill.map((s) => s.args![0])
  const book = (over: object = {}) => order({ journey: 'book', total: undefined, data: { venue: 'salt-terrace', guests, date, time, ...over } })
  expect((await post(request, book())).status).toBe(200)
  const monday = new Date()
  do monday.setUTCDate(monday.getUTCDate() + 1)
  while (monday.getUTCDay() !== 1)
  for (const wrong of ['whenever', '2020-01-01', '2999-01-01', monday.toISOString().slice(0, 10)])
    expect((await post(request, book({ date: wrong }))).status, wrong).toBe(409)
})
