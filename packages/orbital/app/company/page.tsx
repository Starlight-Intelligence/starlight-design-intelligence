import { Crossing } from '../../kit/site/Crossing'
import { Masthead } from '../../kit/site/Masthead'
import { ButtonLink } from '../../kit/ui/Button'
import { ACTION, NAME, PLACES } from '../../content/caldane'
import { LiveRun } from './LiveRun'

export default function Home() {
  return (
    <>
      <Masthead name={NAME} home="/company" places={PLACES} action={ACTION} />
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
          <p className="orb-lead" data-at="after">This is the real interface, running a sample case in your browser. Pause it, change the letter, or cut the connection and see what it tells you.</p>
          <LiveRun />
        </section>
      </main>
    </>
  )
}
