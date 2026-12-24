import type { Party, RunEvent, Source } from '../kit/ax/contracts'
import type { Script } from '../kit/ax/scripted'
import { PARTIES, QUESTION } from './lease'

/** The other questions in the sample workspace. Each one is a plain list of events, so it replays to a real screen. */
type Past = { id: string; title: string; when: string; limit: number; parties: Party[]; progress?: number; events: RunEvent[] }

const src = (s: Source): RunEvent => ({ type: 'source', source: s })
const read = '7 December 2026'

export const LIVE = { id: 'lease', title: QUESTION, when: 'Just now' }

const LISBON_QUESTION = 'Can we hire in Lisbon without opening a company there?'
export const LIMITED = { id: 'lisbon', title: LISBON_QUESTION, when: '40 minutes ago' }

/** Stopped by its limit. Raise it and the work goes on from where it stood. */
export const LISBON: Script = {
  question: LISBON_QUESTION,
  parties: PARTIES,
  limit: 2,
  currency: 'EUR',
  beats: [
    { after: 600, events: [
      { type: 'step', step: { id: 'a', by: 'reader', title: 'Read the guidance for foreign employers', asked: 'Hiring from another EU country', result: '2 pages kept', state: 'done' } },
      { type: 'spend', by: 'reader', amount: 1.02 },
      { type: 'party', id: 'reader', now: 'Finished' },
      src({ id: 's1', title: 'Guidance for foreign employers', kind: 'web', where: 'Section 2', excerpt: 'An employer without an office in the country may register and pay contributions directly.', readAt: read }),
      { type: 'claim', claim: { id: 'c1', text: 'You can register as an employer without a local office', support: 'stated', sources: ['s1'] } },
    ] },
    { after: 900, events: [
      { type: 'spend', by: 'analyst', amount: 0.61 },
      { type: 'party', id: 'analyst', now: 'Waiting for your limit' },
      { type: 'step', step: { id: 'b', by: 'analyst', title: 'Comparing it with using a local employer', asked: 'What each way costs, and who carries the risk', state: 'waiting' } },
      { type: 'claim', claim: { id: 'c2', text: 'What a local employer would charge each month', support: 'missing', sources: [], working: 'Three providers were found. None of them publishes a price.' } },
      { type: 'answer', text: 'Yes, by registering directly. The comparison with a local employer is not finished.' },
    ] },
    { after: 1600, events: [
      { type: 'spend', by: 'analyst', amount: 0.42 },
      { type: 'party', id: 'analyst', now: 'Finished' },
      { type: 'step', step: { id: 'b', by: 'analyst', title: 'Compared it with using a local employer', asked: 'What each way costs, and who carries the risk', result: 'One question left, for the three providers', state: 'done' } },
      { type: 'answer', text: 'Yes, by registering directly. For one person that is the simpler way. Ask the three local employers for a price before you hire a second.' },
      { type: 'party', id: 'second', now: 'Reading the guidance again' },
      { type: 'step', step: { id: 'c', by: 'second', title: 'Checking the answer against the guidance', asked: 'Find anything the pages do not support', state: 'running' } },
      { type: 'check', check: { by: 'Second reader', of: 'answer', state: 'running', notes: [] } },
      { type: 'state', state: 'checking' },
    ] },
    { after: 2200, events: [
      { type: 'spend', by: 'second', amount: 0.48 },
      { type: 'party', id: 'second', now: 'Finished' },
      { type: 'step', step: { id: 'c', by: 'second', title: 'Checked the answer against the guidance', asked: 'Find anything the pages do not support', result: 'It holds. The missing prices are named as missing', state: 'done' } },
      { type: 'check', check: { by: 'Second reader', of: 'answer', state: 'passed', notes: ['Section 2 was read again and says the same.', 'The missing prices are named as missing.'] } },
      { type: 'state', state: 'done' },
    ] },
  ],
}

export const PAST: Past[] = [
  {
    id: 'accountants', title: 'Which of these three accountants should do our 2026 books?', when: '12 minutes ago', limit: 6, parties: PARTIES, progress: 0.35,
    events: [
      { type: 'begin', question: 'Which of these three accountants should do our 2026 books?' },
      { type: 'party', id: 'reader', now: 'Reading 14 of 40 pages' },
      { type: 'step', step: { id: 'a', by: 'reader', title: 'Reading 14 of 40 pages', asked: 'Three proposals and their terms', state: 'running' } },
      { type: 'spend', by: 'reader', amount: 0.36 },
    ],
  },
  {
    id: 'water', title: 'Is the insurer right to refuse the water damage claim?', when: 'Yesterday', limit: 6, parties: PARTIES,
    events: [
      { type: 'begin', question: 'Is the insurer right to refuse the water damage claim?' },
      { type: 'step', step: { id: 'a', by: 'reader', title: 'Read the policy, the refusal and the plumber’s report', asked: 'Three files from the insurance folder', result: '48 pages, 3 passages kept', state: 'done' } },
      { type: 'step', step: { id: 'b', by: 'analyst', title: 'Compared the refusal with the policy', asked: 'Does the quoted article apply', result: 'It is about roofs, not pipes', state: 'done' } },
      { type: 'step', step: { id: 'c', by: 'second', title: 'Checked the answer against the policy', asked: 'Find anything the files do not support', result: 'Both articles read again. The answer holds', state: 'done' } },
      { type: 'spend', by: 'reader', amount: 0.84 }, { type: 'spend', by: 'analyst', amount: 0.42 }, { type: 'spend', by: 'second', amount: 0.55 },
      src({ id: 's1', title: 'Building policy', kind: 'document', where: 'Article 4.2', excerpt: 'Damage caused by the sudden bursting of a water pipe is covered, including the cost of finding the leak.', readAt: read }),
      src({ id: 's2', title: 'Building policy', kind: 'document', where: 'Article 7.1', excerpt: 'Damage caused by rain entering through the roof is covered only if the roof was in good repair.', readAt: read }),
      src({ id: 's3', title: 'Plumber’s report', kind: 'document', where: 'Page 1', excerpt: 'Supply pipe behind the kitchen wall burst at a joint. Pressure lost within minutes.', readAt: read }),
      { type: 'claim', claim: { id: 'c1', text: 'A burst pipe is covered, and so is finding the leak', support: 'stated', sources: ['s1'] } },
      { type: 'claim', claim: { id: 'c2', text: 'The refusal quotes the article about roofs', support: 'derived', sources: ['s2', 's3'], working: 'The letter cites article 7.1. The plumber found a burst supply pipe, which is article 4.2.' } },
      { type: 'answer', text: 'No. The policy covers burst pipes under article 4.2, and the plumber found one. The refusal quotes article 7.1, which is about rain coming through the roof.' },
      { type: 'check', check: { by: 'Second reader', of: 'answer', state: 'passed', notes: ['Both articles were read again from the original policy.', 'The plumber’s report names a burst pipe on page 1.'] } },
      { type: 'state', state: 'done' },
    ],
  },
  {
    id: 'supplier', title: 'What changed in the supplier contract we were sent on Friday?', when: '3 days ago', limit: 6, parties: PARTIES,
    events: [
      { type: 'begin', question: 'What changed in the supplier contract we were sent on Friday?' },
      { type: 'step', step: { id: 'a', by: 'reader', title: 'Compared the new contract with the signed one', asked: 'Two versions of the same contract', result: '3 changes of substance, 11 of wording', state: 'done' } },
      { type: 'spend', by: 'reader', amount: 0.47 },
      src({ id: 's1', title: 'Supplier contract, new version', kind: 'document', where: 'Clauses 3, 5 and 12', excerpt: 'Payment within 14 days. Prices are reviewed every six months. Either party may leave against payment of €8,000.', readAt: read }),
      src({ id: 's2', title: 'Supplier contract, signed version', kind: 'document', where: 'Clauses 3, 5 and 12', excerpt: 'Payment within 30 days. Prices are reviewed once a year. Either party may leave against payment of €4,000.', readAt: read }),
      { type: 'claim', claim: { id: 'c1', text: 'You would have 14 days to pay, down from 30', support: 'derived', sources: ['s1', 's2'], working: 'Clause 3 in both versions.' } },
      { type: 'claim', claim: { id: 'c2', text: 'Leaving would cost €8,000, up from €4,000', support: 'derived', sources: ['s1', 's2'], working: 'Clause 12 in both versions.' } },
      { type: 'answer', text: 'Three things got worse for you: 14 days to pay instead of 30, a price review twice a year instead of once, and twice the fee for leaving.' },
      { type: 'state', state: 'done' },
    ],
  },
]

export const FILES = [
  { id: 'lease', name: 'Lease agreement', note: '22 pages' },
  { id: 'invoices', name: 'Rent invoices, 2024 to 2026', note: '36 rows' },
  { id: 'offer', name: 'Renewal offer from Maasbrug Vastgoed', note: '3 pages' },
  { id: 'quote', name: 'Contractor’s quote for leaving', note: '1 page' },
]
