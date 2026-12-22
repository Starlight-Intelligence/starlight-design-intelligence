'use client'

import { LEASE } from '../../../content/lease'
import { scripted } from '../../../kit/ax/scripted'
import { Crew, Steps } from '../../../kit/ax/Steps'
import { useRun, useRuntime } from '../../../kit/ax/use-run'

export default function Demo() {
  const run = useRun(useRuntime(() => scripted(LEASE, { ahead: 4 })))
  return <div className="orb-hand"><Steps run={run} /><Crew run={run} /></div>
}
