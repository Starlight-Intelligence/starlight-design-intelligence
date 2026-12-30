'use client'

import { useId, type ReactNode } from 'react'
import { Approval, Receipt } from './Approval'
import { openRequest, version, type Run, type Runtime } from './contracts'
import { Findings } from './Findings'
import { Halted } from './Halted'
import { Outcome } from './outcome'
import { RunHead, Spend } from './RunHead'
import { Steps } from './Steps'

type Props = {
  run: Run
  runtime: Runtime
  /** Headings over the three columns, for a page that has to explain itself. Without them the columns are named for screen readers only. */
  heads?: readonly [string, string, string]
  quiet?: string
  children?: ReactNode
}
const NAMES = ['What is happening', 'What it found', 'What needs you'] as const

/** One question on one sheet: what is happening, what it found, and the part that waits for a person. */
export function Desk({ run, runtime, heads, quiet = 'Nothing needs you yet. You will be asked before anything is sent, signed or paid.', children }: Props) {
  const id = useId()
  const request = openRequest(run)
  const last = run.requests.at(-1)
  const column = (i: 0 | 1 | 2) => heads ? { 'aria-labelledby': `${id}${i}` } : { 'aria-label': NAMES[i] }
  const head = (i: 0 | 1 | 2) => heads && <h3 id={`${id}${i}`} className="orb-head">{heads[i]}</h3>
  return (
    <div className="orb-desk" data-state={run.state}>
      <div className="orb-desk-top">
        <RunHead run={run} runtime={runtime} />
        <Spend run={run} />
      </div>
      <div className="orb-desk-body">
        <section {...column(0)}>{head(0)}<Steps run={run} /></section>
        <section {...column(1)}>{head(1)}<Findings run={run} /></section>
        <section {...column(2)}>
          {head(2)}
          {run.halt
            ? <Halted run={run} runtime={runtime} />
            : request
              ? (
                <>
                  <Approval request={request} run={run} runtime={runtime} className="orb-glass" />
                  {run.receipts.map((r) => <Receipt key={r.reference} folded receipt={r} ended={run.ended?.[r.reference]} />)}
                </>
              )
              : run.receipts.length
                ? run.receipts.map((r) => <Receipt key={r.reference} receipt={r} ended={run.ended?.[r.reference]} />)
                : <Outcome className="orb-desk-quiet">{last?.state === 'declined' ? `You said not now. ${last.ifNot}` : last?.state === 'approved' ? `You said yes to version ${version(last.print)}. It is under way.` : run.state === 'done' ? 'Nothing is waiting for you.' : quiet}</Outcome>}
          {children}
        </section>
      </div>
    </div>
  )
}
