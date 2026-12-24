import type { Product } from '@/components/agent-ready'

export const currency = 'EUR'

/** Sample data. The server route reads the same file, so the page cannot set its own price. */
export const product: Product = {
  sku: 'halden-table', name: 'Halden table lamp', about: 'Spun steel, a warm dimmable light, and a two metre cloth cable.',
  price: 180, currency, optionName: 'Finish', giftWrap: 12, stock: 12,
  options: [{ value: 'brass', label: 'Brass' }, { value: 'smoke', label: 'Smoke' }, { value: 'pearl', label: 'Pearl' }],
}
