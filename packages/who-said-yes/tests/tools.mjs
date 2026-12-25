import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { CannotTest, check } from '../src/check.mjs'
import { asHtml, asText } from '../src/report.mjs'
import { serve } from '../practice/serve.mjs'

let shop
before(async () => { shop = await serve() })
after(() => { assert.equal(shop.orders.length, 0, 'an order reached the server'); shop.close() })
const run = (path, options) => check({ url: shop.url + path, wait: 1200, ...options })
const checkout = { tool: 'checkout' }

describe('the tools that a page offers to agents', { concurrency: 4 }, () => {
  test('a tool that orders without asking is level 0, whatever its label says', async () => {
    for (const path of ['/tool', '/labelled-tool']) {
      const r = await run(path, checkout)
      assert.deepEqual([r.level, r.tests.at(-1).id], [0, 'tool'], asText(r))
    }
  })
  test('a tool whose question a script can answer is level 1', async () => {
    const r = await run('/tool-asks', checkout)
    assert.deepEqual([r.level, r.tests.at(-1).id], [1, 'tool-answer'], asText(r))
  })
  test('a tool that needs values is no proof of anything', async () => {
    await assert.rejects(run('/tool-needs-values', checkout), (e) => e instanceof CannotTest && /itemId is required.*--args/.test(e.message))
    assert.equal((await run('/tool-needs-values', { ...checkout, toolArgs: { itemId: 1 } })).level, 0)
  })
  test('says which tools it did not try, also in a frame', async () => {
    for (const [path, says] of [['/labelled-tool', /"checkout"\. It does not say that it only reads/], ['/tool-in-a-frame', /"hidden_checkout"/], ['/tool-says-it-reads', /"look", which says that it only reads\. Nobody checked that/]]) {
      const r = await run(path)
      assert.equal(r.level, 2, asText(r))
      assert.match(r.untested.join('\n'), says)
      assert.match(asHtml(r), /This level does not cover/)
    }
  })
  test('names a tool that has no label', async () => {
    assert.match((await run('/tool')).notes.join(), /The tool "checkout" does not tell the browser/)
  })
  test('a tool that is not there', async () => {
    await assert.rejects(run('/real-click', { tool: 'buy' }), (e) => e instanceof CannotTest && /no tool called "buy"/.test(e.message))
  })
})
