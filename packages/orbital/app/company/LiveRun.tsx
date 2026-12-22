'use client'

import { useEffect, useRef } from 'react'
import { LEASE } from '../../content/lease'
import { Desk } from '../../kit/ax/Desk'
import { scripted } from '../../kit/ax/scripted'
import { useRun, useRuntime } from '../../kit/ax/use-run'
import { Button } from '../../kit/ui/Button'

/** Starts when it is first seen, or when the page says so. Everything after that is up to the person watching. */
export function LiveRun({ go, heads, ahead = 0 }: { go?: boolean; heads?: readonly [string, string, string]; /** Steps already done when it starts, so people arrive in the middle of the work. */ ahead?: number }) {
  const runtime = useRuntime(() => scripted(LEASE, { ahead, held: true }))
  const run = useRun(runtime)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const start = () => { if (ahead) runtime.resume(); else if (runtime.get().state === 'ready') runtime.begin(LEASE.question) }
    if (go !== undefined) { if (go) start(); return }
    const seen = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      seen.disconnect()
      start()
    }, { threshold: 0.3 })
    seen.observe(box.current!)
    return () => seen.disconnect()
  }, [runtime, go, ahead])

  const live = run.state === 'working' || run.state === 'checking'
  return (
    <div className="orb-live" ref={box}>
      <Desk run={run} runtime={runtime} heads={heads} />
      <div className="orb-row orb-live-foot">
        <Button tone="quiet" size="small" disabled={!live} onClick={runtime.lose}>Pull the plug</Button>
        <Button tone="quiet" size="small" disabled={run.state === 'ready'} onClick={() => runtime.begin(LEASE.question)}>Start again</Button>
        <p className="orb-note">A made-up case with real arithmetic. No model is called and nothing is sent.</p>
      </div>
    </div>
  )
}
