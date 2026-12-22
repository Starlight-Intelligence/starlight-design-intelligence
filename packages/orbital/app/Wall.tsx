import parts from '../kit/parts.json'
import { ButtonLink } from '../kit/ui/Button'
import Approval from './docs/demos/approval'
import Ask from './docs/demos/ask'
import Findings from './docs/demos/findings'
import Halted from './docs/demos/halted'
import RunHead from './docs/demos/run-head'
import Steps from './docs/demos/steps'

/** The same parts the docs run, side by side in the three looks. Nothing here is a picture. */
const BANDS = [
  { look: 'meridian', main: 'approval', shows: { 'run-head': RunHead, approval: Approval } },
  { look: 'porcelain', main: 'findings', shows: { findings: Findings, halted: Halted } },
  { look: 'first-light', main: 'ask', shows: { ask: Ask, steps: Steps } },
]

export function Wall() {
  return (
    <section id="parts" className="orb-parts">
      <div className="orb-section orb-frame orb-parts-head">
        <h2 className="orb-head" data-at="before">{parts.length} parts, all of them running</h2>
        <div data-at="after" className="orb-after">
          <p className="orb-lead">Press anything. These are the parts themselves, in three looks at once.</p>
          <ButtonLink href="/docs/" tone="line">See every part</ButtonLink>
        </div>
      </div>
      <div className="orb-wall" role="group" aria-label="Parts, running" tabIndex={0}>
        {BANDS.map(({ look, main, shows }) => (
          <div key={look} className="orb-wall-band" data-expression={look}>
            {Object.entries(shows).map(([name, Demo]) => (
              <section key={name} aria-label={parts.find((p) => p.name === name)!.title} data-main={name === main || undefined}>
                <Demo />
              </section>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
