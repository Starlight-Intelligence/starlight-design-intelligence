import { EVIDENCE_STATES, evidenceRankIn } from './rank.ts';

/**
 * The rungs of a declared evidence state, drawn from the state itself.
 *
 * The label is required and visible in the caller's text (the badge prints the
 * code and the full name); this figure exists to show *position* at a glance, so
 * only the declared rung is filled. Filling the rungs below would read as a
 * history the record does not have.
 *
 * An unknown or missing state renders nothing rather than a partial ladder.
 * `states` lets a surface pass its own published scale; the default is the
 * estate's four states.
 */
export interface EvidenceLadderProps {
  state?: string | null;
  /** The surface's own ordered scale, lowest first. Defaults to the estate's. */
  states?: readonly string[];
  /** Fill colour for the declared rung. Defaults to currentColor. */
  color?: string;
  className?: string;
}

const W = 96;
const H = 14;
const Y = H - 3;

export function EvidenceLadder({
  state,
  states = EVIDENCE_STATES,
  color,
  className,
}: EvidenceLadderProps) {
  const rank = evidenceRankIn(state, states);
  if (!rank.known) return null;

  const gap = rank.total > 1 ? (W - 12) / (rank.total - 1) : 0;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      className={className}
      aria-hidden="true"
      focusable="false"
      data-evidence-ladder={states[rank.index]}
    >
      <path d={`M6 ${Y}h${W - 12}`} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      {states.map((entry, i) => {
        const cx = 6 + i * gap;
        const active = i === rank.index;
        return (
          <circle
            key={entry}
            cx={cx}
            cy={Y}
            r={active ? 3.4 : 2.2}
            fill={active ? (color ?? 'currentColor') : 'none'}
            stroke={active ? (color ?? 'currentColor') : 'currentColor'}
            strokeOpacity={active ? 1 : 0.5}
            strokeWidth="1.2"
          />
        );
      })}
    </svg>
  );
}
