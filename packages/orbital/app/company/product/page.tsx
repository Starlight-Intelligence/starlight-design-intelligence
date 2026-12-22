import type { Metadata } from 'next'
import { ACTION, FOOTER, NAME, PLACES } from '../../../content/caldane'
import { Footer } from '../../../kit/site/Footer'
import { Masthead } from '../../../kit/site/Masthead'
import { Picture } from '../../../kit/site/Picture'
import { ButtonLink } from '../../../kit/ui/Button'
import { Bill, Broken, History, Memory, Trust } from './Parts'

export const metadata: Metadata = {
  title: 'How Caldane works',
  description: 'What is happening, what it found and what needs you, on one sheet. See each part working.',
}

const PARTS = [
  { title: 'Done is one thing, checked is another', text: 'An agent that says it is done gives you its own word. A check by a second reader looks different, and it expires when something changes.', show: <Trust /> },
  { title: 'Every version has an author', text: 'Changed words are marked, so you read what is new and skip the rest.', show: <History /> },
  { title: 'The price comes before the work', text: 'You see what it should cost, then what it did cost. At your limit it stops and asks.', show: <Bill /> },
  { title: 'It remembers, and you can make it forget', text: 'What it knows about you is a short list of sentences. Press forget and one is gone.', show: <Memory /> },
  { title: 'If something breaks, it tells you what it knows', text: 'What is safe, what did not happen and what nobody can say yet. It looks that up before it tries again.', show: <Broken /> },
]

export default function Product() {
  return (
    <>
      <Masthead name={NAME} home="/company/" places={PLACES} action={ACTION} current="/company/product/" />
      <main id="main">
        <section className="orb-stage" data-night="">
          <Picture src="/orbital/art/meridian" tall="/orbital/art/meridian-tall" alt="" first className="orb-stage-art" />
          <div className="orb-stage-words">
            <h1 className="orb-display">Every step in plain sight</h1>
            <p className="orb-lead">What is happening, what it found and what needs you, on one sheet.</p>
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
            <p className="orb-lead">The sample workspace runs in your browser. Say no, change the letter, or pull the plug.</p>
            <ButtonLink href="/workspace/">Open the workspace</ButtonLink>
          </div>
        </section>
      </main>
      <Footer name={NAME} groups={FOOTER}><p>Caldane is an example company, made to show what <a href="/">Orbital</a> can build. It has no customers and sells nothing.</p></Footer>
    </>
  )
}
