import type { Metadata, Viewport } from 'next'
import { ACTION, FOOTER, NAME, PLACES } from '../../../content/caldane'
import { Footer } from '../../../kit/site/Footer'
import { Masthead } from '../../../kit/site/Masthead'
import { ButtonLink } from '../../../kit/ui/Button'

export const metadata: Metadata = {
  title: 'About Caldane',
  description: 'Nineteen people in Rotterdam who care about page nineteen.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover', themeColor: '#efede7' }

const HOLD = [
  { say: 'The one who made it does not check it', how: 'Bookkeepers have known this for centuries. Our agents work the same way, and so do we.' },
  { say: 'A gap is an answer', how: 'When something cannot be found, the desk says so and says where it looked. We think that sentence is worth paying for.' },
  { say: 'Stopping is a feature', how: 'Anyone can build software that goes on. We spend our time on the moment it should not.' },
]
const WHO = [
  { role: 'Reading', does: 'Six people who used to read contracts for a living and now teach software how.' },
  { role: 'Checking', does: 'Four people whose job is to find what the others missed. They report to nobody they check.' },
  { role: 'Building', does: 'Seven engineers and designers, one table.' },
  { role: 'Answering', does: 'Two people who pick up the phone.' },
]

export default function About() {
  return (
    <div className="orb-page" data-expression="porcelain">
      <Masthead name={NAME} home="/company/" places={PLACES} action={ACTION} current="/company/about/" />
      <main id="main">
        <section className="orb-first orb-frame">
          <h1 className="orb-display" data-at="wide">Somebody should have read the middle</h1>
          <p className="orb-lead orb-first-lead">Most trouble starts on a page nobody opened. Caldane exists so that every page is opened, every claim can be traced, and the decision still belongs to a person.</p>
        </section>
        <section className="orb-section orb-frame orb-tone">
          <h2 className="orb-head" data-at="before">What we hold to</h2>
          <dl className="orb-now" data-at="after">
            {HOLD.map((h) => <div key={h.say}><dt>{h.say}</dt><dd>{h.how}</dd></div>)}
          </dl>
        </section>
        <section className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">Nineteen people, four kinds of work</h2>
          <dl className="orb-now" data-at="after">
            {WHO.map((w) => <div key={w.role}><dt>{w.role}</dt><dd>{w.does}</dd></div>)}
          </dl>
        </section>
        <section className="orb-section orb-frame orb-tone">
          <h2 className="orb-head" data-at="before">Why we started</h2>
          <div data-at="after" className="orb-after">
            <p className="orb-lead">Mara Elzinga signed a lease in 2019 that nobody had read to the end. It cost a warehouse and most of a year. She tells it better than we do.</p>
            <ButtonLink href="/founder/" tone="line">Read her letter</ButtonLink>
          </div>
        </section>
      </main>
      <Footer name={NAME} groups={FOOTER}><p>An example company with example people. Every number on this page is part of the example.</p></Footer>
    </div>
  )
}
