'use client'

import { useId, useState } from 'react'
import { Button } from '../ui/Button'

export type Finding = { id: string; text: string; how: string; at: string[] }
export type Page = { title: string; note: string; clauses: { id: string; n?: string; text: string }[]; foot: string }

/** Choose a finding and the page lights up at the passage it rests on. */
export function Passage({ findings, page }: { findings: Finding[]; page: Page }) {
  const id = useId()
  const [at, setAt] = useState(0)
  const now = findings[at]!
  // Numbered clauses are terms and definitions. A letter is only paragraphs.
  const numbered = page.clauses.some((c) => c.n)
  const lit = (clause: string) => now.at.includes(clause) || undefined
  const line = (c: Page['clauses'][number]) => (lit(c.id) ? <mark key={now.id}>{c.text}</mark> : c.text)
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
      <article id={id} className="orb-paper" aria-label={page.title} data-prose={numbered ? undefined : ""}>
        <header><h3>{page.title}</h3><p>{page.note}</p></header>
        {numbered
          ? <dl>{page.clauses.map((c) => <div key={c.id} data-lit={lit(c.id)}><dt>{c.n}</dt><dd>{line(c)}</dd></div>)}</dl>
          : <div>{page.clauses.map((c) => <p key={c.id} data-lit={lit(c.id)}>{line(c)}</p>)}</div>}
        <footer>{page.foot}</footer>
      </article>
    </div>
  )
}
