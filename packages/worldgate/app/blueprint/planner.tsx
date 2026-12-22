'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Blueprint } from '@/content/blueprint'

const KEY = 'wg-plan'

function asText(b: Blueprint, done: string[]) {
  return [
    `# Launch plan: ${b.name}`, b.for, `Start here: ${b.first}`, '## What to offer', ...b.offers.map((o) => `- ${o.name} (${o.price}): ${o.job}`),
    '## Pages', ...b.pages.map((p) => `- ${p.page}: ${p.job}`),
    ...b.stages.flatMap((s) => [`## ${s.when}: ${s.name}`, ...s.steps.map((t) => `- [${done.includes(t.id) ? 'x' : ' '}] ${t.do} ${t.why}`)]),
    '## Numbers to watch', ...b.numbers.map((n) => `- ${n.watch}. ${n.act}`),
  ].join('\n')
}

export function Planner({ plans }: { plans: Blueprint[] }) {
  const [id, setId] = useState(plans[0]!.id)
  const [done, setDone] = useState<string[]>([])
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
      if (Array.isArray(saved)) setDone(saved.filter((s): s is string => typeof s === 'string'))
    } catch {
      localStorage.removeItem(KEY)
    }
  }, [])
  const plan = plans.find((p) => p.id === id) ?? plans[0]!
  const all = plan.stages.flatMap((s) => s.steps)
  const count = all.filter((s) => done.includes(s.id)).length
  const toggle = (step: string) => setDone((d) => {
    const next = d.includes(step) ? d.filter((x) => x !== step) : [...d, step]
    localStorage.setItem(KEY, JSON.stringify(next))
    return next
  })
  const download = () => {
    const url = URL.createObjectURL(new Blob([asText(plan, done)], { type: 'text/markdown' }))
    Object.assign(document.createElement('a'), { href: url, download: `launch-plan-${plan.id}.md` }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="plan">
      <fieldset className="plan-pick">
        <legend>I am a</legend>
        {plans.map((p) => <label key={p.id}><input type="radio" name="plan" checked={p.id === id} onChange={() => setId(p.id)} /><span>{p.name}</span></label>)}
      </fieldset>
      <div className="stack"><p className="lede">{plan.for}</p><p><strong>Start here.</strong> {plan.first}</p></div>
      <section aria-labelledby="offers">
        <div className="head"><h2 id="offers">What to offer</h2><p>Read it from the top. Each step asks for a little more. Prices are places to start, so test them.</p></div>
        <ol className="ladder">{plan.offers.map((o) => <li key={o.name}><strong>{o.name}</strong><span>{o.price}</span><span>{o.job}</span></li>)}</ol>
      </section>
      <section aria-labelledby="pages">
        <div className="head"><h2 id="pages">One job for each page</h2></div>
        <ol className="ladder">{plan.pages.map((p) => <li key={p.page}><strong>{p.page}</strong><Link href={p.href}>See it built</Link><span>{p.job}</span></li>)}</ol>
      </section>
      <section aria-labelledby="weeks">
        <div className="head"><h2 id="weeks">What to do, and when</h2><p aria-live="polite">{count} of {all.length} done</p></div>
        <div className="tasks">
          {plan.stages.map((s) => (
            <div key={s.when}>
              <h3>{s.name}</h3><p className="wg-note">{s.when}</p>
              <ul>{s.steps.map((t) => <li key={t.id}><label><input type="checkbox" checked={done.includes(t.id)} onChange={() => toggle(t.id)} /><span>{t.do}</span><small>{t.why}</small></label></li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="numbers">
        <div className="head"><h2 id="numbers">Two numbers worth watching</h2></div>
        <dl className="qa">{plan.numbers.map((n) => <div key={n.watch}><dt>{n.watch}</dt><dd>{n.act}</dd></div>)}</dl>
      </section>
      <div className="wg-actions"><button type="button" className="wg-button" onClick={download}>Download this plan</button></div>
    </div>
  )
}
