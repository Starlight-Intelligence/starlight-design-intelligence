'use client'

import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { Button } from '../ui/Button'
import { money } from './contracts'
import { allow, type Level, type Rule } from './rules'

const LEVELS: { value: Level; label: string }[] = [{ value: 'never', label: 'Never' }, { value: 'ask', label: 'Ask me' }, { value: 'alone', label: 'Go ahead' }]
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IE', { day: 'numeric', month: 'long' })
const over = (rule: Rule, now: Date) => !!rule.until && now.getTime() >= Date.parse(rule.until)

type Props = {
  agent: string
  rules: Rule[]
  /** Save them on your server, which checks every action with `may`. */
  onChange: (rules: Rule[]) => void
  now?: Date
}

/** What an agent may do alone, with the limits, how often it used them, and a way to take each one back. */
export function Permissions({ agent, rules, onChange, now = new Date() }: Props) {
  const list = (items: Rule[]) => new Intl.ListFormat('en').format(items.map((r) => r.name.toLowerCase()))
  const alone = rules.filter((r) => r.level === 'alone' && !r.locked && !over(r, now)), never = rules.filter((r) => r.level === 'never')
  return (
    <section className="orb-permissions" aria-label={`What ${agent} may do`} data-agent-hidden="">
      <ul>
        {rules.map((r) => {
          const gone = r.level === 'alone' && over(r, now)
          return (
            <li key={r.action}>
              <div>
                <h3>{r.name}</h3>
                <p className="orb-note">{r.about}</p>
                {r.level === 'alone' && !r.locked && (
                  <p className="orb-permissions-limits" data-over={gone || undefined}>
                    {[r.upTo && `Up to ${money(r.upTo)} each time`, r.until && (gone ? `Ran out on ${day(r.until)}, so it asks again` : `Until ${day(r.until)}`), !gone && r.used !== undefined && (r.used ? `Used ${r.used} ${r.used === 1 ? 'time' : 'times'}` : 'Not used yet')].filter(Boolean).join('. ')}
                  </p>
                )}
              </div>
              {r.locked && r.level !== 'never'
                ? <p className="orb-permissions-locked">Always asks</p>
                : (
                  <div className="orb-permissions-set">
                    <SegmentedControl className="orb-levels" aria-label={r.name} value={r.level} onValueChange={(v) => v && onChange(allow(rules, r.action, v as Level, now))}>
                      {LEVELS.filter((l) => !r.locked || l.value !== 'alone').map((l) => <SegmentedControlItem key={l.value} value={l.value}>{l.label}</SegmentedControlItem>)}
                    </SegmentedControl>
                    {r.level === 'alone' && r.given && <Button tone="quiet" size="small" onClick={() => onChange(allow(rules, r.action, 'ask', now))}>Take it back</Button>}
                  </div>
                )}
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
