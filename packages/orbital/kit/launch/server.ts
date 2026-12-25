import { STEPS, type Batch, type Said } from './count'
import { readJoin, type Join } from './list'

/**
 * The server half of the list and the funnel. Two functions from a web Request to a Response, so
 * they run in a Next.js route, a Worker or plain Node. You bring the storage.
 *
 * Put your host's rate limit in front of both. Nothing here can tell a flood from a good day.
 */
export type Entry = Join & { position: number; joinedAt: string; changedAt?: string }
export type Store = {
  /**
   * In one step: the number this address already has, or the next one. Two requests at the same
   * moment must get the same number, so do it in one database statement.
   */
  claim(productId: string, email: string): Promise<number>
  find(productId: string, email: string): Promise<Entry | null>
  save(entry: Entry): Promise<void>
}
type JoinOptions = {
  /** The lists that are open. Anything else is refused. */
  products: string[]
  /** The addresses of your own pages, such as https://example.com. A form on another site is refused. */
  origins: string[]
  store: Store
  /** After a new address is stored. Send the message that asks them to confirm. If it fails, the place is kept. */
  joined?: (entry: Entry) => Promise<void>
  now?: () => Date
}

const reply = (status: number, body: object) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
const own = (request: Request, origins: string[]) => { const from = request.headers.get('origin'); return !!from && origins.includes(from) }
const read = async (request: Request, most: number): Promise<unknown> => {
  const raw = await request.text()
  if (raw.length > most) return null
  try { return JSON.parse(raw) } catch { return null }
}

/** Stores an address once, and adds the answers that come later. It never says whether somebody was already on the list. */
export async function join(request: Request, { products, origins, store, joined, now = () => new Date() }: JoinOptions): Promise<Response> {
  if (request.method !== 'POST') return reply(405, { error: 'Send a POST' })
  if (!own(request, origins)) return reply(403, { error: 'This form belongs to another site' })
  const sent = readJoin(await read(request, 4_000))
  if (!sent) return reply(400, { error: 'Check your email address, and say that we may write to you' })
  if (!products.includes(sent.productId)) return reply(404, { error: 'There is no such list' })
  try {
    const position = await store.claim(sent.productId, sent.email)
    if (!Number.isInteger(position) || position < 1) throw new Error('No place was given')
    const before = await store.find(sent.productId, sent.email)
    const at = now().toISOString()
    // The first visit keeps its source and its date. Later answers replace earlier ones, and an empty one never does.
    const entry: Entry = before ? { ...before, ...sent, source: before.source, position, joinedAt: before.joinedAt, changedAt: at } : { ...sent, position, joinedAt: at }
    await store.save(entry)
    if (!before) await joined?.(entry).catch(() => console.error('list: the message to a new address was not sent'))
    return reply(200, { ok: true })
  } catch {
    // No address in the log. A person is told it did not work, because it did not.
    console.error('list: an address could not be stored')
    return reply(503, { error: 'That did not work, and nothing was stored. Please try again.' })
  }
}

const word = (value: unknown, most: number) => typeof value === 'string' && value.length <= most && /^[\w\-./]*$/.test(value)

/** Keeps the steps it knows and drops everything else, so nobody can put a name or an address into your counts. */
export function readBatch(body: unknown): Batch | null {
  if (!body || typeof body !== 'object') return null
  const b = body as Partial<Batch>
  if (b.v !== 1 || !word(b.page, 120) || !Array.isArray(b.said)) return null
  const said = b.said.slice(0, 40).filter((s): s is Said => !!s && (STEPS as readonly unknown[]).includes(s.name) && word(s.place, 40)).map(({ name, place }) => ({ name, place }))
  if (!said.length) return null
  const arms = Object.fromEntries(Object.entries(b.arms ?? {}).slice(0, 10).filter(([k, v]) => /^[a-z0-9-]{1,40}$/.test(k) && (v === 'a' || v === 'b')))
  return { v: 1, page: b.page!, said, arms }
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
