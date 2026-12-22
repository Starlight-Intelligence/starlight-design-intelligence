'use client'
import { useRef, useState } from 'react'
import { getWorldAgent } from './bridge'

type Step = { ref: string; action: string; args?: unknown[] }
export type AgentMove = { say: string; step: Step }

/**
 * Plays fixed steps through the real bridge, slow enough to follow. No AI model runs here.
 * It says what it will change first, and can put every setting back.
 */
export function AgentDemo({ request, moves, changes, asker = 'A reader' }: { request: string; moves: AgentMove[]; changes: string; asker?: string }) {
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [before, setBefore] = useState<Step[]>([])
  const running = useRef(false)
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
  const attempt = async (step: Step) => {
    // A step can wait for the page to load what the step before it asked for.
    for (let i = 0; i < 8; i++) {
      if ((await getWorldAgent().act({ steps: [step] })).ok) return true
      await wait(400)
    }
    return false
  }
  const run = async () => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setLog([])
    const say = (line: string) => setLog((l) => [...l, line])
    try {
      const page = getWorldAgent().snapshot()
      if (!before.length) {
        setBefore(moves.flatMap(({ step }) => {
          const now = page.find((c) => c.label === step.ref)?.value
          return step.action === 'setValue' && now !== undefined ? [{ ...step, args: [now] }] : []
        }))
      }
      say(`Reads the page and finds ${page.length} controls.`)
      for (const { say: line, step } of moves) {
        await wait(700)
        const ok = await attempt(step)
        say(ok ? line : 'Stops, because the page did not allow that step.')
        if (!ok) break
      }
    } finally {
      running.current = false
      setBusy(false)
    }
  }
  const undo = async () => {
    let back = true
    for (const step of before) back = (await attempt(step)) && back
    setLog([back ? 'Your settings are back as they were.' : 'Something would not go back. Check the settings above.'])
    setBefore([])
  }
  return (
    <aside className="wg-agent" aria-label="Agent demonstration">
      <p className="wg-agent-ask">{asker} asks their assistant: “{request}”</p>
      <p>{changes}</p>
      <div className="wg-actions">
        <button type="button" className="wg-button" onClick={() => void run()} disabled={busy}>{busy ? 'Working' : 'Watch it use this page'}</button>
        {before.length > 0 && !busy ? <button type="button" className="wg-button" data-kind="quiet" onClick={() => void undo()}>Put it back</button> : null}
      </div>
      <ol aria-live="polite">{log.map((l, i) => <li key={i}>{l}</li>)}</ol>
      <p className="wg-note">The steps are fixed for this demo. The calls to the page are real.</p>
    </aside>
  )
}
