/**
 * Level computation (PRD §4.2, frozen contract — no numeric scores anywhere).
 *
 * Weights: pass = 2, warn = 1, fail = 0; not-applicable is excluded from the
 * denominator. share = earned / (scored * 2).
 *   ready      — share >= 0.85 AND no fails
 *   partial    — share >= 0.5
 *   not-ready  — everything else, including zero scored checks
 * overallLevel is computed over all 15 checks jointly (not min/max of layers).
 */
export const WEIGHTS = { pass: 2, warn: 1, fail: 0 };
export const READY_SHARE = 0.85;
export const PARTIAL_SHARE = 0.5;

export function computeLevel(checks) {
  const scored = checks.filter((c) => c.status !== 'not-applicable');
  if (scored.length === 0) return 'not-ready';
  const hasFail = scored.some((c) => c.status === 'fail');
  const earned = scored.reduce((sum, c) => sum + WEIGHTS[c.status], 0);
  const share = earned / (scored.length * 2);
  if (share >= READY_SHARE && !hasFail) return 'ready';
  if (share >= PARTIAL_SHARE) return 'partial';
  return 'not-ready';
}

export function summarize(checks) {
  const summary = { pass: 0, warn: 0, fail: 0, notApplicable: 0 };
  for (const c of checks) {
    summary[c.status === 'not-applicable' ? 'notApplicable' : c.status] += 1;
  }
  return summary;
}
