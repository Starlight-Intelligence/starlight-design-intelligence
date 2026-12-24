import type { Finding, Page } from '../kit/site/Passage'

/** The founder of the sample company. A made-up person with a real point of view, and no portrait. */
export const FOUNDER = 'Mara Elzinga'
export const PLACES = [
  { href: '#letter', label: 'The letter' },
  { href: '#now', label: 'Now' },
  { href: '#writing', label: 'Writing' },
]
export const HELLO = { href: '#hello', label: 'Write to me' }

export const LETTER: Page = {
  title: 'To anyone who signs things for a living',
  note: '9 December 2026',
  clauses: [
    { id: 'signed', text: 'For eleven years I signed what people put in front of me. Leases, loans, two acquisitions, a great many software contracts. I read the first page and the last page, as everyone does, and trusted that somebody had read the middle.' },
    { id: 'middle', text: 'Once, nobody had. It cost us a warehouse in Rotterdam and most of a year.' },
    { id: 'rule', text: 'So I started Caldane on one rule. Before a person signs, something has read every page and can show where each sentence came from. We use agents for that, because they are as careful on page forty as they are on page one.' },
    { id: 'never', text: 'I do not want them to decide. An agent should never choose whom to trust, what a promise is worth, or when to walk away. Those parts are ours, and they are most of what makes the work worth doing.' },
    { id: 'stop', text: 'That is why our software stops. It stops before it sends, before it pays and before it signs, and it shows you the exact text. People ask us to take that step out. We say no.' },
    { id: 'three', text: 'This winter I am looking for three people: someone who has run a family office, someone who writes plain contracts, and someone who can make an interface feel calm. If that is you, write to me.' },
  ],
  foot: 'Mara Elzinga, Rotterdam',
}

export const QUESTIONS: Finding[] = [
  { id: 'why', text: 'Why did you start Caldane?', how: 'Nobody had read the middle of a contract.', at: ['middle', 'rule'] },
  { id: 'never', text: 'What should an agent never decide?', how: 'Whom to trust, what a promise is worth, when to leave.', at: ['never'] },
  { id: 'who', text: 'Who are you looking for?', how: 'Three people, this winter.', at: ['three'] },
]

export const NOW = [
  { what: 'Building', text: 'The second reader. It should be able to say “I would not sign this” and be right for a reason you can check.' },
  { what: 'Reading', text: 'Old partnership agreements from the Amsterdam city archive. They are shorter than ours, and clearer.' },
  { what: 'Saying no to', text: 'Conferences until March, and any meeting where the document arrives during the meeting.' },
]

export const ESSAYS = [
  { title: 'What an agent should never decide', about: 'Three decisions that stay with people, and how to build software that knows it.', length: '9 minutes' },
  { title: 'The second reader', about: 'Why the one who made it is the wrong one to check it, in software as in bookkeeping.', length: '6 minutes' },
  { title: 'Small print, large rooms', about: 'What eleven years of signing taught me about page nineteen.', length: '12 minutes' },
  { title: 'Software that says no', about: 'The step every customer asks us to remove, and what happened when we once did.', length: '7 minutes' },
]
