'use client'

import { useId, useState } from 'react'
import { Button } from '../ui/Button'

export type Finding = { id: string; text: string; how: string; at: string[] }
export type Page = { title: string; note: string; clauses: { id: string; n: string; text: string }[]; foot: string }

/** Choose a finding and the page lights up at the passage it rests on. */
export function Passage({ findings, page }: { findings: Finding[]; page: Page }) {
  const id = useId()
  const [at, setAt] = useState(0)
  const now = findings[at]!
  return (
    <div className="orb-passage">
      <ul>
        {findings.map((f, i) => (
          <li key={f.id}>
            <Button tone="quiet" className="orb-passage-pick" aria-pressed={i === at} aria-controls={id} onClick={() => setAt(i)}>
              <span>{f.text}</span>
              <small>{f.how}</small>
            </Button>
          </li>
        ))}
      </ul>
      <article id={id} className="orb-paper" aria-label={page.title}>
        <header><h3>{page.title}</h3><p>{page.note}</p></header>
        <dl>
          {page.clauses.map((c) => (
            <div key={c.id} data-lit={now.at.includes(c.id) || undefined}>
              <dt>{c.n}</dt>
              <dd>{now.at.includes(c.id) ? <mark key={now.id}>{c.text}</mark> : c.text}</dd>
            </div>
          ))}
        </dl>
        <footer>{page.foot}</footer>
      </article>
    </div>
  )
}
