import type { Metadata, Viewport } from 'next'
import { DAY, LETTER_TO, OFFICE, PROMISES, ROOMS } from '../../content/private'
import { Film } from '../../kit/site/Film'
import { Footer } from '../../kit/site/Footer'
import { Masthead } from '../../kit/site/Masthead'
import { Write } from '../../kit/site/Write'
import { ButtonLink } from '../../kit/ui/Button'
import { Hand } from './Hand'

export const metadata: Metadata = {
  title: 'Caldane Private, a private office for one family',
  description: 'One named person and a team of AI analysts look after everything you own. You see one page a day.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover', themeColor: '#efede7' }

export default function Private() {
  return (
    <div className="orb-page" data-expression="porcelain">
      <Masthead name={OFFICE} home="/private/" places={ROOMS} action={LETTER_TO} />
      <main id="main">
        <Film
          id="day"
          src="/orbital/film/day"
          alt="A white porcelain disc on a stone ledge, a dark ring around it and one green pearl. Morning light falls through a window onto the wall, and an unsigned page lies in front."
          moments={DAY}
          dark
          end={(
            <div id="hand" className="orb-last">
              <div data-night="">
                <p className="orb-last-when">Evening</p>
                <h2 className="orb-display">One page is left for you</h2>
                <p className="orb-lead">Nothing is paid, signed or sent until you say so.</p>
              </div>
              <Hand />
            </div>
          )}
        >
          <h1 className="orb-display">Everything you own. One page a day.</h1>
          <p className="orb-lead">A private office for one family, run by one named person and a team of AI analysts.</p>
          <ButtonLink href={LETTER_TO.href}>{LETTER_TO.label}</ButtonLink>
        </Film>

        <section id="between" className="orb-section orb-frame">
          <h2 className="orb-display" data-at="wide">It stays between us</h2>
          <dl className="orb-promises">
            {PROMISES.map((p) => (
              <div key={p.say}>
                <dt className="orb-title">{p.say}</dt>
                <dd className="orb-text">{p.how}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="write" className="orb-section orb-frame orb-tone">
          <div data-at="before">
            <h2 className="orb-head">Write to us</h2>
            <p className="orb-lead">Tell us what you would hand over first. A person answers within two working days.</p>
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
