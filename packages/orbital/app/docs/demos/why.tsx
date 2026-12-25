'use client'

import { PUBLISH } from '../../../content/release'
import { Approval, Receipt } from '../../../kit/ax/Approval'
import { openRequest } from '../../../kit/ax/contracts'
import { scripted } from '../../../kit/ax/scripted'
import { useRun, useRuntime } from '../../../kit/ax/use-run'

export default function Demo() {
  const runtime = useRuntime(() => scripted(PUBLISH, { ahead: 1 }))
  const run = useRun(runtime)
  const request = openRequest(run)
  const last = run.requests.at(-1)
  return (
    <div className="orb-hand">
      {request && <Approval request={request} run={run} runtime={runtime} />}
      {run.receipts.map((r) => <Receipt key={r.reference} receipt={r} />)}
      {last?.state === 'declined' && <p role="status">You said no.{last.because && ` The agent was told: ${last.because}.`} Nothing went online.</p>}
    </div>
  )
}
