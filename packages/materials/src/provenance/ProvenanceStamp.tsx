import { provenanceAge } from './age.ts';

/**
 * The stamp a baked number wears: its as-of date, its age, and whether it has
 * gone stale. An unknown or unreadable date prints as stale, never as fresh.
 *
 * Not a badge for decoration: render it beside a number the page is asking a
 * reader to trust, and only where the date is real.
 */
export interface ProvenanceStampProps {
  /** ISO date or timestamp the value was measured at. */
  asOf: string;
  /** Days after which the value is considered stale. Default 90. */
  staleAfterDays?: number;
  /** Clock for tests and server renders. Defaults to now. */
  now?: Date;
  /** Optional noun for the thing measured, e.g. "pulse". */
  subject?: string;
  className?: string;
}

export function ProvenanceStamp({
  asOf,
  staleAfterDays = 90,
  now,
  subject,
  className,
}: ProvenanceStampProps) {
  const age = provenanceAge(asOf, now, staleAfterDays);
  const stale = age.tone === 'stale';

  return (
    <span
      className={className}
      data-provenance={age.tone}
      data-provenance-days={age.days ?? ''}
      title={age.reason ? `Provenance: ${age.reason}` : `Provenance: ${age.days} days old`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '2px 8px',
        borderRadius: 999,
        border: `1px solid ${stale ? 'currentColor' : 'transparent'}`,
        background: stale ? 'transparent' : 'currentColor',
        color: stale ? 'inherit' : 'inherit',
        fontFamily: 'ui-monospace, Consolas, monospace',
        fontSize: '10px',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        opacity: stale ? 0.62 : 0.9,
      }}
    >
      <span aria-hidden="true" style={{ fontSize: '8px' }}>{stale ? '○' : '●'}</span>
      {subject ? <span>{subject}</span> : null}
      <span>as of {asOf.slice(0, 10)}</span>
      {age.days === null ? <span>age unknown</span> : <span>{age.days}d</span>}
    </span>
  );
}
