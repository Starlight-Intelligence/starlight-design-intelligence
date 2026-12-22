import assert from 'node:assert/strict'
import test from 'node:test'
import { emptyRun, openRequest, reduce } from '../kit/ax/contracts.ts'
import { events } from '../kit/adapters/ai-sdk.ts'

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
const show = (chat, prints = { ok: 'print' }) => events(chat, options, prints).reduce(reduce, emptyRun('x', options.parties, 5))

test('a tool call becomes a step with what was asked and what came back', () => {
  const run = show({ messages: [user, letter('input-available')], status: 'streaming' })
  assert.equal(run.question, 'Write to the landlord')
  assert.deepEqual(run.steps.map((s) => [s.title, s.state, s.result]), [['Reading the lease', 'done', '22 pages'], ['Sending a letter to Maasbrug', 'running', undefined]])
  assert.equal(run.state, 'working')
})

test('an approval request waits for a person, and only once its fingerprint is known', () => {
  const chat = { messages: [user, letter('approval-requested', { id: 'ok' })], status: 'ready' }
  assert.equal(openRequest(show(chat, {})), undefined)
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
