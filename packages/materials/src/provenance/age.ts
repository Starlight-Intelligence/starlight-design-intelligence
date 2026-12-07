/**
 * How old a baked number is, and whether it has gone stale.
 *
 * The estate's material doctrine says provenance is part of the design: every
 * baked number carries "as of <date>", and a stale value frosts rather than
 * animating. This module is that rule as arithmetic, so a stamp cannot be
 * rendered with a freshness the date does not support.
 *
 * Dates are UTC calendar days. A missing or unparseable date is stale, never
 * fresh: an unknown age is not a recent one.
 */
export type ProvenanceTone = 'fresh' | 'stale';

export interface ProvenanceAge {
  tone: ProvenanceTone;
  days: number | null;
  reason?: string;
}

const DAY_MS = 86_400_000;

export function provenanceAge(asOf: string, now: Date = new Date(), staleAfterDays = 90): ProvenanceAge {
  const trimmed = (asOf ?? '').trim();
  if (!trimmed) return { tone: 'stale', days: null, reason: 'no date' };

  const then = new Date(trimmed.length === 10 ? `${trimmed}T00:00:00Z` : trimmed);
  const thenMs = then.getTime();
  if (!Number.isFinite(thenMs)) return { tone: 'stale', days: null, reason: 'unreadable date' };

  const days = Math.floor((now.getTime() - thenMs) / DAY_MS);
  // A future date is not a fresh one either; it is a wrong one.
  if (days < 0) return { tone: 'stale', days, reason: 'future date' };

  return { tone: days > staleAfterDays ? 'stale' : 'fresh', days };
}
