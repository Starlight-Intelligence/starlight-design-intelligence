'use client'

import { useState } from 'react'
import { LEASE, PARTIES } from '../../../content/lease'
import type { Check, Run, RunEvent } from '../../../kit/ax/contracts'
import { Standing } from '../../../kit/ax/Findings'
import { Halted } from '../../../kit/ax/Halted'
import { Letter, Notes } from '../../../kit/ax/Letter'
import { Spend } from '../../../kit/ax/RunHead'
import { scripted, still } from '../../../kit/ax/scripted'
import { Crew } from '../../../kit/ax/Steps'
import { useRun, useRuntime } from '../../../kit/ax/use-run'
import { Orbit } from '../../../kit/identity/Orbit'
import { Button } from '../../../kit/ui/Button'

const PLAYED: RunEvent[] = [{ type: 'begin', question: LEASE.question }, ...(LEASE.memory ?? []), ...LEASE.beats.flatMap((b) => b.events)]
const useSample = (events = PLAYED) => {
  const [runtime] = useState(() => still(events, PARTIES, LEASE.limit))
  return [useRun(runtime), runtime] as const
}

/** The same answer in the four conditions it can be in. */
export function Trust() {
  const [run] = useSample()
  const check = run.check as Check
  const states: { name: string; run: Run; orbit: 'done' | 'checking' | 'verified' }[] = [
    { name: 'own', run: { ...run, check: null }, orbit: 'done' },
    { name: 'checking', run: { ...run, check: { ...check, state: 'running', notes: [] } }, orbit: 'checking' },
    { name: 'checked', run, orbit: 'verified' },
    { name: 'stale', run: { ...run, check: { ...check, state: 'stale', notes: ['You changed one word after the check.'] } }, orbit: 'done' },
  ]
  return <ul className="orb-trust">{states.map((s) => <li key={s.name}><Orbit state={s.orbit} size={84} label="" /><Standing run={s.run} /></li>)}</ul>
}

export function History() {
  const live = useRuntime(() => scripted(LEASE, { ahead: LEASE.beats.length }))
  const run = useRun(live)
  return <Letter run={run} runtime={live} />
}

export function Bill() {
  const [run] = useSample()
  return <div className="orb-bill"><Spend run={run} /><Crew run={run} /></div>
}

export function Memory() {
  const [run, runtime] = useSample()
  return <Notes run={run} runtime={runtime} />
}

export function Broken() {
  const live = useRuntime(() => still([...PLAYED, { type: 'state', state: 'interrupted', halt: { cause: 'connection', reason: 'The connection dropped', kept: '4 finished steps are kept', notDone: 'Nothing will be sent twice', unknown: 'Whether the letter was handed in' } }], PARTIES, LEASE.limit))
  const run = useRun(live)
  const [asked, ask] = useState(false)
  if (asked) {
    return (
      <div className="orb-halted">
        <p className="orb-title" role="status">The post office has the letter. It was handed in once.</p>
        <p className="orb-text">The desk asked by receipt number, so it did not have to send anything again to find out.</p>
        <div className="orb-approval-act"><Button tone="line" onClick={() => ask(false)}>Show the break again</Button></div>
      </div>
    )
  }
  return <Halted run={run} runtime={{ ...live, resume: () => ask(true) }} />
}
