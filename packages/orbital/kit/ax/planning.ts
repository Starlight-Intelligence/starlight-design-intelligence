/** What the agent wants to do, before it does any of it. The person may change it, and starts it. */
export type PlanStep = {
  id: string
  title: string
  by: string
  /** What it is expected to cost. An estimate, and it is called one on the page. */
  estimate?: number
  /** It will stop here and ask before it goes on. */
  asks?: boolean
  /** Steps whose result this one uses. */
  needs?: string[]
  /** It cannot be left out, and this says why. */
  fixed?: string
  skip?: boolean
}

export type PlanChange =
  | { type: 'skip'; id: string; skip: boolean }
  | { type: 'move'; id: string; by: -1 | 1 }
  | { type: 'write'; id: string; title: string }

/** Everything that uses the result of this step, directly or through another one. */
export function after(steps: PlanStep[], id: string): string[] {
  const found = new Set<string>()
  const walk = (at: string) => { for (const s of steps) if (s.needs?.includes(at) && !found.has(s.id)) { found.add(s.id); walk(s.id) } }
  walk(id)
  return steps.filter((s) => found.has(s.id)).map((s) => s.id)
}

const before = (steps: PlanStep[], id: string): string[] => {
  const found = new Set<string>()
  const walk = (at: string) => { for (const need of steps.find((s) => s.id === at)?.needs ?? []) if (!found.has(need)) { found.add(need); walk(need) } }
  walk(id)
  return [...found]
}

/** A step cannot stand before something it needs, or after something that needs it. */
export function canMove(steps: PlanStep[], id: string, by: -1 | 1): boolean {
  const at = steps.findIndex((s) => s.id === id)
  const other = steps[at + by]
  if (at < 0 || !other) return false
  return by === -1 ? !steps[at]!.needs?.includes(other.id) : !other.needs?.includes(id)
}

/**
 * The only place a plan changes. Leaving a step out also leaves out what depends on it, and taking a
 * step back in takes back what it needs, so a plan that can be started can also be finished.
 */
export function replan(steps: PlanStep[], change: PlanChange): PlanStep[] {
  const step = steps.find((s) => s.id === change.id)
  if (!step) return steps
  if (change.type === 'write') return change.title.trim() ? steps.map((s) => (s.id === change.id ? { ...s, title: change.title.trim() } : s)) : steps
  if (change.type === 'move') {
    if (!canMove(steps, change.id, change.by)) return steps
    const at = steps.indexOf(step), next = [...steps]
    next[at] = next[at + change.by]!
    next[at + change.by] = step
    return next
  }
  const also = change.skip ? after(steps, change.id) : before(steps, change.id)
  const all = new Set([change.id, ...also])
  // A step that has to happen keeps everything it needs.
  if (change.skip && steps.some((s) => all.has(s.id) && s.fixed)) return steps
  return steps.map((s) => (all.has(s.id) ? { ...s, skip: change.skip } : s))
}

/** Why a step cannot be left out, or null when it can. */
export function heldBy(steps: PlanStep[], id: string): string | null {
  const step = steps.find((s) => s.id === id)
  if (step?.fixed) return step.fixed
  const fixed = steps.find((s) => s.fixed && after(steps, id).includes(s.id))
  return fixed ? `Needed for: ${fixed.title.toLowerCase()}` : null
}

export const kept = (steps: PlanStep[]) => steps.filter((s) => !s.skip)
export const estimate = (steps: PlanStep[]) => Math.round(kept(steps).reduce((sum, s) => sum + (s.estimate ?? 0), 0) * 100) / 100
