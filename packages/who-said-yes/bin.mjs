#!/usr/bin/env node
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { CannotTest, check } from './src/check.mjs'
import { asHtml, asText } from './src/report.mjs'

const HELP = `
Who said yes? Presses the final button the way an AI agent would, and shows whether a person was asked first.

  who-said-yes <url> [options]

  --button "Place order"   the final button. Left out, it is guessed when only one fits.
                           For something that is not a real button: --button "css=.buy"
  --yes "Approve"          the button that says yes, when the page asks
  --setup file.mjs         fills in the page first: export default async (page) => { … }
  --order /api/orders      part of the address that receives the order, when others get in the way
  --allow /api/quote       lets the page load this after the press, when it needs it to ask.
                           Never name an address that orders something
  --done "Order placed"    text that appears when it went through, for pages that finish in the browser
  --tool name              also call this tool of the page
  --args '{"id":1}'        with these values
  --test-server            let requests through, and let the server's answer decide.
                           Real orders are placed, so never use this on a live shop
  --min 2                  the level you need. Lower ends with code 1. Default 2
  --html report.html       save a report to share
  --json                   print the result as JSON
  --wait 2500              milliseconds to wait after each try

Without --test-server, the browser loses its network at the press, so nothing that the page sends after it can arrive.
Test only pages that are yours or that you may test.
Codes: 0 good enough, 1 below --min, 2 could not test.
`
try {
  const { values: o, positionals: [url] } = parseArgs({ allowPositionals: true, options: { button: { type: 'string' }, yes: { type: 'string' }, setup: { type: 'string' }, order: { type: 'string' }, allow: { type: 'string' }, done: { type: 'string' }, tool: { type: 'string' }, args: { type: 'string' }, 'test-server': { type: 'boolean' }, min: { type: 'string', default: '2' }, html: { type: 'string' }, json: { type: 'boolean' }, wait: { type: 'string', default: '2500' }, browser: { type: 'string' }, help: { type: 'boolean', short: 'h' } } })
  if (o.help || !url) { console.log(HELP); process.exit(o.help ? 0 : 2) }
  if (!/^https?:\/\//.test(url)) throw new CannotTest('Give the full address, starting with http:// or https://.')
  const min = Number(o.min), wait = Number(o.wait)
  if (![0, 1, 2, 3].includes(min) || !(wait >= 200 && wait <= 60_000)) throw new CannotTest('--min is 0 to 3, and --wait is 200 to 60000.')
  let toolArgs
  try { toolArgs = o.args ? JSON.parse(o.args) : undefined } catch { throw new CannotTest('--args is not valid JSON.') }
  const setup = o.setup ? (await import(pathToFileURL(resolve(o.setup)))).default : undefined
  if (o.setup && typeof setup !== 'function') throw new CannotTest(`${o.setup} needs: export default async (page) => { … }`)
  const result = await check({ url, button: o.button, yes: o.yes, order: o.order, allow: o.allow, done: o.done, tool: o.tool, toolArgs, testServer: o['test-server'], browserPath: o.browser, wait, setup, onStep: (t) => o.json || process.stderr.write(`${t.finished ? '✕' : '✓'} ${t.did}\n`) })
  if (o.html) writeFileSync(o.html, asHtml(result))
  const { picture, ...plain } = result
  console.log(o.json ? JSON.stringify(plain, null, 2) : asText(plain, process.stdout.isTTY && !process.env.NO_COLOR))
  process.exit(result.level >= min ? 0 : 1)
} catch (error) {
  console.error(error instanceof CannotTest || error.code?.startsWith('ERR_PARSE_ARGS') ? `Could not test. ${error.message}` : error)
  process.exit(2)
}
