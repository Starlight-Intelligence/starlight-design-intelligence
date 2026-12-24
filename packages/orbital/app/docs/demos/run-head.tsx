'use client'

import { useRef } from 'react'
import { LEASE } from '../../../content/lease'
import { RunHead, Spend } from '../../../kit/ax/RunHead'
import { scripted } from '../../../kit/ax/scripted'
import { useRun, useRuntime, useSight } from '../../../kit/ax/use-run'
import { Button } from '../../../kit/ui/Button'

export default function Demo() {
  const runtime = useRuntime(() => scripted(LEASE, { ahead: 3, held: true }))
  const run = useRun(runtime)
  const box = useRef<HTMLDivElement>(null)
  useSight(box, runtime.resume)
  return (
    <div className="orb-hand" ref={box}>
      <RunHead run={run} runtime={runtime} />
      <Spend run={run} />
      <div className="orb-row">
        <Button tone="quiet" size="small" onClick={() => runtime.begin(LEASE.question)}>Start again</Button>
        <Button tone="quiet" size="small" onClick={runtime.lose}>Pull the plug</Button>
      </div>
    </div>
  )
}
