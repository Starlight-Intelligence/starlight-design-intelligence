import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { product } from '@/content/product'
import { Shell } from '../ui/shell'

export const metadata: Metadata = { title: { default: 'Wardline, the agent that takes the night shift', template: '%s | Wardline' }, description: product.about }

export default function ProductLayout({ children }: { children: ReactNode }) {
  return (
    <Shell world="city" name={product.name} home="/product" crest={product.crest} material="crystal" nav={product.nav} over
      footer={<div className="wrap"><p>{product.name}. Asleep at nine, awake all night.</p><nav aria-label="More"><a href="/product/pricing">Pricing</a><a href="mailto:hello@example.com">Talk to us</a></nav></div>}>
      {children}
    </Shell>
  )
}
