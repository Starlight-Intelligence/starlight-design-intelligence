import type { Metadata } from 'next'
import { ACTION, FOOTER, NAME, PLACES } from '../../../content/caldane'
import { Footer } from '../../../kit/site/Footer'
import { Masthead } from '../../../kit/site/Masthead'
import { Picture } from '../../../kit/site/Picture'
import { ButtonLink } from '../../../kit/ui/Button'
import { Bill, Broken, History, Memory, Trust } from './Parts'

export const metadata: Metadata = {
  title: 'How Caldane works',
  description: 'What is happening, what was found and what needs you, on one sheet. See each part working.',
}

const PARTS = [
  { title: 'It never vouches for itself', text: 'An agent saying “done” is only its own word. The desk shows the difference between that, a check by a second reader, and a check that no longer counts because something changed.', show: <Trust /> },
  { title: 'The letter keeps its history', text: 'Every version has an author, including you. Changed words are marked, so you read what is new and not the whole page again.', show: <History /> },
  { title: 'You see the bill before the work', text: 'Each agent has an expected cost before it starts and a measured cost after. If the next step would pass your limit, the desk stops and asks.', show: <Bill /> },
  { title: 'It remembers, and you can take it back', text: 'What it knows about you is a list of sentences. Each one says who said it and how often it was used. Press forget and it is gone.', show: <Memory /> },
  { title: 'When something breaks, it says what it knows', text: 'What is safe, what did not happen, and what nobody can say yet. It looks up what it does not know before it tries anything twice.', show: <Broken /> },
]

export default function Product() {
  return (
    <>
      <Masthead name={NAME} home="/company/" places={PLACES} action={ACTION} current="/company/product/" />
      <main id="main">
        <section className="orb-stage" data-night="">
          <Picture src="/orbital/art/meridian" tall="/orbital/art/meridian-tall" alt="" first className="orb-stage-art" />
          <div className="orb-stage-words">
            <h1 className="orb-display">Everything on one sheet</h1>
            <p className="orb-lead">What is happening, what was found, and what needs you. No spinner that hides the work, and no summary you have to take on trust.</p>
            <div className="orb-row">
              <ButtonLink href="/workspace/">Open the workspace</ButtonLink>
              <ButtonLink href={ACTION.href} tone="line">{ACTION.label}</ButtonLink>
            </div>
          </div>
        </section>
        {PARTS.map((p) => (
          <section key={p.title} className="orb-section orb-frame orb-part">
            <div data-at="before">
              <h2 className="orb-head">{p.title}</h2>
              <p className="orb-lead">{p.text}</p>
            </div>
            <div data-at="after">{p.show}</div>
          </section>
        ))}
        <section className="orb-close">
          <Picture src="/orbital/art/ribbon" alt="" className="orb-close-art" />
          <div className="orb-close-words">
            <h2 className="orb-display">Try it on one question</h2>
            <p className="orb-lead">The workspace runs in your browser with a sample desk. Say yes, say no, change the letter, or cut the connection.</p>
            <ButtonLink href="/workspace/">Open the workspace</ButtonLink>
          </div>
        </section>
      </main>
      <Footer name={NAME} groups={FOOTER}><p>Caldane is an example company, made to show what Orbital can build. It has no customers and sells nothing.</p></Footer>
    </>
  )
}
