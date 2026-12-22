import type { Plan, Product, Settings, Times, Venue } from '@/kit/index'

export const currency = 'EUR'

/** Sample data. The server route reads the same file, so the page cannot set its own price. */
export const product: Product = {
  sku: 'halden-table', name: 'Halden table lamp', about: 'Spun steel, a warm dimmable light, and a two metre cloth cable.',
  price: 180, currency, optionName: 'Finish', giftWrap: 12, stock: 12,
  options: [{ value: 'brass', label: 'Brass' }, { value: 'smoke', label: 'Smoke' }, { value: 'pearl', label: 'Pearl' }],
}

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10)

export const venue = (): Venue => ({
  id: 'salt-terrace', name: 'Salt Terrace', about: 'Dinner above the bay. The kitchen is closed on Mondays.',
  from: day(1), to: day(60), closed: [1], maxGuests: 8,
})

const SLOTS = ['17:30', '18:00', '18:30', '19:30', '20:00', '21:00']
export const times: Times = (date, guests) => {
  const n = Number(date.slice(8))
  return guests > 6 ? [] : SLOTS.filter((_, i) => (n + i * 2) % 5 !== 0)
}

export const plans: Plan[] = [
  { id: 'solo', name: 'Solo', about: 'One workspace', price: 12 },
  { id: 'studio', name: 'Studio', about: 'Ten workspaces and shared files', price: 29 },
  { id: 'house', name: 'House', about: 'Unlimited workspaces and audit log', price: 79 },
]
export const settings: Settings = { plan: 'solo', seats: 2, news: false }
export const MAX_SEATS = 50
