'use client'
import { useRef, useState } from 'react'
import { getWorldAgent } from './bridge'

export type AgentMove = { say: string; step: { ref: string; action: string; args?: unknown[] } }

/** Plays fixed steps through the real bridge, slow enough to follow. No AI model runs here. */
export function AgentDemo({ request, moves, asker = 'A reader' }: { request: string; moves: AgentMove[]; asker?: string }) {
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const running = useRef(false)
  const run = async () => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setLog([])
    const say = (line: string) => setLog((l) => [...l, line])
    try {
      const agent = getWorldAgent()
      say(`Reads the page and finds ${agent.snapshot().length} controls.`)
      for (const { say: line, step } of moves) {
        await new Promise((r) => setTimeout(r, 700))
        const result = await agent.act({ steps: [step] })
        say(result.ok ? line : 'Stops, because the page did not allow that step.')
        if (!result.ok) break
      }
    } finally {
      running.current = false
      setBusy(false)
    }
  }
  return (
    <aside className="wg-agent" aria-label="Agent demonstration">
      <p className="wg-agent-ask">{asker} asks their assistant: “{request}”</p>
      <button type="button" className="wg-button" onClick={run} disabled={busy}>{busy ? 'Working' : 'Watch it use this page'}</button>
      <ol aria-live="polite">{log.map((l, i) => <li key={i}>{l}</li>)}</ol>
      <p className="wg-note">The steps are fixed for this demo. The calls to the page are real.</p>
    </aside>
  )
}
