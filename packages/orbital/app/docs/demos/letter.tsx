'use client'

import { LEASE } from '../../../content/lease'
import { Letter, Notes } from '../../../kit/ax/Letter'
import { scripted } from '../../../kit/ax/scripted'
import { useRun, useRuntime } from '../../../kit/ax/use-run'

export default function Demo() {
  const runtime = useRuntime(() => scripted(LEASE, { ahead: LEASE.beats.length }))
  const run = useRun(runtime)
  return <div className="orb-hand"><Letter run={run} runtime={runtime} /><Notes run={run} runtime={runtime} /></div>
}
