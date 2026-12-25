'use client'

import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { useEffect, useId, useState } from 'react'
import { Button } from '../ui/Button'
import { fingerprint, money, type Party } from './contracts'
import { canMove, estimate, heldBy, kept, replan, type PlanChange, type PlanStep } from './planning'

type Props = {
  goal: string
  steps: PlanStep[]
  parties: Party[]
  currency: string
  /** What the person allowed for the whole job. */
  limit: number
  /** The plan as the person left it, with a fingerprint. Your server refuses work that is not in it. */
  onStart: (plan: { steps: PlanStep[]; print: string | null }) => void
}

/** What the agent wants to do, in the order it wants to do it. A person can change it, and nothing starts before they say so. */
export function Plan({ goal, steps: first, parties, currency, limit, onStart }: Props) {
  const id = useId()
  const [steps, setSteps] = useState(first)
  const [writing, setWriting] = useState<string | null>(null)
  const [said, setSaid] = useState('')
  const [begun, setBegun] = useState(false)
  useEffect(() => setSteps(first), [first])
  const show = (amount: number) => money({ amount, currency })
  const who = (by: string) => parties.find((p) => p.id === by)?.name ?? by
  const total = estimate(steps), stays = kept(steps), over = total > limit
  const change = (what: PlanChange) => {
    const next = replan(steps, what)
    if (next === steps) return
    const also = what.type === 'skip' ? next.filter((s, i) => s.id !== what.id && s.skip !== steps[i]!.skip).map((s) => s.title.toLowerCase()) : []
    setSteps(next)
    const title = next.find((s) => s.id === what.id)!.title
    setSaid(what.type === 'move'
      ? `${title} is now step ${next.findIndex((s) => s.id === what.id) + 1}`
      : what.type === 'write' ? `Changed to: ${title}`
        : `${title} is ${what.skip ? 'left out' : 'back in'}${also.length ? `, and so ${also.length > 1 ? 'are' : 'is'} ${new Intl.ListFormat('en').format(also)}` : ''}`)
  }
  const start = async () => {
    setBegun(true)
    onStart({ steps: stays, print: await fingerprint(stays.map(({ id, title, by, asks }) => ({ id, title, by, asks: !!asks }))) })
  }
  return (
    <section className="orb-plan" aria-labelledby={`${id}g`}>
      <header>
        <h3 className="orb-title" id={`${id}g`}>{goal}</h3>
        <p className="orb-note">{begun ? 'Started with this plan.' : 'Nothing has started. Change the plan, or leave steps out.'}</p>
      </header>
      <ol>
        {steps.map((s, i) => {
          const held = heldBy(steps, s.id)
          return (
            <li key={s.id} data-out={s.skip || undefined}>
              <Checkbox className="orb-check" aria-label={`Do this: ${s.title}`} aria-describedby={held ? `${id}${s.id}h` : undefined} checked={!s.skip} disabled={begun || !!held} onCheckedChange={(on) => change({ type: 'skip', id: s.id, skip: on !== true })}>
                <CheckboxIndicator aria-hidden="true" />
              </Checkbox>
              <div>
                {writing === s.id
                  ? <input className="orb-plan-write" aria-label="What this step does" autoFocus defaultValue={s.title} maxLength={160}
                      onBlur={(e) => { change({ type: 'write', id: s.id, title: e.target.value }); setWriting(null) }}
                      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { e.currentTarget.value = s.title; e.currentTarget.blur() } }} />
                  : <p className="orb-plan-title">{s.title}</p>}
                <p className="orb-note">
                  {who(s.by)}{s.estimate !== undefined && <>, about <span className="orb-figures">{show(s.estimate)}</span></>}
                  {s.asks && <span className="orb-plan-asks">Asks you first</span>}
                </p>
                {held && <p className="orb-note" id={`${id}${s.id}h`}>{held}</p>}
              </div>
              {!begun && (
                <div className="orb-plan-act" role="group" aria-label={`Change: ${s.title}`}>
                  <button type="button" aria-label="Earlier" disabled={!canMove(steps, s.id, -1)} onClick={() => change({ type: 'move', id: s.id, by: -1 })}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 10 8 5.5 12.5 10" /></svg></button>
                  <button type="button" aria-label="Later" disabled={!canMove(steps, s.id, 1)} onClick={() => change({ type: 'move', id: s.id, by: 1 })}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" /></svg></button>
                  <button type="button" data-word="" disabled={s.skip} onClick={() => setWriting(s.id)}>Edit</button>
                </div>
              )}
              <span className="orb-hidden">Step {i + 1} of {steps.length}</span>
            </li>
          )
        })}
      </ol>
      <p className="orb-hidden" role="status">{said}</p>
      <footer>
        <p className="orb-figures">About <strong>{show(total)}</strong> for {stays.length} {stays.length === 1 ? 'step' : 'steps'}. Your limit is {show(limit)}.{over && ' It will stop and ask you when it gets there.'}</p>
        {!begun && <Button disabled={!stays.length || writing !== null} data-agent-confirm={`Start this plan: ${goal}`} onClick={(press) => { if (press.nativeEvent.isTrusted) void start() }}>Start with this plan</Button>}
      </footer>
    </section>
  )
}
