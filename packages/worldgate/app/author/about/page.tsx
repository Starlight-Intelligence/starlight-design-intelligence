import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { bios } from '@/content/author'

export const metadata: Metadata = { title: 'About' }

export default function About() {
  return (
    <>
      <section className="vista wrap">
        <div className="stack">
          <h1>I used to measure harbours.</h1>
          <p className="lede">For eleven years I was a marine surveyor. I can tell you the depth of most of the North Sea. Nobody has ever asked.</p>
          <p>The Tidewright Books began on a survey boat, on a very flat day, when the horizon went missing. The sea and the sky were the same grey and for about an hour I could not have sworn which was on top. I wrote that down on the back of a tide table. It became page one.</p>
          <p>I write in the mornings, longhand, and type it up badly after lunch. I answer letters on Fridays, along with the draft counts.</p>
        </div>
        <div className="window"><Image src="/art/isle.webp" alt="A white castle on a floating rock, with waterfalls dropping into cloud" fill sizes="(max-width: 900px) 100vw, 45vw" /></div>
      </section>
      <section className="section band"><div className="wrap split">
        <div className="stack"><h2>Invite me</h2><p>I visit schools, libraries and bookshops in the Netherlands, Belgium and the UK, and anywhere at all by video. A school visit is a talk about maps, twenty minutes of making one, and as many questions as there is time for.</p><a className="wg-button" href="mailto:events@example.com">Write about an event</a></div>
        <div className="stack"><h2>Need this in fifty words?</h2><p>{bios.short}</p><Link className="wg-button" data-kind="quiet" href="/author/press">Go to the press page</Link></div>
      </div></section>
    </>
  )
}
