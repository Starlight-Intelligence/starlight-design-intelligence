import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = { title: 'The studio' }

export default function Studio() {
  return (
    <div className="wrap section" style={{ paddingTop: '8rem' }}>
      <div className="split" data-align="center">
        <div className="stack"><h1>Seven people, nine lanterns</h1><p className="lede">We make games you play with someone in the room.</p><p>Nine Lanterns started in a kitchen in Ghent in 2021, after a power cut that went on so long we invented a game to get through it. That game had candles, a map drawn on a pizza box and one rule. Wyrmroot is what happened to the rule.</p><p>We pay ourselves a salary, we stop at six, and we have never shipped on a Friday.</p></div>
        <Image src="/art/walkers.webp" alt="Three figures and a great cat walking out of a golden hall" width={1583} height={1028} sizes="(max-width: 900px) 100vw, 45vw" style={{ width: '100%', height: 'auto' }} />
      </div>
      <section className="section"><div className="head"><h2>Work with us</h2><p>We are looking for one more person: someone who writes sound for quiet places. Tell us about a room you like the sound of. That is the whole application.</p></div><a className="wg-button" href="mailto:hello@example.com">Tell us about a room</a></section>
    </div>
  )
}
