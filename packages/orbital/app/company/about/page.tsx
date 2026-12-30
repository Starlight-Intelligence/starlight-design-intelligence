import type { Metadata, Viewport } from 'next'
import { ACTION, FOOTER, NAME, PLACES } from '../../../content/caldane'
import { Footer } from '../../../kit/site/Footer'
import { Masthead } from '../../../kit/site/Masthead'
import { ButtonLink } from '../../../kit/ui/Button'

export const metadata: Metadata = {
  title: 'About Caldane',
  description: 'Nineteen people in Rotterdam who read what nobody else reads.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover', themeColor: '#efede7' }

const HOLD = [
  { say: 'Whoever made it never checks it', how: 'Bookkeepers have known this for centuries. Our agents work the same way, and so do we.' },
  { say: 'We say what we could not find', how: 'And where we looked. That sentence is worth paying for.' },
  { say: 'It knows when to stop', how: 'Before money moves, before a letter leaves, before anything is signed.' },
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
          <h1 className="orb-display" data-at="wide">We read what nobody else reads</h1>
          <p className="orb-lead orb-first-lead">Most trouble starts on a page nobody opened. We open every page, show where each answer came from, and leave the decision to a person.</p>
        </section>
        <section className="orb-section orb-frame orb-tone">
          <h2 className="orb-head" data-at="before">Three rules</h2>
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
            <p className="orb-lead">Mara Elzinga signed a lease in 2019 that nobody had read to the end. It cost a warehouse and most of a year.</p>
            <ButtonLink href="/founder/" tone="line">Read her letter</ButtonLink>
          </div>
        </section>
      </main>
      <Footer name={NAME} groups={FOOTER}><p>An example company with example people. Every number on this page is part of the example.</p></Footer>
    </div>
  )
}
