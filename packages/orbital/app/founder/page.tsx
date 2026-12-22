import type { Metadata, Viewport } from 'next'
import { ESSAYS, FOUNDER, HELLO, LETTER, NOW, PLACES, QUESTIONS } from '../../content/founder'
import { Footer } from '../../kit/site/Footer'
import { Masthead } from '../../kit/site/Masthead'
import { Passage } from '../../kit/site/Passage'
import { Picture } from '../../kit/site/Picture'
import { Write } from '../../kit/site/Write'
import { ButtonLink } from '../../kit/ui/Button'

export const metadata: Metadata = {
  title: 'Mara Elzinga, founder of Caldane',
  description: 'I build desks that read the middle of the contract. A letter, what I am doing now, and a few essays.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover', themeColor: '#ecdacb' }

export default function Founder() {
  return (
    <div className="orb-page" data-expression="first-light">
      <Masthead name={FOUNDER} home="/founder/" places={PLACES} action={HELLO} mark={<i className="orb-bead" />} />
      <main id="main">
        <section className="orb-stage">
          <Picture src="/orbital/art/lens" tall="/orbital/art/lens-tall" wide={[2000, 1334]} alt="" first className="orb-stage-art" />
          <div className="orb-stage-words">
            <h1 className="orb-display">I build desks that read the middle</h1>
            <p className="orb-lead">I am Mara Elzinga. I started Caldane because I was tired of signing things I had not had time to read.</p>
            <ButtonLink href="#letter">Read the letter</ButtonLink>
          </div>
        </section>

        <section id="letter" className="orb-section orb-frame">
          <h2 className="orb-head" data-at="wide">Ask the letter something</h2>
          <Passage findings={QUESTIONS} page={LETTER} />
        </section>

        <section id="now" className="orb-section orb-frame orb-tone">
          <h2 className="orb-head" data-at="before">Now</h2>
          <dl className="orb-now" data-at="after">
            {NOW.map((n) => <div key={n.what}><dt>{n.what}</dt><dd>{n.text}</dd></div>)}
          </dl>
        </section>

        <section id="writing" className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">Writing</h2>
          <ul className="orb-essays" data-at="after">
            {ESSAYS.map((e) => (
              <li key={e.title}>
                <h3 className="orb-title orb-serif">{e.title}</h3>
                <p className="orb-text">{e.about}</p>
                <p className="orb-note">{e.length}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="hello" className="orb-section orb-frame orb-tone">
          <div data-at="before">
            <h2 className="orb-head">Say hello</h2>
            <p className="orb-lead">I read everything on Friday mornings and answer most of it. Short is kind.</p>
          </div>
          <div data-at="after">
            <Write
              fields={[
                { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
                { name: 'words', label: 'What is on your mind?', long: true },
              ]}
              action="Send it to Mara"
              confirm="Send this message to Mara Elzinga"
            />
          </div>
        </section>
      </main>
      <Footer name={FOUNDER} groups={[{ title: 'Here', places: PLACES }, { title: 'Elsewhere', places: [{ href: '/company/', label: 'Caldane' }, { href: '/private/', label: 'Caldane Private' }] }]}>
        <p>Mara is a made-up founder, written to show what Orbital can build. The essays are titles only.</p>
      </Footer>
    </div>
  )
}
