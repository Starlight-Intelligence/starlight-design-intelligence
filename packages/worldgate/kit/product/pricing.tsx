'use client'
import { useId, useState } from 'react'

export type Plan = { name: string; for: string; base: number; each: number; included: number; has: string[]; action: { label: string; href: string } }

const money = (n: number) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

/** One slider, real totals, and the sum behind each price. */
export function Pricing({ plans, unit, max = 60 }: { plans: Plan[]; unit: string; max?: number }) {
  const [count, setCount] = useState(8)
  const id = useId()
  return (
    <section className="wg-pricing" aria-label="Pricing">
      <div className="wg-pricing-ask">
        <label htmlFor={id}>How many {unit} do you run? <output htmlFor={id}>{count}</output></label>
        <input id={id} type="range" min={1} max={max} value={count} onChange={(e) => setCount(Number(e.target.value))} />
      </div>
      <div className="wg-plans">
        {plans.map((p) => {
          const extra = Math.max(0, count - p.included)
          return (
            <article key={p.name}>
              <h3>{p.name}</h3>
              <p>{p.for}</p>
              <p className="wg-price"><strong>{money(p.base + extra * p.each)}</strong> a month</p>
              <p className="wg-note">{extra ? `${money(p.base)} plus ${extra} extra at ${money(p.each)}` : `${money(p.base)}, up to ${p.included} ${unit} included`}</p>
              <ul>{p.has.map((h) => <li key={h}>{h}</li>)}</ul>
              <a className="wg-button" href={p.action.href}>{p.action.label}</a>
            </article>
          )
        })}
      </div>
    </section>
  )
}
