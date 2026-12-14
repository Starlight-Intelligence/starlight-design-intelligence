import type { UniverseId } from '@starlight/materials/catalog';
import { VECTOR_ORNAMENTS, type VectorOrnamentSpec } from '@starlight/materials/icons';

const UNIVERSE_GLYPH_IDS: Record<UniverseId, string> = {
  starlight: 'orbital-prism-mark',
  gencreator: 'edition-folio-grid',
  arcanea: 'citadel-facet-sigil',
  dragonhearts: 'dragonhearts-clasp',
  frankx: 'architect-truss',
};

export function RenderOrnamentSvg({
  spec,
  className = 'size-5',
}: {
  spec: VectorOrnamentSpec;
  className?: string;
}) {
  return (
    <svg
      viewBox={spec.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={spec.strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {spec.paths.map((d) => (
        <path key={d} d={d} />
      ))}
      {(spec.circles ?? []).map((c, idx) => (
        <circle
          key={`${c.cx}-${c.cy}-${idx}`}
          cx={c.cx}
          cy={c.cy}
          r={c.r}
          fill={c.fill ? 'currentColor' : 'none'}
          stroke={c.fill ? 'none' : 'currentColor'}
        />
      ))}
    </svg>
  );
}

export function UniverseGlyph({
  universe,
  className = 'size-5',
}: {
  universe: UniverseId;
  className?: string;
}) {
  const targetId = UNIVERSE_GLYPH_IDS[universe];
  const spec = VECTOR_ORNAMENTS.find((o) => o.id === targetId) ?? VECTOR_ORNAMENTS[0]!;
  return <RenderOrnamentSvg spec={spec} className={className} />;
}
