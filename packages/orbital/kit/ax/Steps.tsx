import type { Run, Step } from './contracts'

const WORD: Record<Step['state'], string> = { waiting: 'Waiting', running: 'Running', done: 'Done', failed: 'Failed', unknown: 'Unconfirmed' }

/** What was asked, what ran and what came back, in the order it happened. */
export function Steps({ run }: { run: Run }) {
  const name = (id: string) => run.parties.find((p) => p.id === id)?.name ?? id
  return (
    <ol className="orb-steps">
      {run.steps.map((step) => (
        <li key={step.id} data-state={step.state}>
          <span className="orb-hidden">{WORD[step.state]}: </span>
          <p className="orb-steps-title">{step.title}</p>
          <p className="orb-note">
            {name(step.by)}. {step.state === 'unknown' ? 'Sent, but nobody has confirmed it.' : (step.result ?? step.asked)}
          </p>
        </li>
      ))}
    </ol>
  )
}

/** Who is working, what each was expected to cost and what each has really used. */
export function Crew({ run }: { run: Run }) {
  const show = (n: number) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: run.currency }).format(n)
  return (
    <ul className="orb-crew">
      {run.parties.map((p) => (
        <li key={p.id} data-busy={run.steps.some((s) => s.by === p.id && s.state === 'running') || undefined}>
          <p className="orb-crew-name">{p.name}</p>
          <p className="orb-note">{p.now ?? p.does}</p>
          <p className="orb-crew-cost orb-figures">
            {p.spent === undefined ? <span className="orb-note">About {show(p.estimate ?? 0)}</span> : show(p.spent)}
          </p>
        </li>
      ))}
    </ul>
  )
}
