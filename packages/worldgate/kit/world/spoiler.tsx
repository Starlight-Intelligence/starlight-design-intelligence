'use client'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from 'react'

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
 * Hides its children until the reader has got that far. Children passed in directly are still in the
 * page data. Give it `load` instead and the words stay on your server until somebody asks for them.
 */
export function Spoiler({ after, children, load }: { after: number; children: ReactNode; load?: () => Promise<string> }) {
  const { level, steps } = useProgress()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [failed, setFailed] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (open) box.current?.focus() }, [open])
  const reveal = async () => {
    setFailed(false)
    try {
      if (load) setText(await load())
      setOpen(true)
    } catch {
      setFailed(true)
    }
  }
  if (level >= after || open) return <div className="wg-revealed" ref={box} tabIndex={-1}>{text && level < after ? <p>{text}</p> : children}</div>
  return (
    <div className="wg-hidden">
      <p>Hidden until you finish {steps[after]}.</p>
      <button type="button" className="wg-link" onClick={() => void reveal()}>{failed ? 'It did not load. Try again' : 'Show it anyway'}</button>
    </div>
  )
}
