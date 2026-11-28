import { EVIDENCE_STATES, evidenceRank } from './rank.ts';

/**
 * The rungs of a declared evidence state, drawn from the state itself.
 *
 * The label is required and visible in the caller's text (the badge prints the
 * code and the full name); this figure exists to show *position* at a glance, so
 * only the declared rung is filled. Filling the rungs below would read as a
 * history the record does not have.
 *
 * An unknown or missing state renders nothing rather than a partial ladder.
 */
export interface EvidenceLadderProps {
  state?: string | null;
  /** Fill colour for the declared rung. Defaults to currentColor. */
  color?: string;
  className?: string;
}

const W = 96;
const H = 14;
const Y = H - 3;

export function EvidenceLadder({ state, color, className }: EvidenceLadderProps) {
  const rank = evidenceRank(state);
  if (!rank.known) return null;

  const gap = (W - 12) / (rank.total - 1);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      className={className}
      aria-hidden="true"
      focusable="false"
      data-evidence-ladder={EVIDENCE_STATES[rank.index]}
    >
      <path d={`M6 ${Y}h${W - 12}`} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      {EVIDENCE_STATES.map((entry, i) => {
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
