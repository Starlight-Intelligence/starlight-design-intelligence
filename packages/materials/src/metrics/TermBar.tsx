import type { TermReading } from './parse-rate.ts';

/**
 * One labelled track for a published term.
 *
 * A settled percentage draws a filled track. A flat fee draws a short solid stub,
 * because a flat fee has no percentage to scale. Anything unsettled — a range, a
 * tier, a seller-set or platform-default rate — draws a hollow dashed rule: the
 * row is telling the truth, and the track must not imply a firmer number.
 *
 * `label` is visible text ("sale %", "days"), so the reader never has to guess
 * which figure a track belongs to. The value itself stays printed beside it, so
 * the graphic is aria-hidden.
 */
export interface TermBarProps {
  label: string;
  reading: TermReading;
  max?: number;
  /** True when the published value exceeds max; draws an end tick. */
  capped?: boolean;
  /** Colour of the settled fill. Defaults to currentColor. */
  color?: string;
  className?: string;
}

const W = 120;
const H = 10;
const THICK = 4;

export function TermBar({ label, reading, max = 100, capped, color, className }: TermBarProps) {
  const filled =
    reading.kind === 'percent'
      ? Math.max(3, Math.round((Math.min(reading.value, max) / max) * W))
      : reading.kind === 'flat'
        ? Math.round(W * 0.18)
        : 0;

  return (
    <span className={className} aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span
        style={{
          fontFamily: 'ui-monospace, Consolas, monospace',
          fontSize: '8.5px',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'currentColor',
          opacity: 0.7,
          lineHeight: 1,
        }}
      >
        {label}
      </span>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} focusable="false">
        <rect
          x="0"
          y={H / 2 - THICK / 2}
          width={W}
          height={THICK}
          rx="2"
          fill="currentColor"
          fillOpacity="0.14"
        />
        {filled > 0 ? (
          <rect
            x="0"
            y={H / 2 - THICK / 2}
            width={filled}
            height={THICK}
            rx="2"
            fill={color ?? 'currentColor'}
            fillOpacity={reading.kind === 'flat' ? 0.55 : 0.9}
          />
        ) : (
          <rect
            x="0.5"
            y={H / 2 - THICK / 2 + 0.5}
            width={W - 1}
            height={THICK - 1}
            rx="2"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
        )}
        {capped ? <path d={`M${W - 1} ${H / 2 - 4}v8`} stroke={color ?? 'currentColor'} strokeWidth="1.5" /> : null}
      </svg>
    </span>
  );
}
