/** What the numbers of a test between two versions can say, and when they can say anything at all. */
export type Arm = { visitors: number; joined: number }
export type Reading =
  | { say: 'too early'; needed: number; missing: number }
  | { say: 'no clear difference'; chance: number }
  | { say: 'a' | 'b'; chance: number }

const root = Math.sqrt
/** How often a difference this large turns up by luck, two-sided. The error function follows Abramowitz and Stegun 7.1.26. */
function luck(z: number): number {
  const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x)
  return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x)
}

/**
 * Visitors each version needs before the answer means something, with the usual 5 percent chance of
 * a false alarm and 80 percent chance of seeing a real change. `rate` is what you convert now and
 * `lift` the smallest improvement worth having: 0.2 is one fifth more.
 */
export function needed(rate: number, lift: number): number {
  const better = rate * (1 + lift)
  if (!(rate > 0 && lift > 0 && better < 1)) throw new Error('Give a rate between 0 and 1, and a lift above 0 that keeps it below 1')
  const mean = (rate + better) / 2
  return Math.ceil((1.95996 * root(2 * mean * (1 - mean)) + 0.84162 * root(rate * (1 - rate) + better * (1 - better))) ** 2 / (better - rate) ** 2)
}

/** Decide on the size before the test starts. Looking early and stopping at a good moment makes winners out of luck. */
export function read(a: Arm, b: Arm, size: number): Reading {
  const missing = Math.max(0, size - Math.min(a.visitors, b.visitors))
  if (missing) return { say: 'too early', needed: size, missing }
  const pa = a.joined / a.visitors, pb = b.joined / b.visitors, p = (a.joined + b.joined) / (a.visitors + b.visitors)
  const spread = root(p * (1 - p) * (1 / a.visitors + 1 / b.visitors))
  const chance = spread ? luck((pb - pa) / spread) : 1
  return chance < 0.05 ? { say: pb > pa ? 'b' : 'a', chance } : { say: 'no clear difference', chance }
}
