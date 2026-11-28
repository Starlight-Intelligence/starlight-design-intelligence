/**
 * The estate's material law as arithmetic.
 *
 * design.md section 10: glass is an information channel, never a default skin
 * (a handful of surfaces per view at most, and the live cockpit has exactly
 * three); metal is a single hero accent. Those numbers sat in prose, so a page
 * could quietly exceed them. This module makes the count checkable.
 *
 * `usage` is what a view actually spends. `limits` is what the surface's own
 * doctrine allows; the defaults are the cockpit's, which is the strictest
 * measured example in the estate.
 */
export interface MaterialUsage {
  glass: number;
  metal: number;
}

export interface MaterialLimits {
  glass: number;
  metal: number;
}

export interface MaterialBudgetResult {
  glass: { used: number; max: number; over: number };
  metal: { used: number; max: number; over: number };
  ok: boolean;
  violations: string[];
}

export const COCKPIT_LIMITS: MaterialLimits = { glass: 3, metal: 1 };

export function materialBudget(
  usage: MaterialUsage,
  limits: MaterialLimits = COCKPIT_LIMITS,
): MaterialBudgetResult {
  const glassUsed = Math.max(0, Math.floor(usage.glass));
  const metalUsed = Math.max(0, Math.floor(usage.metal));
  const glassOver = Math.max(0, glassUsed - limits.glass);
  const metalOver = Math.max(0, metalUsed - limits.metal);

  const violations: string[] = [];
  if (glassOver > 0) violations.push(`glass ${glassUsed} > ${limits.glass}`);
  if (metalOver > 0) violations.push(`metal ${metalUsed} > ${limits.metal}`);

  return {
    glass: { used: glassUsed, max: limits.glass, over: glassOver },
    metal: { used: metalUsed, max: limits.metal, over: metalOver },
    ok: violations.length === 0,
    violations,
  };
}
