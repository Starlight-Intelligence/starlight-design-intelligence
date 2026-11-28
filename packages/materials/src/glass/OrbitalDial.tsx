import type { CSSProperties } from 'react';
import { dialPoints } from './orbital-dial.ts';

export interface OrbitalDialProps {
  /** How many marks the record carries. */
  marks: number;
  /** Which mark is the one that matters, zero-based. */
  active?: number;
  /** Accessible sentence; the dial is otherwise decorative. */
  label: string;
  /** Ring label, one short phrase. Omit for a bare dial. */
  caption?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * The orbital dial: N marks on one ring, one active, with an optional caption
 * and a hairline outer ring. Server-renderable, no script, no motion.
 *
 * It carries `role="img"` and an `aria-label` because the geometry alone is
 * meaningless to a screen reader; the caption, when present, is visible text.
 */
export function OrbitalDial({
  marks,
  active = -1,
  label,
  caption,
  className,
  style,
}: OrbitalDialProps) {
  const points = dialPoints({ marks, active });
  if (!points.length) return null;

  return (
    <figure className={className} style={style} role="img" aria-label={label}>
      <svg viewBox="0 0 400 400" width="100%" height="100%" aria-hidden="true" focusable="false">
        <circle cx="200" cy="200" r="196" fill="none" stroke="currentColor" strokeOpacity="0.18" />
        <circle
          cx="200"
          cy="200"
          r="150"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeDasharray="1 9"
        />
        {points.map((point) => (
          <circle
            key={point.index}
            cx={point.x}
            cy={point.y}
            r={point.active ? 5 : 2.6}
            fill={point.active ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeOpacity={point.active ? 1 : 0.5}
            strokeWidth="1.2"
          />
        ))}
      </svg>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
