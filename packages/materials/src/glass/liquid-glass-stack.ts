// Pure logic behind LiquidGlassStack: turn a list of real content sections into the concrete
// geometry and material values each glass leaf renders with. No React, no DOM — the component
// and the tests both call this, so a test proves the numbers the page shows.

/** One honest layer: a title plus optional body. A layer with no body is a real spacer, not filler. */
export type GlassLayer = {
  title: string;
  body?: string;
};

export type GlassLeaf = {
  /** Zero-based. Leaf 0 is the front-most panel, the one a reader touches. */
  index: number;
  /** `backdrop-filter: blur()` for this leaf. Front is crispest; depth frosts. */
  blurPx: number;
  /** Upward lip this leaf keeps visible above the next shallower panel, in px. Front is 0. */
  offsetPx: number;
  /** Horizontal inset from the front panel, in px. Deeper leaves sit narrower. */
  insetPx: number;
  /** Face opacity. Front is most present; deeper leaves recede. */
  opacity: number;
};

/** The most leaves one stack may draw. Beyond this the stack stops pretending and reports the rest. */
export const MAX_LEAVES = 4;

/** Blur per tier. Tier 0 is the existing CSS glass tier (24px); each depth step frosts 8px more. */
const BLUR_BY_TIER = [24, 32, 40, 48];

/**
 * Compute the leaves for a stack.
 *
 * - Empty input → `{ leaves: [], hidden: 0 }`; the component renders nothing.
 * - Up to MAX_LEAVES layers → one leaf each, front to back.
 * - More than MAX_LEAVES → MAX_LEAVES leaves plus `hidden`, the count the component must
 *   state honestly ("3 more sections below") instead of silently dropping content.
 */
export function glassLeaves(layers?: GlassLayer[]): { leaves: GlassLeaf[]; hidden: number } {
  const count = layers?.length ?? 0;
  if (count === 0) return { leaves: [], hidden: 0 };

  const drawn = Math.min(count, MAX_LEAVES);
  const leaves: GlassLeaf[] = [];
  for (let i = 0; i < drawn; i += 1) {
    leaves.push({
      index: i,
      blurPx: BLUR_BY_TIER[i],
      offsetPx: i * 14,
      insetPx: i * 10,
      opacity: Number((0.96 - i * 0.06).toFixed(2)),
    });
  }
  return { leaves, hidden: count - drawn };
}
