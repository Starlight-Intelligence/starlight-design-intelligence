import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = { title: 'The studio' }

const people = [
  ['Femke Aerts', 'Director', 'Holds the map and says no.'],
  ['Idris Vane', 'Programming', 'Taught the forest to have ideas.'],
  ['Lotte Maes', 'Level design', 'Has been lost in her own wood twice.'],
  ['Teun de Wilde', 'Art', 'Paints the dark first.'],
  ['Amara Osei', 'Writing', 'Gave the lynx opinions.'],
  ['Joris Peel', 'Animation', 'Walks like a knight in the corridor.'],
  ['Nadia Rahimi', 'Production', 'The reason nothing ships on a Friday.'],
] as const

export default function Studio() {
  return (
    <div className="wrap section" style={{ paddingTop: '8rem' }}>
      <div className="split" data-align="center">
        <div className="stack"><h1>Seven people, nine lanterns</h1><p className="lede">We make games you play with someone in the room.</p><p>Nine Lanterns started in a kitchen in Ghent in 2021, after a power cut that went on so long we invented a game to get through it. That game had candles, a map drawn on a pizza box and one rule. Wyrmroot is what happened to the rule.</p><p>We pay ourselves a salary, we stop at six, and we have never shipped on a Friday.</p></div>
        <Image src="/art/walkers.webp" alt="Three figures and a great cat walking out of a golden hall" width={1583} height={1028} sizes="(max-width: 900px) 100vw, 45vw" style={{ width: '100%', height: 'auto' }} />
      </div>
      <section style={{ paddingTop: 'clamp(3.6rem, 8vw, 7rem)' }}><div className="head"><h2>The seven</h2></div><ul className="people">{people.map(([name, job, line]) => <li key={name}><h3>{name}</h3><span>{job}</span><p>{line}</p></li>)}</ul></section>
      <section className="section"><div className="head"><h2>Work with us</h2><p>We are looking for one more person: someone who writes sound for quiet places. Tell us about a room you like the sound of. That is the whole application.</p></div><a className="wg-button" href="mailto:hello@example.com">Tell us about a room</a></section>
    </div>
  )
}
