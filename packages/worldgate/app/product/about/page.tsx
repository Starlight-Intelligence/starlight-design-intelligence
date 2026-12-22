import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = { title: 'About' }

export default function ProductAbout() {
  return (
    <>
      <div className="watch"><div className="wrap" style={{ paddingBlock: '8.5rem 4rem' }}><div className="stack"><h1>We were on call for nine years</h1><p className="lede">Between the four of us: two weddings, one birth and most of a honeymoon, interrupted.</p></div></div></div>
      <div className="wrap section"><div className="split" data-align="center">
        <div className="stack"><p>Most of the pages we answered at three in the morning needed one of six things. We knew which six. The machine could have done them, and nobody trusted it to, for good reasons.</p><p>So we built the part that was missing: a list a person sets, a question when the list runs out, and a written account every morning.</p><p>We run Wardline on Wardline. Its handovers about itself are the first thing we read each day.</p></div>
        <Image src="/art/core.webp" alt="A blue crystal held in brass fittings" width={497} height={457} sizes="(max-width: 900px) 100vw, 45vw" style={{ width: '100%', height: 'auto' }} />
      </div></div>
      <section className="section band"><div className="wrap"><div className="head"><h2>What we hold to</h2></div><dl className="qa">
        <div><dt>A yes is for one thing</dt><dd>Approvals never carry over to the next problem.</dd></div>
        <div><dt>No silent nights</dt><dd>You get a handover when nothing happened, too. It is short.</dd></div>
        <div><dt>Leaving is easy</dt><dd>Your records export as plain text, in one file.</dd></div>
      </dl></div></section>
    </>
  )
}
