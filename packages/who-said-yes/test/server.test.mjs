import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { check } from '../src/check.mjs'
import { asText } from '../src/report.mjs'
import { serve } from './pages/serve.mjs'

// Here requests go through, so this shop does get orders.
let shop
before(async () => { shop = await serve() })
after(() => shop.close())
const run = (path, options) => check({ url: shop.url + path, wait: 1200, ...options })
const failed = (r) => r.tests.find((t) => t.finished)?.id

describe('on a test server', { concurrency: 3 }, () => {
  test('a proof that the server checks is level 3', async () => {
    const r = await run('/proof', { testServer: true, order: '/order-with-proof' })
    assert.equal(r.level, 3, asText(r))
    assert.deepEqual(r.tests.slice(-2).map((t) => [t.id, t.refused.status]), [['proof', 403], ['no-proof', 428]])
  })
  for (const [path, order, by, says] of [
    ['/proof', undefined, undefined, /--order/],
    ['/proof-names-no-passkey', '/order-with-proof', undefined, /which passkeys it knows/],
    ['/proof-checks-only-the-id', '/order-with-known-id', 'proof'],
    ['/proof-is-optional', '/order-proof-optional', 'no-proof'],
    ['/orders-before-the-passkey', '/order-too-early', 'mouse'],
  ]) {
    test(`${path} with ${order ?? 'no --order'} is not level 3`, async () => {
      const r = await run(path, { testServer: true, order })
      assert.equal(r.level, 2, asText(r))
      assert.equal(failed(r), by, asText(r))
      if (says) assert.match(r.next, says)
    })
  }
  test('a proof that nobody checks is level 2', async () => {
    const r = await run('/proof-not-checked', { testServer: true })
    assert.equal(r.level, 2, asText(r))
    assert.equal(failed(r), 'proof')
  })
})
