'use client'
import { useRef, useState } from 'react'
import { getAgent } from '@/components/agent-ready'

export type Move = { say: string; step: { ref: string; action: string; args?: unknown[] } }

/** Plays a fixed script through the real bridge, slowed down so a person can follow. No AI model runs here. */
export function AgentDock({ request, moves }: { request: string; moves: () => Move[] }) {
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const running = useRef(false)
  const say = (line: string) => setLog((l) => [...l, line])
  const run = async () => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setLog([])
    const agent = getAgent()
    say(`Reads the page and finds ${agent.snapshot().length} controls.`)
    for (const { say: line, step } of moves()) {
      await new Promise((r) => setTimeout(r, 550))
      say(line)
      const result = await agent.act({ steps: [step] })
      if (!result.ok) {
        say('Stops here, because the page did not allow it.')
        break
      }
    }
    running.current = false
    setBusy(false)
  }
  return (
    <aside className="dock" aria-label="Agent demonstration">
      <p><b>Ask an agent</b> “{request}”</p>
      <button type="button" onClick={run} disabled={busy}>{busy ? 'Working' : 'Let the agent do it'}</button>
      <ol aria-live="polite">{log.map((l, i) => <li key={i}>{l}</li>)}</ol>
      <small>A fixed script plays the agent. Its calls to the page are real.</small>
    </aside>
  )
}
