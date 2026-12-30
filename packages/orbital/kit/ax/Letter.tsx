'use client'

import { Textarea } from '@ui-sdk/react/textarea'
import { useMemo, useState } from 'react'
import { Button } from '../ui/Button'
import type { Run, Runtime } from './contracts'

/** Word by word, what is new in `after`. Enough for a page of prose, with nothing to install. */
export function changes(before: string, after: string): { text: string; fresh: boolean }[] {
  const a = before.split(/(\s+)/), b = after.split(/(\s+)/)
  const table = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) table[i]![j] = a[i] === b[j] ? table[i + 1]![j + 1]! + 1 : Math.max(table[i + 1]![j]!, table[i]![j + 1]!)
  const out: { text: string; fresh: boolean }[] = []
  let i = 0
  for (let j = 0; j < b.length; ) {
    const same = i < a.length && a[i] === b[j]
    if (!same && i < a.length && table[i + 1]![j]! >= table[i]![j + 1]!) { i++; continue }
    const last = out.at(-1)
    if (last && last.fresh === !same) last.text += b[j]
    else out.push({ text: b[j]!, fresh: !same })
    if (same) i++
    j++
  }
  return out
}

/** What changed between two texts, in one short sentence. */
export function whatChanged(before: string, after: string): string {
  const fresh = (from: string, to: string) => changes(from, to).filter((c) => c.fresh && c.text.trim()).map((c) => c.text.trim().replace(/[.,;:!?]+$/, ''))
  const came = fresh(before, after), went = fresh(after, before)
  const short = (text: string) => (text.length > 40 ? `${text.slice(0, 38).trimEnd()}…` : text)
  if (came.length === 1 && went.length === 1 && came[0] && went[0] && came[0] !== went[0]) return `“${short(went[0])}” became “${short(came[0])}”.`
  if (came.length + went.length > 2) return 'More than one thing changed.'
  if (came[0] && !went.length) return `“${short(came[0])}” was added.`
  if (went[0] && !came.length) return `“${short(went[0])}” was taken out.`
  return 'The text changed.'
}

/** The thing being made. Every version keeps its author, and a change by you is a version too. */
export function Letter({ run, runtime, locked }: { run: Run; runtime: Runtime; locked?: boolean }) {
  const versions = run.draft?.versions ?? []
  const [picked, pick] = useState<string>()
  const [writing, write] = useState<string>()
  const at = Math.max(0, picked ? versions.findIndex((v) => v.id === picked) : versions.length - 1)
  const shown = versions[at]
  const before = versions[at - 1]
  const parts = useMemo(() => (shown && before ? changes(before.body, shown.body) : null), [shown, before])
  if (!run.draft || !shown) return null
  return (
    <article className="orb-letter" aria-label={run.draft.title}>
      <header>
        <h3>{run.draft.title}</h3>
        <div role="group" aria-label="Versions">
          {versions.map((v) => <Button key={v.id} tone="quiet" size="small" aria-pressed={v.id === shown.id} onClick={() => { pick(v.id); write(undefined) }}>{v.label}</Button>)}
        </div>
      </header>
      {writing === undefined
        ? <div className="orb-letter-body">{parts ? parts.map((p, n) => (p.fresh && p.text.trim() ? <ins key={n}>{p.text}</ins> : p.text)) : shown.body}</div>
        : <Textarea className="orb-letter-body" aria-label={`Text of ${run.draft.title.toLowerCase()}`} value={writing} onValueChange={(value: string) => write(value)} />}
      <footer>
        <p className="orb-note">{shown.by}, {shown.at.toLowerCase()}</p>
        {!locked && (writing === undefined
          ? <Button tone="line" size="small" onClick={() => { pick(undefined); write(versions.at(-1)!.body) }}>Change the text</Button>
          : <>
              <Button tone="quiet" size="small" onClick={() => write(undefined)}>Discard</Button>
              <Button size="small" onClick={() => { runtime.edit(writing); write(undefined); pick(undefined) }}>Keep this version</Button>
            </>)}
      </footer>
    </article>
  )
}

/** What it remembers, who said it, and a way to take it back. */
export function Notes({ run, runtime }: { run: Run; runtime: Runtime }) {
  if (!run.memory.length) return <p className="orb-note">It remembers nothing here yet.</p>
  return (
    <ul className="orb-notes">
      {run.memory.map((m) => (
        <li key={m.id}>
          <p>{m.text}</p>
          <p className="orb-note">{m.from}, {m.learned}. {m.used ? `Used ${m.used} times` : 'Not used yet'}</p>
          <Button tone="quiet" size="small" aria-label={`Forget: ${m.text}`} onClick={() => runtime.forget(m.id)}>Forget</Button>
        </li>
      ))}
    </ul>
  )
}
