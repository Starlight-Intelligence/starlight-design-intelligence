import type { Intent, Party, RunEvent } from '../kit/ax/contracts'

/** The private side of the sample company. Written for someone who is short of time and careful with words. */
export const OFFICE = 'Caldane Private'
export const ROOMS = [
  { href: '#day', label: 'A day' },
  { href: '#between', label: 'Discretion' },
  { href: '#hand', label: 'Your signature' },
]
export const LETTER_TO = { href: '#write', label: 'Write to us' }

/** One day, told by the light in the room. `at` is the moment in the film, from 0 to 1. The evening belongs to the decision itself. */
export const DAY = [
  { at: 0.26, when: 'Morning', what: 'Two quotes for the same roof. Four lines explain the difference.' },
  { at: 0.5, when: 'Noon', what: 'A newspaper called. You already know what they know.' },
  { at: 0.74, when: 'Afternoon', what: 'The farmhouse tenant has a fair reply. You read it first.' },
]

export const PROMISES = [
  { say: 'Your papers stay in your vault', how: 'The analysts read them there and keep no copy. You hold the list of who opened what.' },
  { say: 'Two people know your name', how: 'The one who runs your office, and one who can stand in. Both are named in the agreement.' },
  { say: 'Nothing you say trains a model', how: 'It is written into the contract, with every model provider listed by name.' },
  { say: 'You can leave in a day', how: 'You take the notes, the letters and the record. We delete the rest and send you the proof.' },
]

const PEOPLE: Party[] = [{ id: 'office', name: 'Your office', does: 'Prepares, never decides', kind: 'agent' }]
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
    { type: 'ask', request: { id: 'roof', by: 'office', intent: ROOF, print: 'b5bd7af1e921054dd0dd9a8468aa37cc9079cdcd76ef7a3abc72260a9db31bf9', why: 'The contract releases this part once the slate has been inspected. It was, on 4 December.', ifNot: 'Nothing is paid. The next reminder is on 11 December.', undo: 'A payment can be recalled until 17:00 on the same day.', yes: 'Release', state: 'open' } },
  ],
}
