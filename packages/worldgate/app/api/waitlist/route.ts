import { type ProductConfig, handleJoin, handleState } from '@/app/waitlist/handler'
import registry from '@/data/products.graph.json'

const products = registry.products as unknown as ProductConfig[]
const closed = () => Response.json({ error: 'The list is not open yet, and nothing was saved. Please come back soon.' }, { status: 503 })

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const product = products.find((p) => p.id === body?.productId)
  if (!body || !product) return Response.json({ error: 'Unknown product' }, { status: 404 })
  try {
    const { status, body: out } = await handleJoin(product, body, req)
    return Response.json(out, { status })
  } catch {
    return closed()
  }
}

export async function GET(req: Request) {
  const product = products.find((p) => p.id === new URL(req.url).searchParams.get('productId'))
  if (!product) return Response.json({ error: 'Unknown product' }, { status: 404 })
  try {
    const { status, body } = await handleState(product)
    return Response.json(body, { status })
  } catch {
    return closed()
  }
}
