'use client'

import { LEASE } from '../../../content/lease'
import { RunHead, Spend } from '../../../kit/ax/RunHead'
import { scripted } from '../../../kit/ax/scripted'
import { useRun, useRuntime } from '../../../kit/ax/use-run'
import { Button } from '../../../kit/ui/Button'

export default function Demo() {
  const runtime = useRuntime(() => scripted(LEASE, { ahead: 3 }))
  const run = useRun(runtime)
  return (
    <div className="orb-hand">
      <RunHead run={run} runtime={runtime} />
      <Spend run={run} />
      <div className="orb-row">
        <Button tone="quiet" size="small" onClick={() => runtime.begin(LEASE.question)}>Start again</Button>
        <Button tone="quiet" size="small" onClick={runtime.lose}>Cut the connection</Button>
      </div>
    </div>
  )
}
