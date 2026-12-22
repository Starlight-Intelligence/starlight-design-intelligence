import { currency, MAX_SEATS, plans, product, times, venue } from '@/app/catalog'
import { canonical, type Money } from '@/kit/core/intent'

const seen = new Map<string, { request: string; reference: string }>()
const refuse = (error: string, status: number) => Response.json({ error }, { status })

/** What the server would charge, or null when the request makes no sense. A booking has no total. */
function check(journey: unknown, data: Record<string, unknown>): { total?: Money } | null {
  const whole = (v: unknown, max: number) => (Number.isInteger(v) && Number(v) >= 1 && Number(v) <= max ? Number(v) : null)
  if (journey === 'buy') {
    const quantity = whole(data.quantity, product.stock)
    if (!quantity || data.sku !== product.sku || !product.options.some((o) => o.value === data.option)) return null
    return { total: { amount: quantity * product.price + (data.giftWrap === true ? product.giftWrap : 0), currency } }
  }
  if (journey === 'account') {
    const seats = whole(data.seats, MAX_SEATS), plan = plans.find((p) => p.id === data.plan)
    return seats && plan ? { total: { amount: seats * plan.price, currency, per: 'month' } } : null
  }
  if (journey === 'book') {
    const place = venue(), guests = whole(data.guests, place.maxGuests), date = String(data.date)
    if (!guests || data.venue !== place.id || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < place.from || date > place.to) return null
    if (place.closed.includes(new Date(`${date}T12:00:00Z`).getUTCDay()) || !times(date, guests).includes(String(data.time))) return null
    return {}
  }
  return null
}

/**
 * A sample backend. It takes the intent and an idempotencyKey, works out the price itself, and
 * answers a repeated request with its first result. Memory only: use your database for `seen`.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const key = body?.idempotencyKey
  if (typeof key !== 'string' || !key || key.length > 100 || typeof body.data !== 'object' || !body.data) return refuse('The request is incomplete.', 400)
  const asked = canonical({ journey: body.journey, data: body.data, total: body.total })
  const before = seen.get(key)
  if (before) return before.request === asked ? Response.json({ reference: before.reference }) : refuse('This id belongs to another request.', 409)
  const expected = check(body.journey, body.data)
  if (!expected || canonical(expected.total) !== canonical(body.total)) return refuse('The price or details changed.', 409)
  const reference = `${body.journey.slice(0, 2).toUpperCase()}-${crypto.randomUUID().slice(0, 8)}`
  seen.set(key, { request: asked, reference })
  return Response.json({ reference })
}
