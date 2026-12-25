import { currency, product } from '@/app/catalog'
import { canonical, type Money } from '@/components/agent-ready/core/intent'

const seen = new Map<string, { request: string; reference: Promise<string> }>()
const refuse = (error: string, status: number) => Response.json({ error }, { status })

/** What the server would charge, or null when the request makes no sense. */
function check(journey: unknown, data: Record<string, unknown>): { total: Money } | null {
  const quantity = Number(data.quantity)
  if (journey !== 'buy' || typeof data.quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) return null
  // A value that nobody checked must not end up in the order.
  if (Object.keys(data).length !== 4) return null
  if (typeof data.giftWrap !== 'boolean' || data.sku !== product.sku || !product.options.some((o) => o.value === data.option)) return null
  return { total: { amount: quantity * product.price + (data.giftWrap ? product.giftWrap : 0), currency } }
}

/** Place the real order here, and return its reference. */
const place = async (journey: string) => `${journey.slice(0, 2).toUpperCase()}-${crypto.randomUUID().slice(0, 8)}`

/**
 * A sample backend. It takes the intent and an idempotencyKey, works out the price itself, and
 * answers a repeated request with its first result. Memory only: use your database for `seen`.
 */
export async function POST(request: Request) {
  // Another site cannot send JSON here without your permission. Plain text and forms it could.
  const body = request.headers.get('content-type')?.startsWith('application/json') ? await request.json().catch(() => null) : null
  const key = body?.idempotencyKey
  if (typeof key !== 'string' || !key || key.length > 100 || typeof body.data !== 'object' || !body.data) return refuse('The request is incomplete.', 400)
  const asked = canonical({ journey: body.journey, data: body.data, total: body.total })
  const before = seen.get(key)
  if (before) return before.request === asked ? Response.json({ reference: await before.reference }) : refuse('This id belongs to another request.', 409)
  const expected = check(body.journey, body.data)
  if (!expected || canonical(expected.total) !== canonical(body.total)) return refuse('The price or details changed.', 409)
  // The id is written down before the order is waited for, so the same request twice at once is one order.
  const reference = place(body.journey)
  seen.set(key, { request: asked, reference })
  return Response.json({ reference: await reference })
}
