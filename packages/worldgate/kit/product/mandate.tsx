'use client'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { useState } from 'react'

export type Duty = { id: string; name: string; about: string; start: Level; locked?: boolean }
type Level = 'never' | 'ask' | 'alone'
const LEVELS: { value: Level; label: string }[] = [{ value: 'never', label: 'Never' }, { value: 'ask', label: 'Ask me' }, { value: 'alone', label: 'Go ahead' }]

/** The buyer decides how much the agent may do, and reads it back in plain words. */
export function Mandate({ duties, agent }: { duties: Duty[]; agent: string }) {
  const [levels, setLevels] = useState<Record<string, Level>>(() => Object.fromEntries(duties.map((d) => [d.id, d.start])))
  const names = (l: Level) => duties.filter((d) => levels[d.id] === l).map((d) => d.name.toLowerCase())
  const list = (n: string[]) => new Intl.ListFormat('en', { type: 'conjunction' }).format(n)
  const [alone, ask, never] = [names('alone'), names('ask'), names('never')]
  return (
    <section className="wg-mandate" aria-label={`What ${agent} may do`}>
      <ul>
        {duties.map((d) => (
          <li key={d.id}>
            <div><strong>{d.name}</strong><p>{d.about}</p></div>
            {d.locked ? <p className="wg-locked">Always asks. This one cannot be changed.</p> : (
              <SegmentedControl className="wg-segments" aria-label={d.name} value={levels[d.id]} onValueChange={(v) => v && setLevels((l) => ({ ...l, [d.id]: v as Level }))}>
                {LEVELS.map((l) => <SegmentedControlItem key={l.value} value={l.value}>{l.label}</SegmentedControlItem>)}
              </SegmentedControl>
            )}
          </li>
        ))}
      </ul>
      <p className="wg-mandate-read" aria-live="polite">
        {alone.length ? `${agent} may ${list(alone)} without waking you. ` : `${agent} will do nothing without waking you. `}
        {ask.length ? `It asks before it may ${list(ask)}. ` : ''}
        {never.length ? `It will never ${list(never)}.` : ''}
      </p>
    </section>
  )
}
