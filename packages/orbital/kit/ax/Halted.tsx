'use client'

import { useRef } from 'react'
import { Button } from '../ui/Button'
import { money, type Run, type Runtime } from './contracts'
import { useHandOver } from './outcome'

/** After any stop: what is safe, what did not happen and what nobody knows yet, before offering a way on. */
export function Halted({ run, runtime }: { run: Run; runtime: Runtime }) {
  const halt = run.halt
  const box = useRef<HTMLElement>(null)
  useHandOver(box)
  if (!halt) return null
  const raised = Math.ceil(run.limit + 2)
  return (
    <section ref={box} data-outcome="" tabIndex={-1} className="orb-halted" data-cause={halt.cause} role={halt.cause === 'person' ? undefined : 'alert'}>
      <h3 className="orb-title">{halt.reason}</h3>
      <dl className="orb-lines">
        <div><dt>Safe</dt><dd>{halt.kept}</dd></div>
        <div><dt>Did not happen</dt><dd>{halt.notDone}</dd></div>
        {halt.unknown && <div data-unknown=""><dt>Not known yet</dt><dd>{halt.unknown}</dd></div>}
      </dl>
      <div className="orb-approval-act">
        {halt.cause === 'limit'
          ? <Button data-agent-confirm={`Raise the limit to ${money({ amount: raised, currency: run.currency })}`} onClick={() => { runtime.setLimit(raised); runtime.resume() }}>Raise the limit to {money({ amount: raised, currency: run.currency })}</Button>
          : <Button onClick={runtime.resume}>{halt.unknown ? 'Find out what happened' : 'Continue'}</Button>}
      </div>
    </section>
  )
}
