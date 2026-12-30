import assert from 'node:assert/strict'
import test from 'node:test'
import './ts.mjs'

// Loaded after the helper above, so these files also run on their own with a plain `node --test`.
const { canonical, emptyRun, openRequest, reduce } = await import('../kit/ax/contracts.ts')
const { events } = await import('../kit/adapters/ai-sdk.ts')

const options = {
  parties: [{ id: 'writer', name: 'Writer', does: 'Writes', kind: 'agent' }],
  limit: 5,
  tools: {
    readFile: { doing: ({ name }) => `Reading ${name}`, done: (_, { pages }) => `${pages} pages` },
    sendLetter: { by: 'writer', doing: ({ to }) => `Sending a letter to ${to}`, ask: ({ to }) => ({ intent: { journey: 'letters', action: 'Send this letter', lines: [{ label: 'To', value: to }], data: { to } }, why: 'It is due.', ifNot: 'Nothing is sent.', undo: 'It cannot be called back.', yes: 'Send it' }) },
  },
}
const user = { id: 'u', role: 'user', parts: [{ type: 'text', text: 'Write to the landlord' }] }
const letter = (state, approval) => ({ id: 'a', role: 'assistant', parts: [
  { type: 'tool-readFile', toolCallId: 't1', state: 'output-available', input: { name: 'the lease' }, output: { pages: 22 } },
  { type: 'tool-sendLetter', toolCallId: 't2', state, input: { to: 'Maasbrug' }, approval },
] })
const PRINT = { [canonical(options.tools.sendLetter.ask({ to: 'Maasbrug' }).intent)]: 'print' }
const show = (chat, prints = PRINT) => events(chat, options, prints).reduce(reduce, emptyRun('x', options.parties, 5))

test('a tool call becomes a step with what was asked and what came back', () => {
  const run = show({ messages: [user, letter('input-available')], status: 'streaming' })
  assert.equal(run.question, 'Write to the landlord')
  assert.deepEqual(run.steps.map((s) => [s.title, s.state, s.result]), [['Reading the lease', 'done', '22 pages'], ['Sending a letter to Maasbrug', 'running', undefined]])
  assert.equal(run.state, 'working')
})

test('an approval request waits for a person, and only once its fingerprint is known', () => {
  const chat = { messages: [user, letter('approval-requested', { id: 'ok' })], status: 'ready' }
  assert.equal(openRequest(show(chat, {})), undefined)
  assert.equal(show(chat, {}).state, 'working')
  const run = show(chat)
  assert.equal(run.state, 'needs-you')
  assert.equal(openRequest(run).print, 'print')
})

test('automatic approvals are not shown as a decision by a person', () => {
  const run = show({ messages: [user, letter('approval-requested', { id: 'ok', isAutomatic: true })], status: 'streaming' })
  assert.equal(run.requests.length, 0)
})

test('approved with no result after the stream has ended is unknown, not done', () => {
  const run = show({ messages: [user, letter('approval-responded', { id: 'ok', approved: true })], status: 'ready' })
  assert.equal(run.steps.at(-1).state, 'unknown')
  assert.equal(run.state, 'interrupted')
  assert.ok(run.halt.unknown)
})

test('a no is reported as not done', () => {
  const run = show({ messages: [user, letter('output-denied', { id: 'ok', approved: false })], status: 'ready' })
  assert.equal(run.steps.at(-1).result, 'Not done, because you said no')
  assert.equal(run.state, 'done')
})

test('a fingerprint belongs to the content: another address needs another yes', () => {
  const chat = { messages: [user, letter('approval-requested', { id: 'ok' })], status: 'ready' }
  chat.messages[1].parts[1].input = { to: 'Somebody else' }
  const run = show(chat)
  assert.equal(openRequest(run), undefined)
  assert.equal(run.state, 'working')
})

test('a chat that is ready is not finished while a call has no result', () => {
  const run = show({ messages: [user, letter('input-available')], status: 'ready' })
  assert.equal(run.steps.at(-1).state, 'unknown')
  assert.equal(run.state, 'interrupted')
  assert.ok(run.halt.unknown)
  assert.equal(show({ messages: [user, letter('input-streaming')], status: 'ready' }).state, 'interrupted')
})

test('a call that failed is never announced as finished, unless the same request worked later', () => {
  const failed = { ...letter('output-error'), id: 'b' }
  const run = show({ messages: [user, failed], status: 'ready' })
  assert.equal(run.state, 'failed')
  assert.match(run.halt.unknown, /Sending a letter to Maasbrug/)
  assert.equal(show({ messages: [user, failed, letter('output-available')], status: 'ready' }).state, 'done')
  const other = letter('output-available')
  other.parts[1].input = { to: 'Somebody else' }
  assert.equal(show({ messages: [user, failed, other], status: 'ready' }).state, 'failed')
})

test('a tool that waits for a yes without a description still waits for a person', () => {
  const plain = { ...options, tools: { ...options.tools, sendLetter: { doing: () => 'Sending a letter' } } }
  const run = events({ messages: [user, letter('approval-requested', { id: 'ok' })], status: 'ready' }, plain, PRINT).reduce(reduce, emptyRun('x', options.parties, 5))
  assert.equal(run.state, 'needs-you')
})

test('a receipt is shown when the server hands one over, and only then', () => {
  const chat = { messages: [user, letter('output-available', { id: 'ok', approved: true })], status: 'ready' }
  assert.equal(show(chat).receipts.length, 0)
  const proof = { reference: 'R1' }
  const kept = { ...options, tools: { ...options.tools, sendLetter: { ...options.tools.sendLetter, receipt: () => proof } } }
  assert.deepEqual(events(chat, kept, PRINT).reduce(reduce, emptyRun('x', options.parties, 5)).receipts, [proof])
})
