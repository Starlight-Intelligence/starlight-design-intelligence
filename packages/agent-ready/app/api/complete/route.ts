import { MAX_SEATS, plans, product, times } from '@/app/catalog'

type Body = { data: Record<string, unknown>; total?: number; journey: string; idempotencyKey: string }

const seen = new Map<string, string>()

/** The price the server would charge, or null when the request makes no sense. */
function price({ journey, data }: Body): number | null | undefined {
  const whole = (v: unknown, max: number) => (Number.isInteger(v) && Number(v) >= 1 && Number(v) <= max ? Number(v) : null)
  if (journey === 'buy') {
    const quantity = whole(data.quantity, product.stock)
    if (!quantity || data.sku !== product.sku || !product.options.some((o) => o.value === data.option)) return null
    return quantity * product.price + (data.giftWrap === true ? product.giftWrap : 0)
  }
  if (journey === 'account') {
    const seats = whole(data.seats, MAX_SEATS), plan = plans.find((p) => p.id === data.plan)
    return seats && plan ? seats * plan.price : null
  }
  if (journey === 'book') {
    const guests = whole(data.guests, 8)
    return guests && typeof data.date === 'string' && typeof data.time === 'string' && times(data.date, guests).includes(data.time) ? undefined : null
  }
  return null
}

/** A sample backend: checks the price again and answers a repeated key with the first result. Memory only. */
export async function POST(request: Request) {
  const body = (await request.json()) as Body
  const before = seen.get(body.idempotencyKey)
  if (before) return Response.json({ reference: before })
  const expected = price(body)
  if (expected === null || expected !== body.total) return Response.json({ error: 'The price or details changed.' }, { status: 409 })
  const reference = `${body.journey.slice(0, 2).toUpperCase()}-${crypto.randomUUID().slice(0, 8)}`
  seen.set(body.idempotencyKey, reference)
  return Response.json({ reference })
}
