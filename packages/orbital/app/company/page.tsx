import type { Metadata } from 'next'
import { ACTION, FINDINGS, FOOTER, LIMITS, NAME, PAGE, PLACES, STAGES } from '../../content/caldane'
import { Crossing } from '../../kit/site/Crossing'
import { Footer } from '../../kit/site/Footer'
import { Masthead } from '../../kit/site/Masthead'
import { Passage } from '../../kit/site/Passage'
import { Picture } from '../../kit/site/Picture'
import { Stages } from '../../kit/site/Stages'
import { ButtonLink } from '../../kit/ui/Button'
import { LiveRun } from './LiveRun'

export const metadata: Metadata = {
  title: 'Caldane, AI analysts for big decisions',
  description: 'They read every page behind a decision, show you the line each answer came from, and leave the signature to you.',
}

export default function Home() {
  return (
    <>
      <Masthead name={NAME} home="/company/" places={PLACES} action={ACTION} />
      <main id="main">
        <Crossing behind="Know before" front="you sign" film="/orbital/film/orbit">
          <p className="orb-lead">Caldane’s analysts are AI. They read every page behind a decision, show you the line each answer came from, and leave the signature to you.</p>
          <div className="orb-row">
            <ButtonLink href={ACTION.href}>{ACTION.label}</ButtonLink>
            <ButtonLink href="#run" tone="line">Watch it read a lease</ButtonLink>
          </div>
        </Crossing>

        <section id="run" className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">Watch it read a lease</h2>
          <p className="orb-lead" data-at="after">The real interface, on a sample case. Say no, or pull the plug and see what it tells you.</p>
          <LiveRun ahead={5} />
        </section>

        <section className="orb-section orb-frame" data-expression="porcelain">
          <h2 className="orb-display" data-at="wide">Every answer shows its source</h2>
          <Passage findings={FINDINGS} page={PAGE} />
        </section>

        <section className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">Five steps, the same every time</h2>
          <p className="orb-lead" data-at="after">What runs behind the centre needs no watching. What passes in front is yours.</p>
          <Stages stages={STAGES} />
        </section>

        <section className="orb-section orb-frame orb-limits">
          <h2 className="orb-head" data-at="before">What it does alone, and what it never does</h2>
          <div className="orb-columns">
            {LIMITS.map((l) => (
              <div key={l.title}>
                <h3 className="orb-title">{l.title}</h3>
                <ul>{l.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section className="orb-close">
          <Picture src="/orbital/art/ribbon" alt="" className="orb-close-art" />
          <div className="orb-close-words">
            <h2 className="orb-display">Bring the decision you keep putting off</h2>
            <p className="orb-lead">Send one question and what you have on it. You see the first answer before you decide anything.</p>
            <ButtonLink href={ACTION.href}>{ACTION.label}</ButtonLink>
          </div>
        </section>
      </main>
      <Footer name={NAME} groups={FOOTER}>
        <p>Caldane is an example company, made to show what <a href="/">Orbital</a> can build. It has no customers and sells nothing.</p>
      </Footer>
    </>
  )
}
