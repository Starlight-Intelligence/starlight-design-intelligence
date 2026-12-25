/** What a person can say after joining. The values match the sign-up lists Starlight already runs, so the answers can be added up. */
export const PRICES = [
  { value: 'free-only', label: 'Only if it is free' },
  { value: 'under-25', label: 'Under €25' },
  { value: '25-99', label: '€25 to €99' },
  { value: '100-299', label: '€100 to €299' },
  { value: '300-999', label: '€300 to €999' },
  { value: 'over-1000', label: 'More than €1,000' },
  { value: 'company-pays', label: 'My company would pay' },
] as const
export const WHEN = [
  { value: 'now', label: 'I need it now' },
  { value: 'this-quarter', label: 'In the next few months' },
  { value: 'exploring', label: 'I am only looking' },
] as const
export type Price = (typeof PRICES)[number]['value']
export type When = (typeof WHEN)[number]['value']
export type Answers = { role?: string; priceBand?: Price; urgency?: When; pain?: string }
export type Join = { productId: string; email: string; consent: true; source?: string; /** What the server gave back at the first step. Without it, answers are kept apart. */ key?: string } & Answers

const text = (value: unknown, most: number) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, most) : undefined)
const one = <T extends string>(value: unknown, list: readonly { value: T }[]) => list.find((x) => x.value === value)?.value

/** Reads what arrived and keeps only what the list knows. Null means there is nothing that may be stored. */
export function readJoin(body: unknown): Join | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const b = body as Record<string, unknown>
  const email = text(b.email, 321)?.toLowerCase(), productId = text(b.productId, 80)
  if (!email || email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !productId || b.consent !== true) return null
  const answers = { source: text(b.source, 160), key: text(b.key, 64), role: text(b.role, 100), priceBand: one(b.priceBand, PRICES), urgency: one(b.urgency, WHEN), pain: text(b.pain, 400) }
  return { productId, email, consent: true, ...Object.fromEntries(Object.entries(answers).filter(([, v]) => v !== undefined)) }
}
