/**
 * What a person and a group of agents need to show each other. Nothing here knows which model,
 * framework or server is on the other side: an adapter turns its events into these.
 *
 * Intent, Money and Receipt keep the field names of packages/agent-ready, so the two kits compose.
 */
export type Money = { amount: number; currency: string; per?: 'month' }

export type Party = {
  id: string
  name: string
  does: string
  kind: 'agent' | 'person'
  now?: string
  /** What this agent is expected to cost, said before it starts. */
  estimate?: number
  /** What it has really used. Filled in by `spend` events, never by the estimate. */
  spent?: number
}

export type Source = {
  id: string
  title: string
  kind: 'document' | 'web' | 'data'
  /** Where in it: a clause, a page, a cell. */
  where: string
  excerpt: string
  readAt: string
  url?: string
}

export type Claim = {
  id: string
  text: string
  /**
   * stated: a source says it. derived: worked out from sources, and `working` shows how.
   * disputed: sources disagree. missing: looked for and not found.
   */
  support: 'stated' | 'derived' | 'disputed' | 'missing'
  sources: string[]
  working?: string
}

/** What was asked, whether it ran, and what came back are three different facts. */
export type Step = {
  id: string
  by: string
  title: string
  asked?: string
  result?: string
  /** unknown: it was sent, the connection dropped, and nobody has confirmed it. */
  state: 'waiting' | 'running' | 'done' | 'failed' | 'unknown'
}

export type Intent = {
  journey: string
  action: string
  lines: { label: string; value: string }[]
  total?: Money
  data: Record<string, string | number | boolean | null>
}

export type Request = {
  id: string
  by: string
  intent: Intent
  /** Fingerprint of the intent the person is reading. Approving anything else is refused. */
  print: string
  why: string
  ifNot: string
  /** Can it be taken back, and how. */
  undo: string
  /** The words on the button that agrees, naming what happens. */
  yes: string
  /** How much is at stake, and why. A high risk has to be ticked before the yes works. */
  risk?: { level: 'low' | 'high'; why: string }
  /** The yes counts until this moment (ISO). Later it has to ask again, and nothing happens by itself. */
  until?: string
  /** Likely reasons to say no. With these, "Not now" first asks what should change. */
  reasons?: string[]
  /** What the person wanted changed. The agent gets it together with the no. */
  because?: string
  /** This answer was sent earlier and nobody knows whether it arrived. Set it when a page opens again: the sheet then looks it up before it asks anything. */
  unanswered?: 'approved' | 'declined'
  state: 'open' | 'approved' | 'declined' | 'changed' | 'expired'
}

/** Proof of what ran. Being approved is not the same as having happened, so both times are kept. */
export type Receipt = { intent: Intent; by: 'person' | 'agent-with-approval'; approvedAt: string; completedAt: string; reference: string; fingerprint: string | null }

/** A yes ends when the version it covered is no longer the one that stands there. The receipt is kept. */
export type Ended = {
  /** When it changed (ISO). */
  at: string
  /** What changed, in one short sentence. */
  what: string
  /** Fingerprint of what stands there now. */
  now?: string
}

export type Memory = { id: string; text: string; from: string; keeps: 'this question' | 'this workspace'; learned: string; used: number }

/** stale is never set by hand: the reducer sets it when the work changes after the check. */
export type Check = { by: string; of: string; state: 'waiting' | 'running' | 'passed' | 'fixed' | 'failed' | 'stale'; notes: string[] }

export type Version = { id: string; label: string; by: string; at: string; body: string }

export type RunState = 'ready' | 'working' | 'needs-you' | 'checking' | 'paused' | 'done' | 'interrupted' | 'failed' | 'stopped'

/** Said whenever work stops: what is safe, what did not happen, and what nobody knows yet. */
export type Halt = { cause: 'person' | 'limit' | 'connection' | 'error'; reason: string; kept: string; notDone: string; unknown?: string }

export type Run = {
  id: string
  question: string
  state: RunState
  parties: Party[]
  steps: Step[]
  sources: Source[]
  claims: Claim[]
  requests: Request[]
  receipts: Receipt[]
  /** Which receipts no longer count, by their reference. */
  ended?: Record<string, Ended>
  memory: Memory[]
  check: Check | null
  draft: { title: string; versions: Version[] } | null
  answer: string | null
  spent: number
  limit: number
  currency: string
  halt: Halt | null
}

export type RunEvent =
  | { type: 'begin'; question: string }
  | { type: 'step'; step: Step }
  | { type: 'party'; id: string; now: string }
  | { type: 'source'; source: Source }
  | { type: 'claim'; claim: Claim }
  | { type: 'answer'; text: string }
  | { type: 'spend'; by: string; amount: number }
  | { type: 'limit'; amount: number }
  | { type: 'remember'; memory: Memory }
  | { type: 'forget'; id: string }
  | { type: 'draft'; title: string; version: Version }
  | { type: 'ask'; request: Request }
  | { type: 'decide'; id: string; decision: 'approved' | 'declined' | 'changed' | 'expired'; because?: string }
  | { type: 'receipt'; receipt: Receipt }
  /** The version changed after this yes. Without `ended` the version that was agreed to is back. */
  | { type: 'ended'; reference: string; ended?: Ended }
  | { type: 'check'; check: Check }
  | { type: 'state'; state: RunState; halt?: Halt }

export function emptyRun(id: string, parties: Party[], limit: number, currency = 'EUR'): Run {
  return { id, question: '', state: 'ready', parties, steps: [], sources: [], claims: [], requests: [], receipts: [], memory: [], check: null, draft: null, answer: null, spent: 0, limit, currency, halt: null }
}

const cents = (n: number) => Math.round(n * 100) / 100
const put = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item])

/** The only place a run changes. Pure, so a saved list of events replays to the same screen. */
export function reduce(run: Run, event: RunEvent): Run {
  switch (event.type) {
    case 'begin': return { ...emptyRun(run.id, run.parties.map(({ spent: _, now: __, ...p }) => p), run.limit, run.currency), memory: run.memory, question: event.question, state: 'working' }
    case 'step': return { ...run, steps: put(run.steps, event.step) }
    case 'party': return { ...run, parties: run.parties.map((p) => (p.id === event.id ? { ...p, now: event.now } : p)) }
    case 'source': return { ...run, sources: put(run.sources, event.source) }
    case 'claim': return { ...run, claims: put(run.claims, event.claim) }
    case 'answer': return { ...run, answer: event.text }
    case 'spend': return { ...run, spent: cents(run.spent + event.amount), parties: run.parties.map((p) => (p.id === event.by ? { ...p, spent: cents((p.spent ?? 0) + event.amount) } : p)) }
    case 'limit': return { ...run, limit: event.amount }
    case 'remember': return { ...run, memory: put(run.memory, event.memory) }
    case 'forget': return { ...run, memory: run.memory.filter((m) => m.id !== event.id) }
    case 'draft': {
      const versions = [...(run.draft?.versions ?? []).filter((v) => v.id !== event.version.id), event.version]
      const moved = run.check && (run.check.state === 'passed' || run.check.state === 'fixed') && run.check.of !== event.version.id
      return { ...run, draft: { title: event.title, versions }, check: moved ? { ...run.check!, state: 'stale' } : run.check }
    }
    case 'ask': return { ...run, state: 'needs-you', requests: put(run.requests, event.request) }
    case 'decide': return { ...run, requests: run.requests.map((r) => (r.id === event.id ? { ...r, state: event.decision, ...(event.because ? { because: event.because } : {}) } : r)) }
    case 'receipt': return { ...run, receipts: [...run.receipts, event.receipt] }
    case 'ended': {
      const { [event.reference]: _, ...others } = run.ended ?? {}
      return { ...run, ended: event.ended ? { ...others, [event.reference]: event.ended } : others }
    }
    case 'check': {
      const latest = run.draft?.versions.at(-1)?.id
      const late = (event.check.state === 'passed' || event.check.state === 'fixed') && !!latest && event.check.of !== latest
      return { ...run, check: late ? { ...event.check, state: 'stale' } : event.check }
    }
    case 'state': return { ...run, state: event.state, halt: event.halt ?? null }
  }
}

/**
 * How far the answer can be trusted right now. The agent saying it is finished is `own word`,
 * and only a check by someone else, on this exact version, is `checked`.
 */
export type Standing = 'none' | 'own word' | 'checking' | 'checked' | 'out of date' | 'did not pass'
export function standing(run: Run): Standing {
  switch (run.check?.state) {
    case 'passed': case 'fixed': return 'checked'
    case 'stale': return 'out of date'
    case 'failed': return 'did not pass'
    case 'running': case 'waiting': return 'checking'
    default: return run.answer || run.draft ? 'own word' : 'none'
  }
}

/**
 * Reject `decide` with this when your server is sure that nothing was done. The page then asks again,
 * and shows the message if there is one. Any other error means that nobody knows, and that is treated
 * as a lost answer.
 */
export class Refused extends Error { override name = 'Refused' }

/** What a runtime has to offer the interface. The scripted demo and the AI SDK adapter both do. */
export interface Runtime {
  get(): Run
  subscribe(listener: () => void): () => void
  begin(question: string): void
  /**
   * Return a promise and the sheet waits for it: it resolves once your server has the answer,
   * best with the decision it keeps for this request. Reject it
   * with `Refused` when nothing was done, and with any other error when no answer came in time. Send `requestId` along, so your server acts once for each request.
   */
  decide(requestId: string, print: string, decision: 'approved' | 'declined', because?: string): void | Promise<unknown>
  /**
   * What became of an answer that got lost, asked under the same request. It must only look, and never act.
   * 'nothing' means your server is sure that it never arrived and never will. Reject it when that is still not known.
   */
  lookUp?(requestId: string, print: string): Promise<'approved' | 'declined' | 'nothing'>
  /** Puts a question that ran out to the person again, with a fresh fingerprint and a new time. */
  askAgain?(requestId: string): void
  /** Holds the work where it is. */
  pause(): void
  /** Ends the work. Different from closing the page, which leaves it running. */
  stop(): void
  resume(): void
  setLimit(amount: number): void
  forget(memoryId: string): void
  edit(body: string): void
}

/** Same value, same text, whatever order the fields were written in. */
export function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') {
    const pairs = Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    return `{${pairs.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

export async function fingerprint(value: unknown): Promise<string | null> {
  if (!globalThis.crypto?.subtle) return null
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical(value)))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** The short name of a version. People compare the first eight signs, and a server compares all of them. */
export const version = (print: string) => print.slice(0, 8)

export function money({ amount, currency, per }: Money, locale = 'en-IE'): string {
  const text = new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount)
  return per ? `${text} a ${per}` : text
}

/** True once the time for a yes has passed, and also when the time cannot be read. The page and the server both have to ask. */
export const ranOut = (request: Pick<Request, 'until'>, now: Date = new Date()) => !!request.until && !(now.getTime() < Date.parse(request.until))
export const openRequest = (run: Run) => run.requests.findLast((r) => r.state === 'open')
export const latest = (run: Run) => run.draft?.versions.at(-1)

/** One plain sentence about where a run is. Used for the live region, the tab title and the orbit label. */
export function describe(run: Run): string {
  const done = run.steps.filter((s) => s.state === 'done').length
  switch (run.state) {
    case 'ready': return 'Ready for a question'
    case 'working': return run.steps.findLast((s) => s.state === 'running')?.title ?? `${done} steps done`
    case 'needs-you': return `Waiting for you: ${openRequest(run)?.intent.action ?? 'a decision'}`
    case 'checking': return 'A second reader is checking the answer'
    case 'paused': return 'Paused by you'
    case 'done': return standing(run) === 'checked' ? 'Finished, and checked by a second reader' : standing(run) === 'out of date' ? 'Finished, but changed since the check' : 'Finished. Nobody else has checked it yet'
    case 'interrupted': return run.halt?.unknown ? 'The connection dropped and one thing is unconfirmed' : 'The connection dropped. Nothing was lost'
    case 'failed': return run.halt?.reason ?? 'Stopped by an error'
    case 'stopped': return run.halt?.reason ?? 'Stopped by you'
  }
}
