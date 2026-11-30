import type { CSSProperties, ReactNode } from 'react';
import { glassLeaves, type GlassLayer } from './liquid-glass-stack.ts';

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

/**
 * Liquid glass as a stack of real layers. CSS-only: no script, no WebGL, no motion, so it
 * renders identically on the server, in the reference worker, and in any consumer that
 * vendors it. The WebGL refraction tier remains GlassSurface's job; this is the layered
 * material that sits on top of a scene and gives a surface depth without faking content.
 *
 * Each leaf is a real section (title + body). The component draws at most MAX_LEAVES and
 * states the remainder in words; it never invents a layer to make the stack look taller.
 * Under prefers-reduced-transparency every leaf becomes the opaque designed still.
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
      style={style}
    >
      {scene ? (
        <div data-slot="liquid-glass-scene" aria-hidden="true" className="sl-liquid-scene">
          {scene}
        </div>
      ) : null}
      {orbit ? <span data-slot="liquid-glass-orbit" aria-hidden="true" className="sl-liquid-orbit" /> : null}
      {ordered.map((leaf) => {
        const layer = layers[leaf.index];
        return (
          <article
            key={leaf.index}
            data-slot="liquid-glass-leaf"
            data-leaf-index={leaf.index}
            className="sl-liquid-leaf"
            style={
              {
                '--sl-leaf-blur': `${leaf.blurPx}px`,
                '--sl-leaf-offset': `${leaf.offsetPx}px`,
                '--sl-leaf-inset': `${leaf.insetPx}px`,
                '--sl-leaf-opacity': leaf.opacity,
                zIndex: 10 - leaf.index,
              } as CSSProperties
            }
          >
            <h3 className="sl-liquid-leaf-title">{layer.title}</h3>
            {layer.body ? <p className="sl-liquid-leaf-body">{layer.body}</p> : null}
          </article>
        );
      })}
      {hidden > 0 ? (
        <p data-slot="liquid-glass-more" className="sl-liquid-more">
          {hidden === 1 ? 'One more section continues below.' : `${hidden} more sections continue below.`}
        </p>
      ) : null}
    </section>
  );
}
