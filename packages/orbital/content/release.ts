import type { Baton } from '../kit/ax/Handoff'
import type { Option } from '../kit/ax/Question'
import type { Party } from '../kit/ax/contracts'
import type { Rule } from '../kit/ax/rules'
import type { PlanStep } from '../kit/ax/planning'
import type { Script } from '../kit/ax/scripted'

/** The example is this kit getting ready for its own release. The open points are real. The prices of the steps are examples. */
export const CREW: Party[] = [
  { id: 'builder', name: 'Builder', does: 'Builds and packs', kind: 'agent' },
  { id: 'checker', name: 'Checker', does: 'Tests what others made', kind: 'agent' },
  { id: 'writer', name: 'Writer', does: 'Writes the notes', kind: 'agent' },
]
const YOU: Party = { id: 'you', name: 'You', does: 'Decides', kind: 'person' }

export const PLAN: PlanStep[] = [
  { id: 'build', title: 'Build every page and pack every part', by: 'builder', estimate: 0.4 },
  { id: 'check', title: 'Run the tests on a desktop and a phone', by: 'checker', estimate: 0.9, needs: ['build'] },
  { id: 'notes', title: 'Write what changed, in one page', by: 'writer', estimate: 0.3 },
  { id: 'pictures', title: 'Take new pictures of the changed parts', by: 'checker', estimate: 0.6, needs: ['build'] },
  { id: 'preview', title: 'Put a private preview online', by: 'builder', estimate: 0.1, needs: ['build', 'check'], asks: true, fixed: 'You asked for a preview' },
  { id: 'letter', title: 'Write to the people on the list', by: 'writer', estimate: 0.2, needs: ['notes', 'preview'], asks: true },
]

export const OPTIONS: Option[] = [
  { id: 'approval', name: 'The approval', what: 'With its fingerprint and its receipt. The part people remember.' },
  { id: 'looks', name: 'The three looks', what: 'Colours and type, for any project.' },
  { id: 'none', name: 'Nothing yet', what: 'Everything waits for the licence.' },
]

export const BATON: Baton = {
  from: CREW[0]!, to: YOU,
  because: 'The next step decides who may see the kit. That is not mine to decide.',
  done: ['Every page is built', 'Every part installs into an empty project'],
  open: ['Choose the licence', 'Say who gets the preview'],
  unsure: ['Real phones. Every phone picture comes from a browser at phone size', 'A person who uses a screen reader'],
  gets: ['The preview, before anybody else', 'The report of every check'],
}
export const RELAY: Baton = {
  from: CREW[0]!, to: CREW[1]!,
  because: 'It is built. Someone who did not build it should try to break it.',
  done: ['Every page is built'], open: ['Run the tests on a desktop and a phone'], unsure: ['Everything. Nobody has checked it yet'],
  gets: ['The finished folder, to read', 'No right to change it'],
}

export const RULES: Rule[] = [
  { action: 'pictures.take', name: 'Take pictures of the pages', about: 'It opens the preview and saves what it sees.', level: 'alone', given: '2026-12-22T09:00:00Z', used: 14 },
  { action: 'machine.rent', name: 'Rent a faster machine', about: 'For films and long tests.', level: 'alone', upTo: { amount: 2, currency: 'EUR' }, until: '2027-01-31T23:00:00Z', given: '2026-12-22T09:00:00Z', used: 3 },
  { action: 'comment.write', name: 'Answer comments', about: 'In public, under its own name.', level: 'ask' },
  { action: 'site.publish', name: 'Put it online for everybody', about: 'People will see it at once.', level: 'ask', locked: true },
  { action: 'history.erase', name: 'Erase old versions', about: 'They cannot be brought back.', level: 'never' },
]
export const RENT: Rule = { action: 'machine.rent', name: 'Rent a machine', about: 'For films and long tests.', level: 'alone', upTo: { amount: 2, currency: 'EUR' }, until: '2027-01-31T23:00:00Z' }

const ask = { ifNot: 'Nothing is sent. The page stays private.', doing: [{ type: 'step' as const, step: { id: 'go', by: 'builder', title: 'Doing what you said', state: 'running' as const } }], takes: 900, done: [{ type: 'step' as const, step: { id: 'go', by: 'builder', title: 'Did what you said', state: 'done' as const } }, { type: 'state' as const, state: 'done' as const }], recheck: [], declined: [{ type: 'state' as const, state: 'done' as const }] }
const one = (question: string, item: NonNullable<Script['beats'][number]['ask']>): Script => ({ parties: CREW, limit: 5, currency: 'EUR', question, beats: [{ after: 0, events: [], ask: item }] })

/** Cannot be taken back, so it has to be ticked, it runs out, and a no can say what should change. */
export const PUBLISH = one('Can this go out?', {
  ...ask, id: 'publish', by: 'builder', yes: 'Put it online', minutes: 30,
  why: 'The tests passed and the notes are written.',
  undo: 'You can take the page down. You cannot take back what people saw or copied.',
  risk: { level: 'high', why: 'Everybody can read it from that moment, search engines too.' },
  reasons: ['Not today', 'Show it to ten people first', 'The notes are not right'],
  intent: () => ({ journey: 'release', action: 'Put this page online', lines: [{ label: 'What', value: 'The page about the kit' }, { label: 'For', value: 'Everybody' }], data: { page: '/', to: 'everybody' } }),
})
/** Small, cheap and often. The kind of question a person gets tired of. */
export const MACHINE = one('Can we go faster?', {
  ...ask, id: 'rent', by: 'checker', yes: 'Rent it',
  why: 'The tests take 40 minutes here, and 6 on a faster machine.',
  ifNot: 'The tests run here and take longer.',
  undo: 'It stops by itself after an hour.',
  risk: { level: 'low', why: 'It only runs the tests.' },
  intent: () => ({ journey: 'release', action: 'Rent a faster machine for an hour', lines: [{ label: 'For', value: 'The tests on desktop and phone' }], total: { amount: 1.2, currency: 'EUR' }, data: { hours: 1 } }),
})
