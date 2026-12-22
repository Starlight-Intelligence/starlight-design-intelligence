'use client'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { createContext, type ReactNode, use, useState } from 'react'

export type Phase = { id: string; name: string; headline: string; action: { label: string; href: string }; second?: { label: string; href: string }; note: string; /** Which stop on the road this phase has reached. */ stop?: number }

const Ctx = createContext<{ phase: Phase; phases: Phase[]; setId: (id: string) => void } | null>(null)

/** `current` sets the phase. The buttons, the road and anything inside InPhase follow it. */
export function LaunchProvider({ phases, current, children }: { phases: Phase[]; current: string; children: ReactNode }) {
  const [id, setId] = useState(current)
  const phase = phases.find((p) => p.id === id) ?? phases[0]!
  return <Ctx value={{ phase, phases, setId }}>{children}</Ctx>
}

export function useLaunch() {
  const value = use(Ctx)
  if (!value) throw new Error('Put this inside <LaunchProvider>.')
  return value
}

export function LaunchActions() {
  const { phase } = useLaunch()
  return (
    <div className="wg-launch" key={phase.id}>
      <p className="wg-launch-line">{phase.headline}</p>
      <div className="wg-actions">
        <a className="wg-button" href={phase.action.href}>{phase.action.label}</a>
        {phase.second ? <a className="wg-button" data-kind="quiet" href={phase.second.href}>{phase.second.label}</a> : null}
      </div>
      <p className="wg-note">{phase.note}</p>
    </div>
  )
}

/** Shown in the demo so a buyer can see every phase. Remove it from a live site. */
export function PhasePreview() {
  const { phase, phases, setId } = useLaunch()
  return (
    <div className="wg-progress">
      <p>Preview this site at</p>
      <SegmentedControl className="wg-segments" aria-label="Launch phase" value={phase.id} onValueChange={(v) => v && setId(v)}>
        {phases.map((p) => <SegmentedControlItem key={p.id} value={p.id}>{p.name}</SegmentedControlItem>)}
      </SegmentedControl>
    </div>
  )
}
