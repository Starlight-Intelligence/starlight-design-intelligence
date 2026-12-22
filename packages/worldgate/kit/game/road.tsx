'use client'
import type { ReactNode } from 'react'
import { useLaunch } from './phase'

export type Stop = { when: string; what: string; note: string; /** Shown once this stop is the current one. */ now?: string }

/** The road to launch. The current phase decides which stops are behind you. */
export function LaunchRoad({ stops }: { stops: Stop[] }) {
  const { phase } = useLaunch()
  const at = phase.stop ?? 0
  return (
    <ol className="road">
      {stops.map((s, i) => (
        <li key={s.what} data-state={i < at ? 'done' : i === at ? 'now' : 'next'}>
          <p>{s.when}</p><h3>{s.what}</h3><p>{i === at && s.now ? s.now : s.note}</p>
          <p className="wg-note">{i < at ? 'Finished' : i === at ? 'Happening now' : 'Still to come'}</p>
        </li>
      ))}
    </ol>
  )
}

/** Shows its children only in the phases you name. */
export function InPhase({ phases, children }: { phases: string[]; children: ReactNode }) {
  return phases.includes(useLaunch().phase.id) ? children : null
}
