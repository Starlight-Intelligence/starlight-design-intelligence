import parts from '../kit/parts.json'
import { ButtonLink } from '../kit/ui/Button'
import Approval from './docs/demos/approval'
import Ask from './docs/demos/ask'
import Findings from './docs/demos/findings'
import Halted from './docs/demos/halted'
import RunHead from './docs/demos/run-head'
import Steps from './docs/demos/steps'

/** The same parts the docs run, side by side in the three looks. Nothing here is a picture, and each one says which moment it is for. */
const BANDS = [
  { look: 'meridian', main: 'approval', shows: [['run-head', 'While it works', RunHead], ['approval', 'Before it sends anything', Approval]] },
  { look: 'porcelain', main: 'findings', shows: [['findings', 'When it answers', Findings], ['halted', 'If the connection drops', Halted]] },
  { look: 'first-light', main: 'ask', shows: [['ask', 'When you ask', Ask], ['steps', 'What it has done so far', Steps]] },
] as const
const here = BANDS.reduce((sum, band) => sum + band.shows.length, 0)

export function Wall() {
  return (
    <section id="parts" className="orb-parts">
      <div className="orb-section orb-frame orb-parts-head">
        <h2 className="orb-head" data-at="before">Press anything</h2>
        <div data-at="after" className="orb-after">
          <p className="orb-lead">{here} of the {parts.length} parts are running here, in three looks at once. The others run in the docs.</p>
          <ButtonLink href="/docs/" tone="line">See every part</ButtonLink>
        </div>
      </div>
      <div className="orb-wall" role="group" aria-label="Parts, running" tabIndex={0}>
        {BANDS.map(({ look, main, shows }) => (
          <div key={look} className="orb-wall-band" data-expression={look}>
            {shows.map(([name, when, Demo]) => (
              <section key={name} aria-label={parts.find((p) => p.name === name)!.title} data-main={name === main || undefined}>
                <h3 className="orb-wall-when">{when}</h3>
                <Demo />
              </section>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
