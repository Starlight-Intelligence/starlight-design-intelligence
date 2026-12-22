'use client'

import { LEASE } from '../../../content/lease'
import { Findings } from '../../../kit/ax/Findings'
import { scripted } from '../../../kit/ax/scripted'
import { useRun, useRuntime } from '../../../kit/ax/use-run'

export default function Demo() {
  const run = useRun(useRuntime(() => scripted(LEASE, { ahead: LEASE.beats.length })))
  return <Findings run={run} />
}
