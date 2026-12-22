'use client'

import { useEffect, useRef } from 'react'
import { LEASE } from '../../content/lease'
import { Desk } from '../../kit/ax/Desk'
import { scripted } from '../../kit/ax/scripted'
import { useRun, useRuntime } from '../../kit/ax/use-run'
import { Button } from '../../kit/ui/Button'

/** Starts when it is first seen. Everything after that is up to the person watching. */
export function LiveRun() {
  const runtime = useRuntime(() => scripted(LEASE))
  const run = useRun(runtime)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      seen.disconnect()
      if (runtime.get().state === 'ready') runtime.begin(LEASE.question)
    }, { threshold: 0.3 })
    seen.observe(box.current!)
    return () => seen.disconnect()
  }, [runtime])

  const live = run.state === 'working' || run.state === 'checking'
  return (
    <div className="orb-live" ref={box}>
      <Desk run={run} runtime={runtime} />
      <div className="orb-row orb-live-foot">
        <Button tone="quiet" size="small" disabled={!live} onClick={runtime.lose}>Cut the connection</Button>
        <Button tone="quiet" size="small" disabled={run.state === 'ready'} onClick={() => runtime.begin(LEASE.question)}>Start again</Button>
        <p className="orb-note">A made-up case with real arithmetic. No model is called and nothing is sent.</p>
      </div>
    </div>
  )
}
