/** What a person is being asked to agree to. Everything that affects the outcome belongs in here. */
export type Money = { amount: number; currency: string; per?: 'month' }

export type Intent = {
  journey: string
  /** The words on the button, such as "Place order". */
  action: string
  /** What the person reads before saying yes. */
  lines: { label: string; value: string }[]
  total?: Money
  /** The values your backend receives. */
  data: Record<string, string | number | boolean | null>
}

/**
 * JSON with sorted keys, so the same request always gives the same text. A Date, a Map or a class would
 * turn into an empty object, and then a yes for one value would fit another. So those throw.
 */
export function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') {
    const kind = Object.getPrototypeOf(value)
    if (kind !== null && Object.getPrototypeOf(kind) !== null) throw new TypeError('A request can only hold text, numbers, true, false, null, lists and plain objects. Write a date as text.')
    const entries = Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`
  }
  if (typeof value === 'function' || typeof value === 'symbol' || typeof value === 'bigint') throw new TypeError(`A request cannot hold a ${typeof value}.`)
  // JSON writes these three as null, and then they would fit a yes for nothing.
  if (typeof value === 'number' && !Number.isFinite(value)) return String(value)
  return JSON.stringify(value) ?? 'null'
}

export function formatMoney({ amount, currency, per }: Money, locale = 'en-IE'): string {
  const text = new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount)
  return per ? `${text} a ${per}` : text
}

/** The sentence an agent reads before it tries. */
export function describe(intent: Intent): string {
  const parts = intent.lines.map((l) => `${l.label}: ${l.value}`)
  if (intent.total) parts.push(`Total: ${formatMoney(intent.total)}`)
  return `${intent.action}. ${parts.join('. ')}`
}
