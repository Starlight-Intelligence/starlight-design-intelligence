import { events, type Message, type Options } from '../../../kit/adapters/ai-sdk'
import { emptyRun, reduce } from '../../../kit/ax/contracts'
import { Steps } from '../../../kit/ax/Steps'

const options: Options = {
  parties: [{ id: 'writer', name: 'Writer', does: 'Reads and writes', kind: 'agent' }],
  limit: 5,
  tools: {
    readFile: { doing: ({ name }) => `Reading ${name}`, done: (_, { pages }) => `${pages} pages` },
    sendLetter: { doing: ({ to }) => `Sending a letter to ${to}` },
  },
}

// What useChat() holds after the line dropped: approved, then silence.
const messages: Message[] = [
  { id: '1', role: 'user', parts: [{ type: 'text', text: 'Write to the landlord' }] },
  { id: '2', role: 'assistant', parts: [
    { type: 'tool-readFile', toolCallId: 'a', state: 'output-available', input: { name: 'the lease' }, output: { pages: 22 } },
    { type: 'tool-sendLetter', toolCallId: 'b', state: 'approval-responded', input: { to: 'Maasbrug Vastgoed' }, approval: { id: 'ok', approved: true } },
  ] },
]

/** In your app, useAiSdkRun(useChat(), options) does this live and gives you the run and its runtime. */
export default function Demo() {
  const run = events({ messages, status: 'ready' }, options).reduce(reduce, emptyRun('chat', options.parties, options.limit))
  return <Steps run={run} />
}
