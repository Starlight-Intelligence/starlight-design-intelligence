'use client'

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible'
import { standing, type Claim, type Run, type Source } from './contracts'

const SUPPORT: Record<Claim['support'], string> = { stated: 'Quoted', derived: 'Worked out', disputed: 'Sources disagree', missing: 'Not found' }

/** The answer first, then every claim it rests on. A claim opens to the passage it came from. */
export function Findings({ run }: { run: Run }) {
  return (
    <div className="orb-findings">
      {run.answer && <p className="orb-answer">{run.answer}</p>}
      {run.answer && <Standing run={run} />}
      <ul className="orb-claims">
        {run.claims.map((claim) => (
          <li key={claim.id} data-support={claim.support}>
            <Collapsible>
              <CollapsibleTrigger className="orb-claim">
                <span>{claim.text}</span>
                <small>{SUPPORT[claim.support]}</small>
              </CollapsibleTrigger>
              <CollapsiblePanel className="orb-evidence">
                <Evidence claim={claim} sources={run.sources} />
              </CollapsiblePanel>
            </Collapsible>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Evidence({ claim, sources }: { claim: Claim; sources: Source[] }) {
  return (
    <>
      {claim.working && <p className="orb-evidence-working orb-figures">{claim.working}</p>}
      {claim.sources.map((id) => {
        const s = sources.find((x) => x.id === id)
        return s && (
          <figure key={id}>
            <blockquote>{s.excerpt}</blockquote>
            <figcaption className="orb-note">{s.url ? <a href={s.url}>{s.title}</a> : s.title}, {s.where.toLowerCase()}. Read {s.readAt}</figcaption>
          </figure>
        )
      })}
    </>
  )
}

/** How far the answer can be trusted. An agent's own word never looks like a pass. */
export function Standing({ run }: { run: Run }) {
  const state = standing(run)
  if (state === 'none') return null
  const by = run.check?.by.toLowerCase()
  const words = {
    'own word': 'The agent’s own word. Nobody else has checked it',
    checking: `Being checked by the ${by}`,
    checked: `Checked by the ${by}`,
    'out of date': 'Changed since it was checked',
    'did not pass': `Did not pass the ${by}`,
  }[state]
  return (
    <div className="orb-standing" data-standing={state}>
      <p>{words}</p>
      {!!run.check?.notes.length && <ul>{run.check.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
    </div>
  )
}
