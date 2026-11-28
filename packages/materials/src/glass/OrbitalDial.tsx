import type { CSSProperties } from 'react';
import { dialPoints } from './orbital-dial.ts';

export interface OrbitalDialProps {
  /** How many marks the record carries. Above 360 the dial does not render. */
  marks: number;
  /** Which mark is the one that matters, zero-based. */
  active?: number;
  /** Accessible sentence for the graphic alone; the caption is announced separately. */
  label: string;
  /** Visible ring caption, one short phrase. */
  caption?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * The orbital dial: N marks on one ring, one active, with an optional caption
 * and a hairline outer ring. Server-renderable, no script, no motion.
 *
 * `role="img"` and the label sit on the `<svg>`, not on the `<figure>`: an
 * `img` role makes children presentational, which would hide the caption from
 * assistive tech. The caption is visible text and stays announced.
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
    <figure className={className} style={{ margin: 0, ...style }}>
      <svg
        viewBox="0 0 400 400"
        width="100%"
        height="100%"
        role="img"
        aria-label={label}
        focusable="false"
      >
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
