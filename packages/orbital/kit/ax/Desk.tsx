'use client'

import type { ReactNode } from 'react'
import { Approval, Receipt } from './Approval'
import { openRequest, type Run, type Runtime } from './contracts'
import { Findings } from './Findings'
import { Halted } from './Halted'
import { RunHead, Spend } from './RunHead'
import { Steps } from './Steps'

type Props = { run: Run; runtime: Runtime; quiet?: string; children?: ReactNode }

/** One question on one sheet: what is happening, what it found, and the part that waits for a person. */
export function Desk({ run, runtime, quiet = 'Nothing needs you yet. You will be asked before anything is sent, signed or paid.', children }: Props) {
  const request = openRequest(run)
  return (
    <div className="orb-desk" data-state={run.state}>
      <div className="orb-desk-top">
        <RunHead run={run} runtime={runtime} />
        <Spend run={run} />
      </div>
      <div className="orb-desk-body">
        <section aria-label="What is happening"><Steps run={run} /></section>
        <section aria-label="What it found"><Findings run={run} /></section>
        <section aria-label="What needs you">
          {run.halt
            ? <Halted run={run} runtime={runtime} />
            : request
              ? <Approval key={request.id} request={request} run={run} runtime={runtime} className="orb-glass" />
              : run.receipts.length
                ? run.receipts.map((r) => <Receipt key={r.reference} receipt={r} />)
                : <p className="orb-desk-quiet">{run.state === 'done' ? 'You said not now, so nothing was sent. The letter is still here.' : quiet}</p>}
          {children}
        </section>
      </div>
    </div>
  )
}
