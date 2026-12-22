export type Draft = { title: string; stage: string; done: number; total: number; unit: string; updated: string }

/** Honest progress. Every bar shows the count behind it and the day it was last changed. */
export function DraftProgress({ drafts }: { drafts: Draft[] }) {
  return (
    <ul className="wg-drafts">
      {drafts.map((d) => {
        const pct = Math.min(100, Math.round((d.done / d.total) * 100))
        const id = `draft-${d.title.replace(/\W+/g, '-').toLowerCase()}`
        return (
          <li key={d.title}>
            <p id={id}><strong>{d.title}</strong><span>{d.stage}</span></p>
            <progress value={d.done} max={d.total} aria-labelledby={id}>{pct}%</progress>
            <p className="wg-note">{d.done.toLocaleString('en')} of {d.total.toLocaleString('en')} {d.unit}, updated {d.updated}</p>
          </li>
        )
      })}
    </ul>
  )
}
