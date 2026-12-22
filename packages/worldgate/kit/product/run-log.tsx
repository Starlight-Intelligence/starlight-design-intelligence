'use client'
import { useEffect, useRef, useState } from 'react'
import { Sigil, type SigilName } from '../brand/sigil'

export type RunStep = { at: string; did: string; detail: string; sigil: SigilName; kind?: 'alone' | 'asked' | 'refused'; evidence?: string }

const KIND = { alone: 'Did it alone', asked: 'Asked first', refused: 'Left it alone' }

/** What an agent did, in order, with the evidence for each step. */
export function RunLog({ steps, title, summary }: { steps: RunStep[]; title: string; summary: string }) {
  const [shown, setShown] = useState(steps.length)
  const [playing, setPlaying] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    if (!playing) return
    if (shown >= steps.length) {
      setPlaying(false)
      return
    }
    timer.current = setTimeout(() => setShown((s) => s + 1), 900)
    return () => clearTimeout(timer.current)
  }, [playing, shown, steps.length])
  return (
    <section className="wg-run" aria-label={title}>
      <header>
        <div><h3>{title}</h3><p>{summary}</p></div>
        <button type="button" className="wg-button" data-kind="quiet" onClick={() => { if (playing) setPlaying(false); else { setShown(0); setPlaying(true) } }}>{playing ? 'Stop' : 'Replay the night'}</button>
      </header>
      <ol>
        {steps.slice(0, shown).map((s) => (
          <li key={s.at + s.did} data-kind={s.kind ?? 'alone'}>
            <time>{s.at}</time>
            <Sigil name={s.sigil} />
            <div>
              <p><strong>{s.did}</strong> <span className="wg-kind">{KIND[s.kind ?? 'alone']}</span></p>
              <p>{s.detail}</p>
              {s.evidence ? <details><summary>Evidence</summary><pre>{s.evidence}</pre></details> : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
