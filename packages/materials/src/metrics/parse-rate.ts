/**
 * Reading a published commercial term, so a bar cannot overstate it.
 *
 * The partner tables across the estate print rates as prose: "60% lifetime
 * recurring", "20% for up to 12 months", "Seller-set per product (Whop's default
 * global rate is 30%)", "$25 flat per new subscription". Only a single plain
 * percentage is one settled number. Everything else is a range, a tier, a flat
 * fee, a seller-set term or a platform default, and a track must not draw it as
 * a firm rate.
 *
 * Kept pure and separate from the component so the rule is tested.
 */
export type TermReading =
  | { kind: 'percent'; value: number }
  | { kind: 'flat' }
  | { kind: 'unsettled'; reason: string };

export function parseRate(text: string | undefined | null): TermReading {
  const raw = (text ?? '').trim();
  if (!raw) return { kind: 'unsettled', reason: 'no text' };

  if (/\bseller[\s-]?set\b/i.test(raw)) return { kind: 'unsettled', reason: 'seller-set' };
  if (/\bdefault\b/i.test(raw)) return { kind: 'unsettled', reason: 'platform default' };

  const percents = [...raw.matchAll(/(\d+(?:\.\d+)?)\s*%/g)];
  // "up to 30%" caps the rate; "20-30%" is a range; tiers stack percentages.
  if (/\bup to\s+\d+(?:\.\d+)?\s*%/i.test(raw)) return { kind: 'unsettled', reason: 'rate cap' };
  if (/\d\s*[-–]\s*\d/.test(raw)) return { kind: 'unsettled', reason: 'range' };
  if (/\d+\s+to\s+\d+\s*%/i.test(raw)) return { kind: 'unsettled', reason: 'range' };
  if (percents.length > 1) return { kind: 'unsettled', reason: 'tiered' };
  if (percents.length === 0) {
    return /[$€£]\s*\d/.test(raw) ? { kind: 'flat' } : { kind: 'unsettled', reason: 'no percentage' };
  }

  const value = Number.parseFloat(percents[0][1]);
  if (!Number.isFinite(value)) return { kind: 'unsettled', reason: 'unreadable' };
  return { kind: 'percent', value };
}
