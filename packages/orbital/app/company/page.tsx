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
  title: 'Caldane, a research desk staffed by agents',
  description: 'It reads the contracts, the accounts and the news behind a decision, shows where every claim comes from, and stops where your signature starts.',
}

export default function Home() {
  return (
    <>
      <Masthead name={NAME} home="/company/" places={PLACES} action={ACTION} />
      <main id="main">
        <Crossing behind="Read everything." front="Sign once.">
          <p className="orb-lead">Caldane is a research desk staffed by agents. It reads the contracts, the accounts and the news behind a decision, shows where every claim comes from, and stops where your signature starts.</p>
          <div className="orb-row">
            <ButtonLink href={ACTION.href}>{ACTION.label}</ButtonLink>
            <ButtonLink href="#run" tone="line">Watch one question</ButtonLink>
          </div>
        </Crossing>

        <section id="run" className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">Watch one question get answered</h2>
          <p className="orb-lead" data-at="after">This is the real interface, running a sample case in your browser. Pause it, say no, or cut the connection and see what it tells you.</p>
          <LiveRun />
        </section>

        <section className="orb-section orb-frame" data-expression="porcelain">
          <h2 className="orb-display" data-at="wide">Every claim can point to the line it came from</h2>
          <Passage findings={FINDINGS} page={PAGE} />
        </section>

        <section className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">The same five stages, every time</h2>
          <p className="orb-lead" data-at="after">The far side of the orbit is work you do not have to watch. The near side is the part that belongs to you.</p>
          <Stages stages={STAGES} />
        </section>

        <section className="orb-section orb-frame orb-limits">
          <h2 className="orb-head" data-at="before">What it may do without you, and what it may not</h2>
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
            <p className="orb-lead">Tell us the question and what you have on it. We set up the desk with you, and you see the first answer before you decide anything.</p>
            <ButtonLink href={ACTION.href}>{ACTION.label}</ButtonLink>
          </div>
        </section>
      </main>
      <Footer name={NAME} groups={FOOTER}>
        <p>Caldane is an example company, made to show what Orbital can build. It has no customers and sells nothing.</p>
      </Footer>
    </>
  )
}
