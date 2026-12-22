import type { Party, Source, Version } from '../kit/ax/contracts'
import type { Script } from '../kit/ax/scripted'

/** A made-up case with real arithmetic. tests/lease.test.mjs works every figure out again from the first rent. */
export const QUESTION = 'Should we renew the lease on the Rotterdam studio, or leave in March?'

export const PARTIES: Party[] = [
  { id: 'reader', name: 'Reader', does: 'Opens every document and notes where things are said', kind: 'agent', estimate: 1.1 },
  { id: 'analyst', name: 'Analyst', does: 'Does the sums and shows the working', kind: 'agent', estimate: 0.9 },
  { id: 'writer', name: 'Writer', does: 'Drafts the letter in your voice', kind: 'agent', estimate: 0.6 },
  { id: 'second', name: 'Second reader', does: 'Checks the result without having seen it being made', kind: 'agent', estimate: 0.8 },
]

export const SOURCES: Source[] = [
  { id: 'cap', title: 'Lease agreement', kind: 'document', where: 'Clause 6.3', excerpt: 'The rent is adjusted each January by the consumer price index, up to a maximum of 3.0 percent.', readAt: '9 December 2026' },
  { id: 'notice', title: 'Lease agreement', kind: 'document', where: 'Clause 14.2', excerpt: 'Either party may end the lease on 31 March 2027. Notice must arrive by registered post no later than 31 January 2027.', readAt: '9 December 2026' },
  { id: 'invoices', title: 'Rent invoices, 2024 to 2026', kind: 'data', where: 'Rows 1, 13 and 25', excerpt: 'January 2024: €5,700.00. January 2025: €5,933.70. January 2026: €6,176.98.', readAt: '9 December 2026' },
  { id: 'offer', title: 'Renewal offer from Maasbrug Vastgoed', kind: 'document', where: 'Page 2', excerpt: 'We propose a renewal of five years from 1 April 2027 at €6,430.24 a month.', readAt: '9 December 2026' },
  { id: 'quote', title: 'Contractor’s quote for leaving', kind: 'document', where: 'Page 1', excerpt: 'Returning the unit to its original state: €18,000 to €24,000, excluding tax.', readAt: '9 December 2026' },
]
const source = (id: string) => ({ type: 'source' as const, source: SOURCES.find((s) => s.id === id)! })

const letter = (years: string) => `Dear Maasbrug Vastgoed,

Thank you for your offer to renew the lease on the Rotterdam studio.

Clause 6.3 limits the yearly increase to 3.0 percent. The rent went up by 4.1 percent in January 2025 and again in January 2026. Over those two years we paid €2,310.60 more than the lease allows.

We would like to stay for another ${years}, on two conditions: rent of €6,228.54 a month from 1 April 2027, and a credit of €2,310.60 against the first months.

Please confirm by 15 January, so that we can decide before the notice date of 31 January.

Kind regards,
Mara Elzinga`

const words = (text: string) => text.split(/\s+/).length

export const DRAFTS: Version[] = [
  { id: 'v1', label: 'First draft', by: 'Writer', at: '10:42', body: letter('three years') },
  { id: 'v2', label: 'After the check', by: 'Second reader', at: '10:44', body: letter('five years, as you propose') },
]

const LETTER = 'Letter to Maasbrug Vastgoed'
const TODAY = '9 December 2026'

export const LEASE: Script = {
  question: QUESTION,
  parties: PARTIES,
  limit: 6,
  currency: 'EUR',
  memory: [
    { type: 'remember', memory: { id: 'yes', text: 'Anything posted, signed or paid needs your yes', from: 'You said so', learned: '3 November 2026', keeps: 'this workspace', used: 31 } },
    { type: 'remember', memory: { id: 'english', text: 'Letters go out in English', from: 'You said so', learned: '3 November 2026', keeps: 'this workspace', used: 12 } },
  ],
  beats: [
    { after: 500, events: [
      { type: 'party', id: 'reader', now: 'Reading the lease' },
      { type: 'step', step: { id: 'read', by: 'reader', title: 'Reading the lease and the invoices', asked: 'Four files from the studio folder', state: 'running' } },
    ] },
    { after: 1700, events: [source('cap'), { type: 'spend', by: 'reader', amount: 0.38 }, { type: 'claim', claim: { id: 'cap', text: 'The rent may go up by 3.0% a year at most', support: 'stated', sources: ['cap'] } }] },
    { after: 1200, events: [source('notice'), source('invoices'), { type: 'spend', by: 'reader', amount: 0.41 }, { type: 'claim', claim: { id: 'notice', text: 'Notice has to arrive by 31 January 2027', support: 'stated', sources: ['notice'] } }] },
    { after: 1300, events: [
      source('offer'), source('quote'), { type: 'spend', by: 'reader', amount: 0.22 },
      { type: 'party', id: 'reader', now: 'Finished' },
      { type: 'step', step: { id: 'read', by: 'reader', title: 'Read the lease and the invoices', asked: 'Four files from the studio folder', result: '61 pages, 36 invoices, 5 passages kept', state: 'done' } },
      { type: 'party', id: 'analyst', now: 'Comparing what was billed with what was allowed' },
      { type: 'step', step: { id: 'sums', by: 'analyst', title: 'Comparing every invoice with the cap', asked: 'What was billed, and what was allowed', state: 'running' } },
    ] },
    { after: 2100, events: [
      { type: 'spend', by: 'analyst', amount: 0.52 },
      { type: 'claim', claim: { id: 'over', text: 'You were billed €2,310.60 too much over 2025 and 2026', support: 'derived', sources: ['cap', 'invoices'], working: '2025: €5,933.70 billed, €5,871.00 allowed, €62.70 a month. 2026: €6,176.98 billed, €6,047.13 allowed, €129.85 a month.' } },
    ] },
    { after: 1500, events: [
      { type: 'spend', by: 'analyst', amount: 0.33 },
      { type: 'claim', claim: { id: 'fair', text: 'A fair renewal is €6,228.54 a month, €201.70 below the offer', support: 'derived', sources: ['cap', 'invoices', 'offer'], working: '€6,047.13 plus 3.0% is €6,228.54. The offer is €6,430.24.' } },
      { type: 'claim', claim: { id: 'leave', text: 'Leaving would cost €18,000 to €24,000', support: 'stated', sources: ['quote'] } },
      { type: 'claim', claim: { id: 'deposit', text: 'No proof that the 2024 deposit top-up was paid', support: 'missing', sources: [], working: 'Looked in the lease folder, the invoices and the bank export.' } },
      { type: 'party', id: 'analyst', now: 'Finished' },
      { type: 'step', step: { id: 'sums', by: 'analyst', title: 'Compared every invoice with the cap', asked: 'What was billed, and what was allowed', result: 'Two increases of 4.1% where 3.0% was allowed', state: 'done' } },
      { type: 'answer', text: 'Renew, but not at their number. The rent rose faster than your lease allows, so you can claim €2,310.60 back and ask for €6,228.54 a month.' },
      { type: 'party', id: 'writer', now: 'Writing to the landlord' },
      { type: 'step', step: { id: 'draft', by: 'writer', title: 'Drafting a letter to the landlord', asked: 'One page that asks for both', state: 'running' } },
    ] },
    { after: 2200, events: [
      { type: 'spend', by: 'writer', amount: 0.44 },
      { type: 'draft', title: LETTER, version: DRAFTS[0]! },
      { type: 'party', id: 'writer', now: 'Finished' },
      { type: 'step', step: { id: 'draft', by: 'writer', title: 'Drafted a letter to the landlord', asked: 'One page that asks for both', result: `First draft, ${words(DRAFTS[0]!.body)} words`, state: 'done' } },
      { type: 'party', id: 'second', now: 'Working the sums out again from the invoices' },
      { type: 'step', step: { id: 'check', by: 'second', title: 'Checking the letter against the files', asked: 'Find anything the files do not support', state: 'running' } },
      { type: 'check', check: { by: 'Second reader', of: 'v1', state: 'running', notes: [] } },
      { type: 'state', state: 'checking' },
    ] },
    {
      after: 2800,
      events: [
        { type: 'spend', by: 'second', amount: 0.71 },
        { type: 'draft', title: LETTER, version: DRAFTS[1]! },
        { type: 'check', check: { by: 'Second reader', of: 'v2', state: 'fixed', notes: ['The letter said three years. The offer is for five. Corrected.', 'The sums were worked out again from the invoices. They match.'] } },
        { type: 'party', id: 'second', now: 'Finished' },
        { type: 'step', step: { id: 'check', by: 'second', title: 'Checked the letter against the files', asked: 'Find anything the files do not support', result: 'One mistake found and corrected', state: 'done' } },
      ],
      ask: {
        id: 'post',
        by: 'writer',
        why: 'Notice has to arrive by 31 January. Posting now leaves time for an answer.',
        ifNot: 'Nothing is sent. The notice date is still 31 January.',
        undo: 'Once it is posted it cannot be called back.',
        yes: 'Send it',
        intent: (run) => {
          const version = run.draft!.versions.at(-1)!
          return {
            journey: 'letters',
            action: 'Send this letter by registered post',
            lines: [
              { label: 'To', value: 'Maasbrug Vastgoed, at the address in the lease' },
              { label: 'Letter', value: `${version.label}, ${words(version.body)} words` },
              { label: 'Delivery', value: 'Registered, signed for on arrival' },
            ],
            total: { amount: 12.4, currency: 'EUR' },
            data: { letter: version.id, body: version.body, to: 'Maasbrug Vastgoed' },
          }
        },
        doing: [{ type: 'step', step: { id: 'post', by: 'writer', title: 'Handing the letter to the post office', asked: 'Registered, signed for on arrival', state: 'running' } }],
        takes: 2400,
        recheck: [{ type: 'step', step: { id: 'post', by: 'writer', title: 'Asking the post office whether it has the letter', asked: 'Looked up by receipt, so it cannot be sent twice', state: 'running' } }],
        done: [
          { type: 'step', step: { id: 'post', by: 'writer', title: 'Handed the letter to the post office', asked: 'Registered, signed for on arrival', result: 'Accepted for delivery', state: 'done' } },
          { type: 'remember', memory: { id: 'cap', text: 'Maasbrug went over the cap twice. Check every January invoice against clause 6.3', from: 'Learned from this question', learned: TODAY, keeps: 'this workspace', used: 0 } },
          { type: 'state', state: 'done' },
        ],
        declined: [
          { type: 'step', step: { id: 'post', by: 'writer', title: 'Kept the letter as a draft', result: 'Nothing was sent', state: 'done' } },
          { type: 'state', state: 'done' },
        ],
      },
    },
  ],
  edited: (run, body) => {
    const versions = run.draft?.versions ?? []
    if (versions.at(-1)?.body === body) return []
    const n = versions.filter((v) => v.by === 'You').length + 1
    return [{ type: 'draft', title: LETTER, version: { id: `you-${n}`, label: n === 1 ? 'Your edit' : `Your edit ${n}`, by: 'You', at: 'Just now', body } }]
  },
}
