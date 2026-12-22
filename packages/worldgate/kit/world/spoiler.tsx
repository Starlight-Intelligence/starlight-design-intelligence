'use client'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useState } from 'react'

type Progress = { level: number; setLevel: (n: number) => void; steps: string[] }
const Ctx = createContext<Progress | null>(null)

/** `steps[0]` is a newcomer. Each later step is a finished book, season or chapter. */
export function ProgressProvider({ steps, storageKey = 'wg-progress', children }: { steps: string[]; storageKey?: string; children: ReactNode }) {
  const [level, set] = useState(0)
  useEffect(() => {
    const saved = Number(localStorage.getItem(storageKey))
    if (saved > 0 && saved < steps.length) set(saved)
  }, [storageKey, steps.length])
  const setLevel = useCallback((n: number) => {
    set(n)
    localStorage.setItem(storageKey, String(n))
  }, [storageKey])
  const value = useMemo(() => ({ level, setLevel, steps }), [level, setLevel, steps])
  return <Ctx value={value}>{children}</Ctx>
}

export function useProgress(): Progress {
  const value = use(Ctx)
  if (!value) throw new Error('Put this inside <ProgressProvider>.')
  return value
}

export function ProgressControl({ label = 'How far have you read?' }: { label?: string }) {
  const { level, setLevel, steps } = useProgress()
  return (
    <div className="wg-progress">
      <p id="wg-progress-label">{label}</p>
      <SegmentedControl className="wg-segments" aria-label={label} value={String(level)} onValueChange={(v) => v !== null && v !== undefined && setLevel(Number(v))}>
        {steps.map((s, i) => <SegmentedControlItem key={s} value={String(i)}>{s}</SegmentedControlItem>)}
      </SegmentedControl>
    </div>
  )
}

/**
 * Hides its children until the reader has got that far. This is a courtesy to readers, not a lock:
 * the words are still in the page data. Keep real secrets on your server.
 */
export function Spoiler({ after, children }: { after: number; children: ReactNode }) {
  const { level, steps } = useProgress()
  const [open, setOpen] = useState(false)
  if (level >= after || open) return <div className="wg-revealed">{children}</div>
  return (
    <div className="wg-hidden">
      <p>Hidden until you finish {steps[after]}.</p>
      <button type="button" className="wg-link" onClick={() => setOpen(true)}>Show it anyway</button>
    </div>
  )
}
