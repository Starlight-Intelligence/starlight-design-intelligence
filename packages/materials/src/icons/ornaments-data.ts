import type { UniverseId } from '../catalog/types.ts';

export type OrnamentCategory = 'universe-mark' | 'pattern-glyph' | 'pbr-channel' | 'collector-ornament';

export interface VectorOrnamentSpec {
  id: string;
  name: string;
  category: OrnamentCategory;
  universe: UniverseId | 'shared';
  purpose: string;
  viewBox: '0 0 24 24';
  strokeWidth: number;
  paths: readonly string[];
  circles?: readonly { cx: number; cy: number; r: number; fill?: boolean }[];
}

export const VECTOR_ORNAMENTS: readonly VectorOrnamentSpec[] = [
  // 5 Universe Marks
  {
    id: 'orbital-prism-mark',
    name: 'Orbital prism mark',
    category: 'universe-mark',
    universe: 'starlight',
    purpose: 'Primary Starlight Intelligence geometric emblem tested monochrome at 16px and 32px.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4.8 15.2a9 3.6 -24 1 0 14.4 -6.4a9 3.6 -24 1 0 -14.4 6.4'],
    circles: [
      { cx: 12, cy: 12, r: 8.5 },
      { cx: 12, cy: 12, r: 1.5, fill: true },
    ],
  },
  {
    id: 'edition-folio-grid',
    name: 'Edition folio grid',
    category: 'universe-mark',
    universe: 'gencreator',
    purpose: 'Print-inspired grid seal for authored GenCreator releases and editorial kits.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5Z', 'M9 4v16', 'M4 9h16'],
    circles: [{ cx: 14.5, cy: 14.5, r: 2.2 }],
  },
  {
    id: 'citadel-facet-sigil',
    name: 'Citadel facet sigil',
    category: 'universe-mark',
    universe: 'arcanea',
    purpose: 'Crystal cleavage diamond marker for Arcanea world portals and canon chapters.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M12 2.5 19.5 12 12 21.5 4.5 12Z', 'M12 6.5 16 12 12 17.5 8 12Z', 'M12 2.5v4', 'M12 17.5v4'],
  },
  {
    id: 'dragonhearts-clasp',
    name: 'Collector tome clasp',
    category: 'universe-mark',
    universe: 'dragonhearts',
    purpose: 'Heirloom binding and embossed cover mark for Dragonhearts collector editions.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M5.5 4.5h11a2 2 0 0 1 2 2v13h-11a2 2 0 0 0-2 2V4.5Z', 'M5.5 19.5a2 2 0 0 1 2-2h11', 'M12 8.5l2.2 2.5L12 13.5 9.8 11Z'],
  },
  {
    id: 'architect-truss',
    name: 'Architect structural mark',
    category: 'universe-mark',
    universe: 'frankx',
    purpose: 'Executive architecture proof badge and telemetry rail anchor for FrankX.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4 18V6l8 5 8-5v12', 'M12 11v7', 'M4 18h16'],
  },

  // 6 Experience Pattern Glyphs
  {
    id: 'pattern-product-reveal',
    name: 'Reveal aperture',
    category: 'pattern-glyph',
    universe: 'starlight',
    purpose: 'Pattern 01 sculptural product reveal and scroll-driven focal iris.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4 12h4', 'M16 12h4', 'M12 4v4', 'M12 16v4'],
    circles: [
      { cx: 12, cy: 12, r: 8 },
      { cx: 12, cy: 12, r: 3 },
    ],
  },
  {
    id: 'pattern-living-demo',
    name: 'Live artifact frame',
    category: 'pattern-glyph',
    universe: 'gencreator',
    purpose: 'Pattern 02 interactive product canvas and real-state proof container.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z', 'M4 9h16', 'M9 14l2 2 4-4'],
  },
  {
    id: 'pattern-world-portal',
    name: 'Threshold arch',
    category: 'pattern-glyph',
    universe: 'arcanea',
    purpose: 'Pattern 03 monumental threshold arch leading into living world hubs.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M5 20V11a7 7 0 0 1 14 0v9', 'M8.5 20v-8.5a3.5 3.5 0 0 1 7 0V20', 'M3 20h18'],
  },
  {
    id: 'pattern-collector-edition',
    name: 'Gilded slipcase',
    category: 'pattern-glyph',
    universe: 'dragonhearts',
    purpose: 'Pattern 04 slipcase, spine rib, and gilded fore-edge edition symbol.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M6 3h10l3 3v15H6Z', 'M6 7h10', 'M6 17h10', 'M16 3v18'],
  },
  {
    id: 'pattern-academy',
    name: 'Curriculum keystone',
    category: 'pattern-glyph',
    universe: 'frankx',
    purpose: 'Pattern 05 Academy cohort milestone and verified checkpoint glyph.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4 20h16', 'M6 17h12', 'M8 14V7l4-3 4 3v7'],
  },
  {
    id: 'pattern-living-gallery',
    name: 'Curated exhibition frame',
    category: 'pattern-glyph',
    universe: 'shared',
    purpose: 'Pattern 06 museum specimen frame with corner provenance tick.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4 4h16v16H4Z', 'M8 8h8v8H8Z', 'M16 16l4 4'],
  },

  // 7 PBR, Shader & DAM Channel Icons
  {
    id: 'pbr-channel-cube',
    name: 'PBR shader node',
    category: 'pbr-channel',
    universe: 'shared',
    purpose: 'Represents full albedo, normal, roughness, metalness, and AO map sets.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3Z', 'M12 12l7.5-4.3', 'M12 12v9', 'M12 12L4.5 7.7'],
  },
  {
    id: 'caustic-aperture',
    name: 'Optical caustic refraction',
    category: 'pbr-channel',
    universe: 'starlight',
    purpose: 'Indicates live WebGL refraction probe and Snell IOR dispersion.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M12 3l3.2 9L12 21', 'M3 12l9-3.2L21 12'],
    circles: [{ cx: 12, cy: 12, r: 9 }],
  },
  {
    id: 'lighting-rig-sun',
    name: 'Studio key light',
    category: 'pbr-channel',
    universe: 'shared',
    purpose: 'Indicates HDRI studio lighting rig angle and color temperature.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M12 2v3', 'M12 19v3', 'M4.9 4.9l2.1 2.1', 'M17 17l2.1 2.1', 'M2 12h3', 'M19 12h3'],
    circles: [{ cx: 12, cy: 12, r: 4 }],
  },
  {
    id: 'normal-tangent-vector',
    name: 'Normal tangent vector',
    category: 'pbr-channel',
    universe: 'shared',
    purpose: 'Indicates 16-bit OpenGL normal and displacement height maps.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4 18l8-4 8 4', 'M12 14V4', 'M9 7l3-3 3 3'],
  },
  {
    id: 'dam-r2-vault',
    name: 'R2 archival fabric',
    category: 'pbr-channel',
    universe: 'shared',
    purpose: 'Represents Cloudflare R2 + D1 + Vectorize starlight-dam storage.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3v10c0 1.7-3.6 3-8 3s-8-1.3-8-3Z', 'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3', 'M4 7c0 1.7 3.6 3 8 3s8-1.3 8-3'],
  },
  {
    id: 'vis-provenance-seal',
    name: 'VIS SHA-256 provenance',
    category: 'pbr-channel',
    universe: 'shared',
    purpose: 'Marks assets verified with .vis.provenance.json and cleared rights.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6Z', 'M9 12l2 2 4-4'],
  },
  {
    id: 'gpu-budget-gauge',
    name: 'Frame budget gauge',
    category: 'pbr-channel',
    universe: 'shared',
    purpose: 'Signals the 8 ms 12-frame gl.finish() probe and 1-GPU-surface limit.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.5,
    paths: ['M4.5 16.5a8.5 8.5 0 1 1 15 0', 'M12 13l4-4', 'M4 19h16'],
    circles: [{ cx: 12, cy: 13, r: 1.4, fill: true }],
  },

  // 6 Collector & Mythic Ornaments
  {
    id: 'folio-corner-filigree',
    name: 'Folio corner filigree',
    category: 'collector-ornament',
    universe: 'dragonhearts',
    purpose: 'Precision hairline SVG corner ornament for collector spreads and leather frames.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.4,
    paths: ['M3 21V5a2 2 0 0 1 2-2h16', 'M7 21V9a2 2 0 0 1 2-2h12', 'M7 11l4-4'],
    circles: [{ cx: 11.5, cy: 11.5, r: 1.5 }],
  },
  {
    id: 'section-fleuron',
    name: 'Editorial section fleuron',
    category: 'collector-ornament',
    universe: 'dragonhearts',
    purpose: 'Chapter break and collector colophon divider calibrated for serif prose.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.4,
    paths: ['M3 12h6', 'M15 12h6', 'M12 7l3 5-3 5-3-5Z'],
  },
  {
    id: 'damascus-wave-crest',
    name: 'Damascus fold crest',
    category: 'collector-ornament',
    universe: 'arcanea',
    purpose: 'Repeating forged-steel wave border inspired by Dragonsteel lamination.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.4,
    paths: ['M3 9c3-3 6-3 9 0s6 3 9 0', 'M3 15c3-3 6-3 9 0s6 3 9 0'],
  },
  {
    id: 'mana-lattice-node',
    name: 'Crystal lattice divider',
    category: 'collector-ornament',
    universe: 'arcanea',
    purpose: 'Hexagonal mineral cleavage ornament for Arcanea Academy cards.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.4,
    paths: ['M12 3l6.5 3.8v7.4L12 18l-6.5-3.8V6.8Z', 'M12 3v15', 'M5.5 6.8L18.5 14.2', 'M18.5 6.8L5.5 14.2'],
  },
  {
    id: 'cartographer-compass',
    name: 'Worldbuilder divider',
    category: 'collector-ornament',
    universe: 'dragonhearts',
    purpose: 'Brass architectural divider emblem for fantasy maps and collector endpapers.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.4,
    paths: ['M12 3L6 20', 'M12 3l6 17', 'M7.5 14h9'],
    circles: [{ cx: 12, cy: 4.5, r: 1.5 }],
  },
  {
    id: 'observatory-reticle',
    name: 'Observatory reticle',
    category: 'collector-ornament',
    universe: 'starlight',
    purpose: 'Fine-hairline optical alignment mark for dark observatory hero stages.',
    viewBox: '0 0 24 24',
    strokeWidth: 1.4,
    paths: ['M12 2v5', 'M12 17v5', 'M2 12h5', 'M17 12h5'],
    circles: [{ cx: 12, cy: 12, r: 6.5 }],
  },
];

export function renderOrnamentSvg(spec: VectorOrnamentSpec, size = 24): string {
  const pathNodes = spec.paths.map((d) => `  <path d="${d}" />`).join('\n');
  const circleNodes = (spec.circles ?? [])
    .map((c) =>
      c.fill
        ? `  <circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="currentColor" stroke="none" />`
        : `  <circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" />`
    )
    .join('\n');

  const body = [pathNodes, circleNodes].filter(Boolean).join('\n');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${spec.viewBox}" fill="none" stroke="currentColor" stroke-width="${spec.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`,
    body,
    '</svg>',
  ].join('\n');
}

export function renderOrnamentTsx(spec: VectorOrnamentSpec): string {
  const componentName = spec.id
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

  return [
    `export function ${componentName}Icon({ className = 'size-5' }: { className?: string }) {`,
    '  return (',
    renderOrnamentSvg(spec, 24).replace('width="24" height="24"', 'className={className}'),
    '  );',
    '}',
  ].join('\n');
}
