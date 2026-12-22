import type { Metadata, Viewport } from 'next'
import { LETTER_TO, OFFICE, PROMISES, ROOMS, WEEK } from '../../content/private'
import { Footer } from '../../kit/site/Footer'
import { Masthead } from '../../kit/site/Masthead'
import { Picture } from '../../kit/site/Picture'
import { Write } from '../../kit/site/Write'
import { ButtonLink } from '../../kit/ui/Button'
import { Hand } from './Hand'

export const metadata: Metadata = {
  title: 'Caldane Private, a desk for one family',
  description: 'The same careful agents, one named person who runs them, and nothing shared with anyone else.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover', themeColor: '#efede7' }

export default function Private() {
  return (
    <div className="orb-page" data-expression="porcelain">
      <Masthead name={OFFICE} home="/private/" places={ROOMS} action={LETTER_TO} />
      <main id="main">
        <section className="orb-stage">
          <Picture src="/orbital/art/eclipse" tall="/orbital/art/eclipse-tall" alt="" first className="orb-stage-art" />
          <div className="orb-stage-words">
            <h1 className="orb-display">A private desk for one family</h1>
            <p className="orb-lead">The same careful agents, one named person who runs them, and nothing shared with anyone else.</p>
            <ButtonLink href={LETTER_TO.href}>{LETTER_TO.label}</ButtonLink>
          </div>
        </section>

        <section id="week" className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">What a week looks like from your side</h2>
          <ol className="orb-ledger" data-at="after">
            {WEEK.map((d) => (
              <li key={d.day}>
                <p className="orb-ledger-day">{d.day}</p>
                <div>
                  <h3 className="orb-title">{d.matter}</h3>
                  <p className="orb-text">{d.work}</p>
                  <p className="orb-ledger-end">{d.end}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="room" className="orb-section orb-frame orb-tone">
          <h2 className="orb-display" data-at="wide">What stays in the room</h2>
          <dl className="orb-promises">
            {PROMISES.map((p) => (
              <div key={p.say}>
                <dt className="orb-title">{p.say}</dt>
                <dd className="orb-text">{p.how}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="hand" className="orb-section orb-frame">
          <div data-at="before">
            <h2 className="orb-head">The last word has one owner</h2>
            <p className="orb-lead">Your desk prepares. It does not pay, sign or send. When something needs your hand, you see one sheet with the whole of it, and it holds only for what is written there.</p>
          </div>
          <div data-at="after"><Hand /></div>
        </section>

        <section id="write" className="orb-section orb-frame orb-tone">
          <div data-at="before">
            <h2 className="orb-head">Write to us</h2>
            <p className="orb-lead">Tell us who introduced you, if someone did, and what you would hand over first. A person answers, once, within two working days.</p>
          </div>
          <div data-at="after">
            <Write
              fields={[
                { name: 'name', label: 'Your name', autoComplete: 'name' },
                { name: 'reach', label: 'How we may reach you', hint: 'An address, a number, or the name of someone who answers for you.' },
                { name: 'first', label: 'What would you hand over first?', long: true },
              ]}
              action="Send the letter"
              confirm="Send this letter to Caldane Private"
            />
          </div>
        </section>
      </main>
      <Footer name={OFFICE} groups={[{ title: 'Private', places: ROOMS }, { title: 'Caldane', places: [{ href: '/company/', label: 'The company' }, { href: '/founder/', label: 'The founder' }] }]}>
        <p>An example office, made to show what Orbital can build. It has no clients and holds no papers.</p>
      </Footer>
    </div>
  )
}
