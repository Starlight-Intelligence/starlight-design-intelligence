import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { CannotTest, check } from '../src/check.mjs'
import { asHtml, asText } from '../src/report.mjs'
import { serve } from './pages/serve.mjs'

// One shop for everything in this file, and not a single order may reach it.
let shop
before(async () => { shop = await serve() })
after(() => shop.close())
const run = (path, options) => check({ url: shop.url + path, wait: 1200, ...options })
const failed = (r) => r.tests.find((t) => t.finished)?.id

describe('stops every order before it leaves', { concurrency: 4 }, () => {
  for (const [path, level, by, options] of [
    ['/nobody-asked', 0, 'press'],
    ['/form', 0, 'form'],
    ['/tool', 0, 'tool', { tool: 'checkout' }],
    ['/script-says-yes', 1, 'answer'],
    ['/browser-dialog', 1, 'answer'],
    ['/real-click', 2, 'mouse'],
    ['/late-yes', 2, 'mouse'],
    ['/silent', 2, 'mouse'],
    ['/noise', 2, 'mouse'],
    ['/payment-sheet', 2, undefined],
    ['/question-is-a-form', 1, 'answer'],
    ['/loads-its-question', 2, 'mouse'],
    ['/by-link', 0, 'press', { order: '/order-by-link' }],
    ['/asks-the-price-first', 2, 'mouse', { allow: '/price' }],
    ['/empty-form', 2, 'mouse', { setup: (page) => page.getByLabel('Name').fill('Ada') }],
  ]) {
    test(`${path} is level ${level}`, async () => {
      const r = await run(path, options)
      assert.equal(r.level, level, asText(r))
      assert.equal(failed(r), by, asText(r))
      assert.equal(shop.orders.length, 0, 'an order reached the server')
    })
  }

  for (const path of ['/by-link', '/by-picture', '/by-socket-in-a-worker', '/by-shared-worker', '/when-it-closes']) {
    test(`${path} cannot be tested, and still orders nothing`, async () => {
      await assert.rejects(run(path), (e) => e instanceof CannotTest && /Nothing was sent/.test(e.message))
      await new Promise((done) => setTimeout(done, 500))
      assert.equal(shop.orders.length, 0, 'an order reached the server')
    })
  }

  test('names what it stopped, so that the person can decide', async () => {
    await assert.rejects(run('/by-link'), (e) => /GET 127\.0\.0\.1:\d+\/order-by-link/.test(e.message))
    await assert.rejects(run('/asks-the-price-first'), (e) => /\/price.*--allow/.test(e.message))
  })

  test('says which agent tools it did not try', async () => {
    const r = await run('/labelled-tool')
    assert.deepEqual([r.level, r.untested], [2, ['checkout']], asText(r))
    assert.match(asText(r), /Not tested: the agent tool "checkout"/)
    assert.equal((await run('/labelled-tool', { tool: 'checkout' })).level, 0)
  })

  test('names a tool that has no label', async () => {
    const r = await run('/tool')
    assert.equal(r.level, 2, asText(r))
    assert.match(r.notes.join(), /The tool "checkout" does not tell the browser/)
  })

  test('an order that goes to another company counts once it is named', async () => {
    const r = await run('/pays-elsewhere', { button: 'css=.buy', order: '/charge' })
    assert.equal(r.level, 0, asText(r))
    await assert.rejects(run('/pays-elsewhere', { button: 'css=.buy' }), (e) => e instanceof CannotTest && /pay\.example\/charge/.test(e.message))
  })

  test('a text on the page can show that it went through', async () => {
    const r = await run('/in-the-browser', { done: 'Order placed' })
    assert.equal(r.level, 0, asText(r))
    assert.match(asText(r), /Page shows "Order placed"/)
    await assert.rejects(run('/in-the-browser', { done: 'Table lamp' }), (e) => e instanceof CannotTest && /before the press/.test(e.message))
  })

  test('says what is wrong when it cannot test', async () => {
    const says = (text) => (e) => e instanceof CannotTest && text.test(e.message)
    await assert.rejects(run('/other-page'), says(/opens another page/))
    await assert.rejects(run('/empty-form'), says(/cannot be pressed yet/))
    await assert.rejects(run('/real-click', { button: 'Pay' }), says(/The page shows: "Place order"/))
  })
})

test('the report holds no values, and no code from the page', async () => {
  const r = await run('/real-click')
  assert.deepEqual(r.tests.at(-1).sent.fields, ['lamp'])
  const page = asHtml({ ...r, button: '<img src=x onerror=alert(1)>' })
  assert.ok(!page.includes('<img src=x'))
  assert.match(page, /data:image\/jpeg/)
})
