import type { Metadata } from 'next'
import { plans } from '@/content/product'
import { Pricing } from '@/kit/product/pricing'

export const metadata: Metadata = { title: 'Pricing' }

export default function PricingPage() {
  return (
    <>
      <div className="watch"><div className="wrap" style={{ paddingBlock: '8.5rem 4rem' }}><div className="stack"><h1>Priced by what it watches</h1><p className="lede">Move the slider to your own size. The sum is under each price.</p></div></div></div>
      <div className="wrap section"><Pricing unit="services" plans={plans} /></div>
      <section className="section band"><div className="wrap"><div className="head"><h2>Before you ask</h2></div><dl className="qa">
        <div><dt>What counts as a service?</dt><dd>Anything you deploy on its own. Two copies of the same thing count once.</dd></div>
        <div><dt>What if it does nothing all month?</dt><dd>Then you had a good month. Most of what it does is look.</dd></div>
        <div><dt>Is there a contract?</dt><dd>No. Months end when you say so.</dd></div>
      </dl></div></section>
    </>
  )
}
