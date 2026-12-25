import type { Money } from './contracts'

export type Level = 'never' | 'ask' | 'alone'

/**
 * What an agent may do without asking, written by a person. Keep it on your server and call `may`
 * there, right before acting. The page only shows it.
 */
export type Rule = {
  /** The same name the server uses for the action. */
  action: string
  name: string
  about: string
  level: Level
  /** Always asks, whatever anybody sets. For things that cannot be taken back. */
  locked?: boolean
  /** On its own up to this amount for one action. Above it, it asks. */
  upTo?: Money
  /** Stops counting at this moment (ISO). After that it asks again. */
  until?: string
  /** When a person allowed it, and how often it was used since. */
  given?: string
  used?: number
}

export type Asked = { action: string; amount?: Money }
export type Answer = { level: Level; why: string }

/**
 * May it do this now? Anything unknown, run out, above the limit or in another currency is asked.
 * Silence, a missing rule and a mistake in a rule can never turn into permission.
 */
export function may(rules: Rule[], asked: Asked, now: Date = new Date()): Answer {
  const rule = rules.find((r) => r.action === asked.action)
  if (!rule) return { level: 'ask', why: 'Nobody has decided about this yet' }
  if (rule.level === 'never') return { level: 'never', why: 'You said never' }
  if (rule.locked) return { level: 'ask', why: 'This always asks' }
  if (rule.level !== 'alone') return { level: 'ask', why: 'You want to be asked' }
  if (rule.until && !(now.getTime() < Date.parse(rule.until))) return { level: 'ask', why: 'The permission has run out' }
  const { amount } = asked
  if (amount && !(Number.isFinite(amount.amount) && amount.amount >= 0)) return { level: 'ask', why: 'The amount cannot be read' }
  if (rule.upTo) {
    if (!amount) return { level: 'ask', why: 'The amount is not known' }
    if (amount.currency !== rule.upTo.currency) return { level: 'ask', why: 'The amount is in another currency' }
    // Fifty once and fifty every month are not the same promise.
    if (amount.per !== rule.upTo.per) return { level: 'ask', why: 'It is paid in another rhythm than your limit' }
    if (!(amount.amount <= rule.upTo.amount)) return { level: 'ask', why: 'It is above your limit' }
  } else if (amount && amount.amount > 0) return { level: 'ask', why: 'It costs money, and no limit was set' }
  return { level: 'alone', why: 'You allowed this' }
}

/** Sets one rule. A locked one can be tightened to never and nothing else. Taking a permission back also forgets its limits. */
export function allow(rules: Rule[], action: string, level: Level, now: Date = new Date()): Rule[] {
  return rules.map((r) => {
    if (r.action !== action || (r.locked && level === 'alone')) return r
    const { until: _, given: __, used: ___, ...rest } = r
    return level === 'alone' ? { ...rest, level, given: now.toISOString(), used: 0 } : { ...rest, level }
  })
}

/** Adds the permission a person gave from an approval, or replaces the one for the same action. A locked action stays as it is. */
export function give(rules: Rule[], rule: Rule, now: Date = new Date()): Rule[] {
  const old = rules.find((r) => r.action === rule.action)
  if (old?.locked || rule.locked) return rules
  const given: Rule = { ...rule, level: 'alone', given: now.toISOString(), used: 0 }
  return old ? rules.map((r) => (r === old ? given : r)) : [...rules, given]
}
