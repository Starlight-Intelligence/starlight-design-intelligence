'use client'

import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { useId, useRef, useState } from 'react'
import { Button } from '../ui/Button'
import { useArmed } from './armed'
import { canonical, money } from './contracts'
import { allow, type Level, type Rule } from './rules'

const LEVELS: { value: Level; label: string }[] = [{ value: 'never', label: 'Never' }, { value: 'ask', label: 'Ask me' }, { value: 'alone', label: 'Go ahead' }]
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IE', { day: 'numeric', month: 'long' })
const over = (rule: Rule, now: Date) => !!rule.until && !(now.getTime() < Date.parse(rule.until))

type Props = {
  agent: string
  rules: Rule[]
  /** Save them on your server, which checks every action with `may`. */
  onChange: (rules: Rule[]) => void
  now?: Date
}

/** Says what is about to be allowed, and waits for a press by a person. */
function Sure({ rule, onYes, onNo }: { rule: Rule; onYes: () => void; onNo: () => void }) {
  const id = useId()
  const armed = useArmed(canonical(rule))
  return (
    <div className="orb-permissions-sure" role="group" aria-labelledby={id}>
      <p id={id}>{rule.name} without asking you, {rule.upTo ? `up to ${money(rule.upTo)} each time` : 'as long as it costs nothing'}?</p>
      <div className="orb-row">
        <Button size="small" disabled={!armed} focusableWhenDisabled data-agent-confirm={`${rule.name} without asking`} onClick={(press) => { if (press.nativeEvent.isTrusted) onYes() }}>Stop asking me</Button>
        <Button size="small" tone="quiet" onClick={onNo}>Keep asking</Button>
      </div>
    </div>
  )
}

/**
 * What an agent may do alone, with the limits, how often it used them, and a way to take each one back.
 * Taking a permission back works at once. Giving one takes a second press, so an arrow key or a
 * script cannot do it.
 */
export function Permissions({ agent, rules, onChange, now = new Date() }: Props) {
  const box = useRef<HTMLElement>(null)
  const [asking, setAsking] = useState<string | null>(null)
  const list = (items: Rule[]) => new Intl.ListFormat('en').format(items.map((r) => r.name.toLowerCase()))
  const alone = rules.filter((r) => r.level === 'alone' && !r.locked && !over(r, now)), never = rules.filter((r) => r.level === 'never')
  // The question goes away under the finger, so the focus returns to the choice it was about.
  const close = (action: string) => { setAsking(null); requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-rule="${CSS.escape(action)}"] [aria-checked="true"]`)?.focus()) }
  const choose = (rule: Rule, level: Level) => {
    if (level === 'alone') { if (rule.level !== 'alone') setAsking(rule.action); return }
    setAsking(null)
    if (level !== rule.level) onChange(allow(rules, rule.action, level, now))
  }
  return (
    <section ref={box} className="orb-permissions" aria-label={`What ${agent} may do`} data-agent-hidden="">
      <ul>
        {rules.map((r) => {
          const gone = r.level === 'alone' && over(r, now), open = asking === r.action && r.level !== 'alone'
          return (
            <li key={r.action} data-rule={r.action}>
              <div>
                <h3>{r.name}</h3>
                <p className="orb-note">{r.about}</p>
                {r.level === 'alone' && !r.locked && (
                  <p className="orb-permissions-limits" data-over={gone || undefined}>
                    {[r.upTo && `Up to ${money(r.upTo)} each time`, r.until && (gone ? 'The time ran out, so it asks again' : `Until ${day(r.until)}`), !gone && r.used !== undefined && (r.used ? `Used ${r.used} ${r.used === 1 ? 'time' : 'times'}` : 'Not used yet')].filter(Boolean).join('. ')}
                  </p>
                )}
              </div>
              {r.locked && r.level !== 'never'
                ? <p className="orb-permissions-locked">Always asks</p>
                : (
                  <SegmentedControl className="orb-levels" aria-label={r.name} value={open ? 'alone' : r.level} onValueChange={(v) => v && choose(r, v as Level)}>
                    {LEVELS.filter((l) => !r.locked || l.value !== 'alone').map((l) => <SegmentedControlItem key={l.value} value={l.value}>{l.label}</SegmentedControlItem>)}
                  </SegmentedControl>
                )}
              {open && <Sure rule={r} onYes={() => { onChange(allow(rules, r.action, 'alone', now)); close(r.action) }} onNo={() => close(r.action)} />}
            </li>
          )
        })}
      </ul>
      <p role="status">
        {alone.length ? `${agent} may ${list(alone)} without asking.` : `${agent} asks before everything it does.`}
        {never.length > 0 && ` It will never ${list(never)}.`}
        {alone.length > 0 && ' Everything else asks you first.'}
      </p>
    </section>
  )
}
