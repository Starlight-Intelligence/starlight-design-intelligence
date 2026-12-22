import { type ProductConfig, handleJoin, handleState } from '@/app/waitlist/handler'
import registry from '@/data/products.graph.json'

const products = registry.products as unknown as ProductConfig[]
const open = Boolean(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL)
const closed = () => Response.json({ error: open ? 'We could not confirm your place. Send it again: the same address is only counted once.' : 'The list is not open yet, and nothing was saved. Please come back soon.' }, { status: 503 })

/** Below the public threshold the size of the list stays private, so nothing that reveals it leaves here. */
function quiet<T extends object>(body: T) {
  const out: Record<string, unknown> = { ...body }
  if ('publicCount' in out && out.publicCount === null) for (const k of ['count', 'foundingSeatsLeft', 'foundingCohort']) delete out[k]
  return out
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const product = products.find((p) => p.id === body?.productId)
  if (!body || !product) return Response.json({ error: 'Unknown product' }, { status: 404 })
  try {
    const { status, body: out } = await handleJoin(product, body, req)
    return Response.json(quiet(out), { status })
  } catch {
    return closed()
  }
}

export async function GET(req: Request) {
  const product = products.find((p) => p.id === new URL(req.url).searchParams.get('productId'))
  if (!product) return Response.json({ error: 'Unknown product' }, { status: 404 })
  try {
    const { status, body } = await handleState(product)
    return Response.json(quiet(body), { status })
  } catch {
    return closed()
  }
}
