'use client'

import { Orbit, type OrbitState } from '../identity/Orbit'
import { Button } from '../ui/Button'
import { describe, money, openRequest, standing, version, type Run, type Runtime } from './contracts'

/** A finished run earns its second orbit only when someone else checked this exact version. */
export function orbitOf(run: Run): OrbitState {
  return run.state === 'done' && standing(run) === 'checked' ? 'verified' : run.state
}

type Props = { run: Run; runtime: Runtime; size?: number }

/** Where the work is, in one sentence, with the controls that hold it or end it. */
export function RunHead({ run, runtime, size = 76 }: Props) {
  const active = run.state === 'working' || run.state === 'checking'
  const held = run.state === 'paused'
  return (
    <header className="orb-run-head">
      <Orbit state={orbitOf(run)} size={size} label={describe(run)} />
      <div className="orb-run-now">
        <p className="orb-title" role="status">{describe(run)}</p>
        <Versions run={run} />
        {run.question && <p className="orb-note">{run.question}</p>}
      </div>
      {(active || held) && (
        <div className="orb-run-controls">
          <Button tone="line" size="small" onClick={held ? runtime.resume : runtime.pause}>{held ? 'Continue' : 'Pause'}</Button>
          <Button tone="quiet" size="small" onClick={runtime.stop}>Stop</Button>
        </div>
      )}
    </header>
  )
}

/** Which version waits for a person, and what was only ever said about an older one. */
function Versions({ run }: { run: Run }) {
  const waits = run.state === 'needs-you' ? openRequest(run)?.print : undefined
  const check = standing(run) === 'out of date'
  const yes = run.receipts.some((r) => run.ended?.[r.reference])
  if (!waits && !check && !yes) return null
  return (
    <p className="orb-run-version">
      {waits && <>Version <code>{version(waits)}</code> waits for you. </>}
      {(check || yes) && <span data-older="">{check && yes ? 'The check and your yes belong' : check ? 'The check belongs' : 'Your yes belongs'} to an older version.</span>}
    </p>
  )
}

/** Measured spend against a limit the person set. The estimate is a mark on the line, never the line itself. */
export function Spend({ run }: { run: Run }) {
  const estimate = run.parties.reduce((sum, p) => sum + (p.estimate ?? 0), 0)
  const show = (amount: number) => money({ amount, currency: run.currency })
  const at = (n: number) => `${Math.min(100, (n / run.limit) * 100)}%`
  return (
    <div className="orb-spend">
      <p className="orb-spend-now orb-figures"><strong>{show(run.spent)}</strong> used of {show(run.limit)}</p>
      <div className="orb-spend-line" role="meter" aria-label="Spent on this question" aria-valuemin={0} aria-valuemax={run.limit} aria-valuenow={run.spent} aria-valuetext={`${show(run.spent)} used, limit ${show(run.limit)}`}>
        <i style={{ width: at(run.spent) }} />
        {estimate > 0 && <b style={{ insetInlineStart: at(estimate) }} />}
      </div>
      {estimate > 0 && <p className="orb-note orb-figures">Estimated {show(estimate)} before it started</p>}
    </div>
  )
}
