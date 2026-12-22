import type { Intent, Party, RunEvent } from '../kit/ax/contracts'

/** The private side of the sample company. Written for someone who is short of time and careful with words. */
export const OFFICE = 'Caldane Private'
export const ROOMS = [
  { href: '#week', label: 'A week' },
  { href: '#room', label: 'Discretion' },
  { href: '#hand', label: 'Your signature' },
]
export const LETTER_TO = { href: '#write', label: 'Write to us' }

export const WEEK = [
  { day: 'Monday', matter: 'A foundation asks for support', work: 'The desk reads five years of its accounts and leaves you the three questions worth asking.', end: 'You asked two of them' },
  { day: 'Tuesday', matter: 'The tenant of the farmhouse wants to leave early', work: 'It finds the clause, works out what leaving costs each side, and drafts a fair reply.', end: 'Sent after your yes' },
  { day: 'Wednesday', matter: 'Two quotes for the same roof, one 40 percent higher', work: 'Four lines explain the whole difference. They are shown side by side, with a note on which matter.', end: 'You chose the higher one' },
  { day: 'Thursday', matter: 'A newspaper calls', work: 'It collects what is already public, so you know what they know before anyone calls back.', end: 'Nobody called back' },
  { day: 'Friday', matter: 'Nothing waits for you', work: 'The week is filed. Every page that was opened, every note that was kept and every letter that went out is in the record.', end: 'Yours to read, or not' },
]

export const PROMISES = [
  { say: 'Your papers stay where they are', how: 'The desk reads them in your own vault and keeps no copy. The list of who opened what belongs to you.' },
  { say: 'Two people know your name', how: 'The person who runs your desk, and one who can stand in. Both are named in the agreement.' },
  { say: 'Nothing you say teaches a machine', how: 'It is written into the contract, and every model provider we use is listed there by name.' },
  { say: 'You can close the desk in a day', how: 'You receive the notes, the letters and the record. What we held is deleted, and you get the proof.' },
]

const PEOPLE: Party[] = [{ id: 'desk', name: 'Your desk', does: 'Prepares, never decides', kind: 'agent' }]
const ROOF: Intent = {
  journey: 'payments',
  action: 'Release the second payment for the roof',
  lines: [
    { label: 'To', value: 'Dakwerken Oosterhof' },
    { label: 'For', value: 'Slate and lead, second of three parts' },
    { label: 'Proof', value: 'Inspection of 4 December, 12 photographs' },
  ],
  total: { amount: 42500, currency: 'EUR' },
  data: { payee: 'Dakwerken Oosterhof', part: 2, of: 3 },
}
export const HAND: { parties: Party[]; events: RunEvent[] } = {
  parties: PEOPLE,
  events: [
    { type: 'begin', question: 'Is the second payment for the roof due?' },
    { type: 'answer', text: 'Yes. The inspector signed off the slate on 4 December, and the contract releases the second part on that day.' },
    { type: 'check', check: { by: 'Second reader', of: 'answer', state: 'passed', notes: ['The amount matches clause 4 of the contract.'] } },
    { type: 'ask', request: { id: 'roof', by: 'desk', intent: ROOF, print: 'b5bd7af1e921054dd0dd9a8468aa37cc9079cdcd76ef7a3abc72260a9db31bf9', why: 'The contract releases this part once the slate has been inspected. It was, on 4 December.', ifNot: 'Nothing is paid. The next reminder is on 11 December.', undo: 'A payment can be recalled until 17:00 on the same day.', yes: 'Release', state: 'open' } },
  ],
}
