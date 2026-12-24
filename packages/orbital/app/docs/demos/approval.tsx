'use client'

import { LEASE } from '../../../content/lease'
import { Approval, Receipt } from '../../../kit/ax/Approval'
import { describe, openRequest } from '../../../kit/ax/contracts'
import { scripted } from '../../../kit/ax/scripted'
import { useRun, useRuntime } from '../../../kit/ax/use-run'

export default function Demo() {
  const runtime = useRuntime(() => scripted(LEASE, { ahead: LEASE.beats.length }))
  const run = useRun(runtime)
  const request = openRequest(run)
  return (
    <div className="orb-hand">
      {request && <Approval request={request} run={run} runtime={runtime} />}
      {run.receipts.map((r) => <Receipt key={r.reference} receipt={r} />)}
      {!request && <p role="status">{describe(run)}</p>}
    </div>
  )
}
