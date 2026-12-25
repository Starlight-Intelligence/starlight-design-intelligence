import { STEPS, type Batch, type Said } from './count'
import { readJoin, type Answers, type Join } from './list'

/**
 * The server half of the list and the funnel. Two functions from a web Request to a Response, so
 * they run in a Next.js route, a Worker or plain Node. You bring the storage.
 *
 * Put your host's rate limit in front of both. Nothing here can tell a flood from a good day.
 */
export type Entry = Omit<Join, 'key'> & {
  position: number
  joinedAt: string
  /** Whoever joined first in this browser may add answers. Never send it anywhere else. */
  key: string
  /** Answers from somebody who knew the address and did not have the key. Kept apart, because it may be anybody. */
  others?: Answers[]
}
export type Store = {
  /**
   * Finds the entry of this address, lets `change` make the new one, and stores it, all in one
   * transaction that locks the address. `place` is the next free number on the list. Without the
   * lock, two requests at the same moment lose each other's answers.
   */
  update(productId: string, email: string, change: (before: Entry | null, place: number) => Entry): Promise<{ created: boolean }>
}
type JoinOptions = {
  /** The lists that are open. Anything else is refused. */
  products: string[]
  /** The addresses of your own pages, such as https://example.com. A form on another site is refused. */
  origins: string[]
  store: Store
  /** After a new address is stored. Send the message that asks them to confirm. If it fails, the place is kept. */
  joined?: (entry: Entry) => Promise<void>
  /**
   * Keeps the server alive for `joined` after the answer has gone out: `after` in Next.js, `ctx.waitUntil`
   * in a Worker. The answer never waits for it, or the time it takes would tell who is on the list.
   */
  later?: (work: Promise<void>) => void
  now?: () => Date
}

const reply = (status: number, body: object) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
const own = (request: Request, origins: string[]) => { const from = request.headers.get('origin'); return !!from && origins.includes(from) }
const read = async (request: Request, most: number): Promise<unknown> => {
  const raw = await request.text()
  if (raw.length > most) return null
  try { return JSON.parse(raw) } catch { return null }
}

const answersOf = ({ role, priceBand, urgency, pain }: Answers): Answers => Object.fromEntries(Object.entries({ role, priceBand, urgency, pain }).filter(([, v]) => v !== undefined))

/** The first visit keeps its source, its date and its place. Its own later answers replace earlier ones, and nobody else's do. */
function merge(before: Entry | null, { key, ...sent }: Join, place: number, at: string, fresh: string): Entry {
  if (!before) return { ...sent, position: place, joinedAt: at, key: fresh }
  const more = answersOf(sent)
  if (!Object.keys(more).length) return before
  return key === before.key ? { ...before, ...more } : { ...before, others: [...(before.others ?? []), more].slice(-5) }
}

/** Stores an address once, and adds the answers that come later. Neither the answer nor its shape says whether somebody was already on the list. */
export async function join(request: Request, { products, origins, store, joined, later = () => {}, now = () => new Date() }: JoinOptions): Promise<Response> {
  if (request.method !== 'POST') return reply(405, { error: 'Send a POST' })
  if (!own(request, origins)) return reply(403, { error: 'This form belongs to another site' })
  const sent = readJoin(await read(request, 4_000))
  if (!sent) return reply(400, { error: 'Check your email address, and say that we may write to you' })
  if (!products.includes(sent.productId)) return reply(404, { error: 'There is no such list' })
  try {
    // Somebody whose address was known already gets a key too. It looks the same, and it opens nothing.
    const fresh = crypto.randomUUID()
    let entry: Entry | undefined
    const { created } = await store.update(sent.productId, sent.email, (before, place) => (entry = merge(before, sent, place, now().toISOString(), fresh)))
    if (created && joined) later(joined(entry!).catch(() => console.error('list: the message to a new address was not sent')))
    return reply(200, { ok: true, key: fresh })
  } catch {
    // No address in the log. A person is told it did not work, because it did not.
    console.error('list: an address could not be stored')
    return reply(503, { error: 'That did not work, and nothing was stored. Please try again.' })
  }
}

const word = (value: unknown, most: number) => typeof value === 'string' && value.length <= most && /^[\w\-./]*$/.test(value)
/** A path as browsers write it, with letters such as é as %C3%A9. No question mark, and no address in disguise. */
const path = (value: unknown): value is string => typeof value === 'string' && value.length <= 300 && /^\/[\w\-./~%]*$/.test(value) && !/%40/i.test(value)

/** Keeps the steps it knows and drops everything else, so nobody can put a name or an address into your counts. */
export function readBatch(body: unknown): Batch | null {
  if (!body || typeof body !== 'object') return null
  const b = body as Partial<Batch>
  if (b.v !== 1 || !path(b.page) || !Array.isArray(b.said)) return null
  const said = b.said.slice(0, 40).filter((s): s is Said => !!s && (STEPS as readonly unknown[]).includes(s.name) && word(s.place, 40)).map(({ name, place }) => ({ name, place }))
  if (!said.length) return null
  const arms = Object.fromEntries(Object.entries(b.arms ?? {}).slice(0, 10).filter(([k, v]) => /^[a-z0-9-]{1,40}$/.test(k) && (v === 'a' || v === 'b')))
  return { v: 1, page: b.page, said, arms }
}

/** Takes one batch of counts. `write` adds it to your totals. The visitor's address and browser are not passed on. */
export async function collect(request: Request, { origins, write }: { origins: string[]; write: (batch: Batch) => Promise<void> }): Promise<Response> {
  if (request.method !== 'POST') return reply(405, { error: 'Send a POST' })
  if (!own(request, origins)) return reply(403, { error: 'Not from here' })
  const batch = readBatch(await read(request, 8_000))
  if (!batch) return reply(400, { error: 'Nothing to count' })
  try { await write(batch) } catch { console.error('funnel: a batch was not stored'); return reply(503, { error: 'Not stored' }) }
  return new Response(null, { status: 204 })
}
