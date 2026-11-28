/**
 * Evidence states as a rank, so a ladder can draw the level a record declares.
 *
 * The estate publishes four states, in this order, and one of them is not a
 * rank at all: "inferred" is a decision-model reading with no hands on the
 * artifact. It ranks lowest on purpose. A state the caller passes that is not in
 * the list is unknown, and an unknown state draws nothing: a ladder must never
 * invent a rung for a record that has not declared one.
 */
export const EVIDENCE_STATES = ['inferred', 'source-backed', 'hands-on', 'owned-and-tested'] as const;
export type EvidenceState = (typeof EVIDENCE_STATES)[number];

export interface EvidenceRank {
  index: number;
  total: number;
  known: boolean;
}

export function evidenceRank(state: string | undefined | null): EvidenceRank {
  const total = EVIDENCE_STATES.length;
  const normalised = (state ?? '').trim().toLowerCase().replace(/[_\s]+/g, '-');
  const index = (EVIDENCE_STATES as readonly string[]).indexOf(normalised);
  return { index, total, known: index >= 0 };
}
