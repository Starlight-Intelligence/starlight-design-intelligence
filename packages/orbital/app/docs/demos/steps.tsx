'use client'

import { useRef } from 'react'
import { LEASE } from '../../../content/lease'
import { scripted } from '../../../kit/ax/scripted'
import { Crew, Steps } from '../../../kit/ax/Steps'
import { useRun, useRuntime, useSight } from '../../../kit/ax/use-run'

export default function Demo() {
  const runtime = useRuntime(() => scripted(LEASE, { ahead: 4, held: true }))
  const run = useRun(runtime)
  const box = useRef<HTMLDivElement>(null)
  useSight(box, runtime.resume)
  return <div className="orb-hand" ref={box}><Steps run={run} /><Crew run={run} /></div>
}
