import type { CSSProperties, ReactNode } from 'react';
import { glassLeaves, overlapPx, paddingBottomPx, LEAF_PADDING_Y, type GlassLayer, type GlassLeaf } from './liquid-glass-stack.ts';

export interface LiquidGlassStackProps {
  /** The real sections this stack carries, front to back. Empty means nothing renders. */
  layers: GlassLayer[];
  /** What sits behind the glass: an image, a gradient, a rendered scene. */
  scene?: ReactNode;
  /** Draw the orbital hairline ring and its single marker behind the leaves. */
  orbit?: boolean;
  /** Accessible name for the stack region. */
  label: string;
  className?: string;
  style?: CSSProperties;
}

// The component is self-styled on purpose: a consumer that vendors it through
// bin/vendor.mjs gets two files and needs nothing else, no stylesheet import,
// no token dependency. Glass, orbit and layout are all inline styles. The two
// rules inline CSS cannot express (prefers-reduced-transparency, and browsers
// with no backdrop-filter) are rendered by the component itself as a <style>
// element, so the vendored copy keeps them too.

const INK = '7, 10, 16';
const LIGHT = '251, 246, 235';
/** The opaque designed still: the `--sl-color-glass-opaque` token, inlined so a
 * vendored copy needs no token file. */
const OPAQUE = '17, 17, 19';

/**
 * The two preference rules inline styles cannot express, rendered by the
 * component itself so a vendored copy keeps them. `!important` beats the
 * inline declarations on the leaves, by design.
 *
 * A consumer that already imports `styles/materials.css` gets the same rules
 * twice; identical declarations, so the cascade result is unchanged.
 */
export const LIQUID_GLASS_FALLBACK_CSS = `
@media (prefers-reduced-transparency: reduce) {
  .sl-liquid-leaf {
    background: rgb(${OPAQUE}) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    opacity: 1 !important;
  }
  .sl-liquid-orbit { display: none !important; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .sl-liquid-leaf { background: rgb(${OPAQUE}) !important; }
}
`;

/** Estate glass ink tier: the flat glass material's 62%, scaled by leaf presence. */
const inkFor = (leaf: GlassLeaf) => `rgba(${INK}, ${(leaf.opacity * 0.62).toFixed(3)})`;

/** Stacked cards: every leaf after the first in DOM order pulls up over its
 * predecessor, keeping that predecessor's lip (its offset) visible above it. */
const leafStyle = (leaf: GlassLeaf, prev: GlassLeaf | undefined): CSSProperties => ({
  position: 'relative',
  marginTop: prev ? `${-overlapPx(prev)}px` : undefined,
  marginInline: `${leaf.insetPx}px`,
  zIndex: 10 - leaf.index,
  borderRadius: '16px',
  border: `1px solid rgba(${LIGHT}, 0.18)`,
  background: `linear-gradient(160deg, rgba(${LIGHT}, 0.05), rgba(${LIGHT}, 0) 55%), ${inkFor(leaf)}`,
  backdropFilter: `blur(${leaf.blurPx}px)`,
  WebkitBackdropFilter: `blur(${leaf.blurPx}px)`,
  boxShadow: `0 8px 24px rgba(${INK}, 0.35), inset 0 1px 0 rgba(${LIGHT}, 0.22)`,
  paddingTop: LEAF_PADDING_Y,
  paddingInline: 20,
  // Bottom padding absorbs the overlap the next shallower panel applies, so the
  // lip is covered but the title and body never are.
  paddingBottom: paddingBottomPx(leaf),
  opacity: leaf.opacity,
  lineHeight: 1.6,
  color: `rgba(${LIGHT}, 0.96)`,
});

const HAIRLINE: CSSProperties = {
  position: 'absolute',
  top: 0,
  left: '12%',
  right: '12%',
  height: '2px',
  borderRadius: '1px',
  background: `linear-gradient(90deg, rgba(${LIGHT}, 0), rgba(${LIGHT}, 0.55), rgba(${LIGHT}, 0))`,
  pointerEvents: 'none',
};

/**
 * Liquid glass as a stack of real layers. Self-styled inline CSS only: no script, no
 * WebGL, no motion, so it renders identically on the server, in the reference worker,
 * and in any consumer that vendors it. The WebGL refraction tier remains GlassSurface's
 * job; this is the layered material that sits on top of a scene and gives a surface
 * depth without faking content.
 *
 * Each leaf is a real section (title + body). The component draws at most MAX_LEAVES
 * and states the remainder in words; it never invents a layer to make the stack look
 * taller. Leaves overlap like stacked cards: the front panel is fully visible, each
 * deeper leaf keeps its offset as a lip above the one in front of it.
 */
export function LiquidGlassStack({
  layers,
  scene,
  orbit = false,
  label,
  className,
  style,
}: LiquidGlassStackProps) {
  const { leaves, hidden } = glassLeaves(layers);
  if (!leaves.length) return null;

  // Paint back to front so the front panel lands on top without a z-index war.
  const ordered = [...leaves].reverse();

  return (
    <section
      data-slot="liquid-glass-stack"
      data-leaves={leaves.length}
      data-hidden={hidden}
      data-orbit={orbit ? 'true' : 'false'}
      aria-label={label}
      className={className ? `sl-liquid-stack ${className}` : 'sl-liquid-stack'}
      style={{ position: 'relative', isolation: 'isolate', ...style }}
    >
      <style data-slot="liquid-glass-fallback">{LIQUID_GLASS_FALLBACK_CSS}</style>
      {scene ? (
        <div
          data-slot="liquid-glass-scene"
          aria-hidden="true"
          className="sl-liquid-scene"
          style={{ position: 'absolute', inset: 0, zIndex: 0 }}
        >
          {scene}
        </div>
      ) : null}
      {orbit ? (
        <span
          data-slot="liquid-glass-orbit"
          aria-hidden="true"
          className="sl-liquid-orbit"
          style={{
            position: 'absolute',
            left: '50%',
            top: '16%',
            width: '58%',
            aspectRatio: '1 / 1',
            transform: 'translateX(-50%)',
            borderRadius: '50%',
            border: `1px solid rgba(${LIGHT}, 0.28)`,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '-3px',
              left: '50%',
              width: '6px',
              height: '6px',
              marginLeft: '-3px',
              borderRadius: '50%',
              background: 'currentColor',
              boxShadow: '0 0 8px currentColor',
            }}
          />
        </span>
      ) : null}
      {ordered.map((leaf, position) => {
        const layer = layers[leaf.index];
        // The leaf before this one in DOM order is the next shallower panel;
        // this leaf pulls up over it and leaves its lip visible.
        const prev = position > 0 ? ordered[position - 1] : undefined;
        return (
          <article
            key={leaf.index}
            data-slot="liquid-glass-leaf"
            data-leaf-index={leaf.index}
            className="sl-liquid-leaf"
            style={leafStyle(leaf, prev)}
          >
            <span aria-hidden="true" data-slot="liquid-glass-hairline" style={HAIRLINE} />
            <h3 className="sl-liquid-leaf-title" style={{ margin: 0, fontSize: '1.05em', fontWeight: 600 }}>
              {layer.title}
            </h3>
            {layer.body ? (
              <p className="sl-liquid-leaf-body" style={{ margin: 0 }}>
                {layer.body}
              </p>
            ) : null}
          </article>
        );
      })}
      {hidden > 0 ? (
        <p
          data-slot="liquid-glass-more"
          className="sl-liquid-more"
          style={{ margin: '20px 12px 0', fontSize: '0.875em', fontStyle: 'italic', opacity: 0.7 }}
        >
          {hidden === 1 ? 'One more section continues below.' : `${hidden} more sections continue below.`}
        </p>
      ) : null}
    </section>
  );
}
