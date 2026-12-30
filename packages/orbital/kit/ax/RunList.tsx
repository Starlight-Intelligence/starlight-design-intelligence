'use client'

import { Orbit } from '../identity/Orbit'
import { Button } from '../ui/Button'
import { describe, type Run } from './contracts'
import { orbitOf } from './RunHead'

export type Listed = { id: string; title: string; when: string; run: Run; progress?: number }

/** Sorted by who has to act, never by time alone: what waits for a person comes first. */
const PLACE = (run: Run) => (run.state === 'needs-you' || run.state === 'interrupted' || run.state === 'failed' || run.halt?.cause === 'limit' ? 0 : run.state === 'done' || run.state === 'stopped' ? 2 : 1)
const TITLES = ['Waiting for you', 'Working', 'Finished']

export function RunList({ runs, current, onOpen }: { runs: Listed[]; current?: string; onOpen: (id: string) => void }) {
  return (
    <div className="orb-runs">
      {TITLES.map((title, place) => {
        const here = runs.filter((r) => PLACE(r.run) === place)
        return here.length > 0 && (
          <section key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>
              {here.map((r) => (
                <li key={r.id}>
                  <Button tone="quiet" className="orb-runs-item" aria-current={r.id === current || undefined} aria-label={`${r.title} ${describe(r.run)}`} onClick={() => onOpen(r.id)}>
                    <Orbit state={orbitOf(r.run)} progress={r.progress} size={38} label="" />
                    <span>{r.title}</span>
                    <small>{r.when}</small>
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
