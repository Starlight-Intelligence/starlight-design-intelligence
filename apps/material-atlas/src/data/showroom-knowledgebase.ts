// Real 72-node, 120-edge structured knowledge graph + 6 visualization engine profiles,
// 8 marketplace visual specimens, competitor matrix, and 5-domain estate topology.

export type KnowledgeDomainId =
  | 'optical'
  | 'arcanea'
  | 'palace'
  | 'liquid'
  | 'editorial'
  | 'agent-canvas';

export type VisualizationModeId =
  | 'constellation'
  | 'spatial-canvas'
  | 'orbital-palace'
  | 'liquid-field'
  | 'editorial-tome'
  | 'density-atlas';

export type DeployTargetId = 'cloudflare' | 'vercel' | 'localhost';

export interface KnowledgeDomainCluster {
  id: KnowledgeDomainId;
  name: string;
  tagline: string;
  accentHex: string;
  anchorX: number;
  anchorY: number;
  thumbnail: string;
  productionDomain: string;
}

export interface KnowledgeNode {
  id: string;
  label: string;
  domain: KnowledgeDomainId;
  kind: 'primitive' | 'dataset' | 'shader' | 'world' | 'kit';
  summary: string;
  thumbnail: string;
  x: number;
  y: number;
  weight: number;
  connections: string[];
}

export interface VisualizationModeSpec {
  id: VisualizationModeId;
  label: string;
  engine: string;
  paradigm: string;
  ossReference: string;
  idealScale: string;
  gpuBudget: string;
  cpuLoad: string;
  ramMb: string;
  bundleKb: string;
  targets: Record<
    DeployTargetId,
    {
      label: string;
      footprint: string;
      coldStart: string;
      command: string;
    }
  >;
}

export interface MarketplaceSpecimen {
  id: string;
  title: string;
  outcome: string;
  category: 'Kit' | 'Engine' | 'Portal' | 'OSS';
  priceLabel: string;
  previewImage: string;
  href: string;
  external?: boolean;
  engineBadge: string;
}

export interface CompetitorBenchmarkRow {
  platform: string;
  coreFocus: string;
  pricingModel: string;
  limitationVsStarlight: string;
  starlightEdge: string;
}

export interface LiveEstateDestination {
  domain: string;
  brand: string;
  role: string;
  status: string;
}

export const KNOWLEDGE_CLUSTERS: readonly KnowledgeDomainCluster[] = [
  {
    id: 'optical',
    name: 'Optical Systems',
    tagline: 'Refractive lenses & telemetry',
    accentHex: '#a7b3c4',
    anchorX: 0.24,
    anchorY: 0.30,
    thumbnail: '/assets/web/optical-glass.webp',
    productionDomain: 'starlightintelligence.ai',
  },
  {
    id: 'arcanea',
    name: 'Arcanea Worlds',
    tagline: 'Damascus steel & mana realms',
    accentHex: '#c8b993',
    anchorX: 0.76,
    anchorY: 0.28,
    thumbnail: '/assets/web/hero-arcanea-portal.webp',
    productionDomain: 'www.arcanea.ai',
  },
  {
    id: 'palace',
    name: 'Mind Palace',
    tagline: '3D spatial memory architecture',
    accentHex: '#67d6ff',
    anchorX: 0.50,
    anchorY: 0.22,
    thumbnail: '/assets/web/object-orbital-prism.webp',
    productionDomain: 'frankx.ai',
  },
  {
    id: 'liquid',
    name: 'Fluid Shaders',
    tagline: 'WebGL2 metaball optics',
    accentHex: '#88b8ff',
    anchorX: 0.22,
    anchorY: 0.72,
    thumbnail: '/assets/web/spectral-glass.webp',
    productionDomain: 'starlightintelligence.ai',
  },
  {
    id: 'editorial',
    name: 'Collector Press',
    tagline: 'Leather, foil & manuscripts',
    accentHex: '#d8b47c',
    anchorX: 0.77,
    anchorY: 0.73,
    thumbnail: '/assets/web/hero-dragonhearts-edition.webp',
    productionDomain: 'frankx.ai',
  },
  {
    id: 'agent-canvas',
    name: 'Agent Canvas',
    tagline: 'Multi-node synthesis boards',
    accentHex: '#7de2c6',
    anchorX: 0.50,
    anchorY: 0.78,
    thumbnail: '/assets/web/hero-gencreator-studio.webp',
    productionDomain: 'gencreator.ai',
  },
];

const CLUSTER_TOPICS: Record<KnowledgeDomainId, Array<[string, KnowledgeNode['kind'], string]>> = {
  optical: [
    ['Crown Glass IOR 1.52', 'primitive', 'Single-pass desktop refraction gated under 8 ms.'],
    ['Satin Titanium Rim', 'primitive', 'Brushed anisotropic metalness 0.92 with 1024px maps.'],
    ['Honed Obsidian Core', 'primitive', 'Dark stone specular bevels with AO crevice shadow.'],
    ['gl.finish() Frame Probe', 'shader', '12-frame median GPU gate downgrading weak devices cleanly.'],
    ['PBR Channel Soloing', 'shader', 'Live isolation of albedo, normal, roughness, metalness, AO.'],
    ['Orbital Gimbal Rig', 'primitive', 'Procedural concentric rings lit by PMREM studio environment.'],
    ['Reduce-Motion Bypass', 'kit', 'Zero-animation crisp poster path honored on OS preference.'],
    ['Save-Data Guardrail', 'kit', 'Skips WebGL download on metered or low-RAM mobile devices.'],
    ['Public /r JSON Server', 'dataset', '17 shadcn modules distributed globally with edge caching.'],
    ['Atelier Meridian Theme', 'kit', 'Fresh Next.js install rebranded purely via CSS custom props.'],
    ['Planes Type Scale', 'primitive', 'Tight -0.045em pearl headlines paired with steel accents.'],
    ['Hero 350 KB Cap', 'dataset', 'Strict Tier B WebP derivative budget protecting LCP <= 2.5s.'],
  ],
  arcanea: [
    ['Dragonsteel Damascus', 'primitive', 'Folded dark steel layers with gold rune inlay maps.'],
    ['Mana Crystal Vault', 'primitive', 'Subsurface cyan azure glow calibrated at IOR 1.77.'],
    ['Runic Gold Filigree', 'primitive', 'High-reflectance antique brass ornament system.'],
    ['Celestial Stone Gate', 'world', 'Carved twilight basalt architecture for world thresholds.'],
    ['Dragonscale Carapace', 'world', 'Iridescent micro-facet normal map for creature shaders.'],
    ['Ten Gates Cosmology', 'dataset', 'Interactive Foundation-to-Source progression index.'],
    ['Lumina & Nero Duality', 'dataset', 'Form and Fertile Void design tokens in CSS custom props.'],
    ['Luminor Rank Taxonomy', 'dataset', 'Canon-verified Academy hierarchy separated from entity types.'],
    ['World Portal Header', 'primitive', 'Cormorant Garamond serif stage with depth scrim.'],
    ['Citadel Horizon Film', 'world', 'Queued Veo ambient reservoir loop anchored by Tier B WebP.'],
    ['Sigil Crest Vector', 'primitive', '24 scalable SVG ornaments tuned for stroke weight parity.'],
    ['Draco GLB Pipeline', 'shader', 'Workflow for converting sculpt masters to <= 3 MB web meshes.'],
  ],
  palace: [
    ['Semantic Vault Topology', 'dataset', '6-room cognitive memory graph indexed for sub-10ms lookup.'],
    ['FTS5 Hybrid Index', 'dataset', 'BM25 + vector RRF fusion connecting docs, code, and decisions.'],
    ['Knowledge Tree Nodes', 'dataset', 'Capability progression linking concept, proof, and skill.'],
    ['Cosmograph Scale Profile', 'shader', 'WebGPU pattern engineered for 100k+ node force clustering.'],
    ['Sigma.js Graphology', 'shader', 'WebGL graph engine with custom edge pulse shaders.'],
    ['Spatial Portal Rooms', 'world', 'Camera-tracked 3D memory wing transitions with keyboard hints.'],
    ['Contradiction Diff Lens', 'kit', 'Highlights conflicting sources before insights promote.'],
    ['Decision Lineage Trace', 'dataset', 'Connects strategic architectural choices to verified PRs.'],
    ['Cross-Brand Bridge', 'dataset', 'Routes shared visual intelligence without merging identities.'],
    ['Local-First Sync Log', 'dataset', 'Append-only event log safe for multi-device Syncthing.'],
    ['Focus Dimming Halo', 'shader', 'Subdues unrelated edges during pointer hover exploration.'],
    ['Camera Landmark Bookmarks', 'kit', 'One-click viewport jumps across cluster coordinates.'],
  ],
  liquid: [
    ['Polynomial smin SDF', 'shader', 'Smooth-minimum WebGL2 distance field fusing orbiting blobs.'],
    ['starlight-liquid Field', 'shader', 'Dependency-free ESM + CSS metaball surface under 17 KB.'],
    ['Meniscus Rim Shader', 'shader', 'Directional normal sheen selling liquid glass over flat blobs.'],
    ['Pointer Mass Coupling', 'shader', 'Low-latency mouse force field warping fluid viscosity.'],
    ['Anti-Banding Film Grain', 'shader', 'Per-pixel dither suppressing dark-surface gradient steps.'],
    ['Magnetic Pill Detent', 'primitive', 'Pointer-proximity spring snap without layout reflow.'],
    ['Liquid Form Focus', 'primitive', 'Fluid border glow without mutating React DOM wrappers.'],
    ['Paper Shaders Mesh', 'shader', 'Procedural voronoi and caustic texture recipes for heroes.'],
    ['Unicorn WebGL Layering', 'shader', 'Benchmark reference for visual multi-pass shader composition.'],
    ['Tiered GPU Governor', 'kit', 'Monitors live rAF ms and steps down automatically under load.'],
    ['Bubble Scroll Parallax', 'shader', 'Scroll-linked y-velocity offset throttled to 60 fps.'],
    ['Offscreen RAF Freeze', 'kit', 'IntersectionObserver pauses shader ticks outside viewport.'],
  ],
  editorial: [
    ['Embossed Calfskin Map', 'primitive', 'Tactile leather grain normal & cavity maps for book covers.'],
    ['Gilded Page Block', 'primitive', 'Specular gold leaf shader for collector edition showcases.'],
    ['Archival Parchment', 'primitive', 'Warm organic fiber paper texture calibrated for serif legibility.'],
    ['Dragonhearts Monograph', 'kit', '$125 to $250 collector edition comparison & gallery shell.'],
    ['Warm Gallery Inversion', 'primitive', 'Museum-lit ivory spread contrast breaking long dark scrolls.'],
    ['Instrument Serif Accent', 'primitive', 'Restrained editorial italics paired with tabular mono specs.'],
    ['Plate Inspection Zoom', 'kit', 'Keyboard-accessible high-res macro specimen switcher.'],
    ['Staged Checkout Gate', 'kit', 'Fail-closed webhook & signed R2 zip delivery verifier.'],
    ['Author Website Archetype', 'kit', 'Zero-clutter typography-led landing page for fiction houses.'],
    ['ACEScg 16-Bit Master', 'dataset', 'Archival EXR storage tier separated from fast WebP delivery.'],
    ['Bookbinding Spec Ledger', 'dataset', 'Hairline technical table replacing noisy promotional cards.'],
    ['FrankX Research Spread', 'world', 'Long-form architectural narrative paired with proof artifacts.'],
  ],
  'agent-canvas': [
    ['Spatial Card Board', 'kit', 'Heptabase-inspired freeform cluster whiteboard with bezier links.'],
    ['tldraw Canvas Bridge', 'shader', 'Infinite vector/UI frame SDK benchmarked for custom nodes.'],
    ['React Flow Spec Nodes', 'shader', 'Rich React interactive workflow nodes under 1,000 items.'],
    ['Agent Synthesis Canvas', 'dataset', 'Tracks multi-perspective design briefs cleanly across modules.'],
    ['21st.dev Registry Flow', 'kit', 'Copy-paste shadcn URL distribution compatible with AI editors.'],
    ['v0 Art-Directed Packet', 'dataset', 'Structured experience manifest preventing generic template slop.'],
    ['Cloudflare Workers Edge', 'dataset', '0 ms cold start static/Wasm delivery on *.workers.dev.'],
    ['Vercel App Router Edge', 'dataset', 'Dynamic RSC preview branches & Edge middleware routing.'],
    ['Localhost Dev Sandbox', 'dataset', 'Full GPU/RAM hardware headroom for heavy Blender/Three scenes.'],
    ['Prompt-to-Scene Mapper', 'kit', 'Translates natural-language taste targets to shader uniforms.'],
    ['Living Artifact Demo', 'primitive', 'WAI-ARIA keyboard tabs proving live product output above fold.'],
    ['Instant Staging Previews', 'kit', 'Edge preview deployments isolating unmerged visual changes.'],
  ],
};

function buildKnowledgeGraph(): { nodes: KnowledgeNode[]; edgeCount: number } {
  const nodes: KnowledgeNode[] = [];
  const clusterOrder = KNOWLEDGE_CLUSTERS;

  clusterOrder.forEach((cluster, cIdx) => {
    const entries = CLUSTER_TOPICS[cluster.id];
    entries.forEach(([label, kind, summary], nIdx) => {
      const angle = (nIdx / entries.length) * Math.PI * 2 + cIdx * 0.45;
      const radiusX = 0.08 + (nIdx % 3) * 0.044;
      const radiusY = 0.075 + ((nIdx + 1) % 3) * 0.04;
      const x = Math.max(0.06, Math.min(0.94, cluster.anchorX + Math.cos(angle) * radiusX));
      const y = Math.max(0.08, Math.min(0.92, cluster.anchorY + Math.sin(angle) * radiusY));
      nodes.push({
        id: `${cluster.id}-${nIdx + 1}`,
        label,
        domain: cluster.id,
        kind,
        summary,
        thumbnail: cluster.thumbnail,
        x,
        y,
        weight: nIdx < 3 ? 3 : nIdx < 7 ? 2 : 1,
        connections: [],
      });
    });
  });

  // Deterministic 120-edge topology: cluster ring + hub chords + cross-domain bridges
  let edgeCount = 0;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const link = (aId: string, bId: string) => {
    const a = nodeMap.get(aId);
    const b = nodeMap.get(bId);
    if (!a || !b || a.id === b.id || a.connections.includes(b.id)) return;
    a.connections.push(b.id);
    b.connections.push(a.id);
    edgeCount++;
  };

  clusterOrder.forEach((cluster, cIdx) => {
    const count = CLUSTER_TOPICS[cluster.id].length;
    for (let i = 0; i < count; i++) {
      // Cluster perimeter ring + spoke to hub node #1
      link(`${cluster.id}-${i + 1}`, `${cluster.id}-${((i + 1) % count) + 1}`);
      if (i >= 2 && i % 2 === 0) {
        link(`${cluster.id}-1`, `${cluster.id}-${i + 1}`);
      }
    }
    // Bridge to neighboring domain clusters
    const nextCluster = clusterOrder[(cIdx + 1) % clusterOrder.length]!;
    const oppCluster = clusterOrder[(cIdx + 2) % clusterOrder.length]!;
    link(`${cluster.id}-1`, `${nextCluster.id}-1`);
    link(`${cluster.id}-4`, `${oppCluster.id}-2`);
    link(`${cluster.id}-9`, `${nextCluster.id}-6`);
  });

  return { nodes, edgeCount };
}

const built = buildKnowledgeGraph();
export const SHOWROOM_NODES: readonly KnowledgeNode[] = built.nodes;
export const SHOWROOM_EDGE_COUNT: number = built.edgeCount;

export const VISUALIZATION_MODES: readonly VisualizationModeSpec[] = [
  {
    id: 'constellation',
    label: 'Constellation',
    engine: 'HiDPI Canvas2D Physics',
    paradigm: 'Cosmograph / Sigma Graph Explorer',
    ossReference: 'Sigma.js / Graphology / Cosmograph pattern',
    idealScale: '1k - 250k nodes (WebGL/GPU tier)',
    gpuBudget: '0.6 - 1.4 ms',
    cpuLoad: '3 - 6% main thread',
    ramMb: '28 - 45 MB',
    bundleKb: '0 KB extra (native Canvas)',
    targets: {
      cloudflare: {
        label: 'Cloudflare Workers Static',
        footprint: 'Pure static HTML/JS · 0 ms cold start',
        coldStart: '< 15 ms TTFB globally',
        command: 'npx wrangler deploy --name kb-constellation-preview',
      },
      vercel: {
        label: 'Vercel Edge + RSC',
        footprint: 'Next.js App Router + edge OG previews',
        coldStart: '< 35 ms edge hit',
        command: 'vercel deploy',
      },
      localhost: {
        label: 'Localhost Studio',
        footprint: 'Live JSONL file watcher + WebGPU headroom',
        coldStart: 'Instant HMR (< 120 ms)',
        command: 'pnpm --filter @starlight/materials-atlas dev',
      },
    },
  },
  {
    id: 'spatial-canvas',
    label: 'Spatial Canvas',
    engine: 'DOM + SVG Bezier Board',
    paradigm: 'Heptabase / Cosmos.so / tldraw Research Board',
    ossReference: 'tldraw / React Flow / Cosmos pattern',
    idealScale: '40 - 1,000 rich media cards',
    gpuBudget: 'Composite only (~0.4 ms)',
    cpuLoad: '2 - 5% on pan/drag',
    ramMb: '35 - 70 MB (bitmap decode)',
    bundleKb: '~18 KB interactive transform layer',
    targets: {
      cloudflare: {
        label: 'Cloudflare R2 + Workers',
        footprint: 'Media thumbnails cached at edge via R2',
        coldStart: '< 20 ms cached assets',
        command: 'npx wrangler deploy --name kb-spatial-board',
      },
      vercel: {
        label: 'Vercel Next.js + Fluid Compute',
        footprint: 'Collaborative persistence via Supabase/D1',
        coldStart: '< 50 ms edge read',
        command: 'vercel deploy',
      },
      localhost: {
        label: 'Localhost Infinite Canvas',
        footprint: 'Unrestricted local filesystem vault reads',
        coldStart: 'Zero network latency',
        command: 'pnpm --filter @starlight/materials-atlas dev',
      },
    },
  },
  {
    id: 'orbital-palace',
    label: '3D Palace',
    engine: 'Three.js Procedural WebGL',
    paradigm: 'Lusion / Interactive 3D Memory Sanctuary',
    ossReference: 'Three.js + RoomEnvironment + Instanced Monoliths',
    idealScale: '6 - 500 sculptural clusters',
    gpuBudget: '0.3 - 3.2 ms (8 ms probe cap)',
    cpuLoad: '4 - 8% frame loop',
    ramMb: '65 - 110 MB GPU textures',
    bundleKb: '~145 KB async dynamic Three chunk',
    targets: {
      cloudflare: {
        label: 'Cloudflare R2 Draco GLB CDN',
        footprint: 'Range-cached .glb + EXR assets from R2',
        coldStart: 'Static SSR poster first (< 350 KB)',
        command: 'npx wrangler deploy --name kb-orbital-palace',
      },
      vercel: {
        label: 'Vercel Dynamic Three Route',
        footprint: 'Client-only chunk with zero SSR overhead',
        coldStart: 'Static HTML shell immediate',
        command: 'vercel deploy',
      },
      localhost: {
        label: 'Localhost GPU Profiler',
        footprint: 'Full 120 Hz + Blender Cycles EXR authoring',
        coldStart: 'Native GPU debugging',
        command: 'pnpm --filter @starlight/materials-atlas dev',
      },
    },
  },
  {
    id: 'liquid-field',
    label: 'Liquid Field',
    engine: 'starlight-liquid WebGL2 SDF',
    paradigm: 'Unicorn Studio / Paper Shaders Fluid Mesh',
    ossReference: 'Built-in WebGL2 smooth-min metaball fragment shader',
    idealScale: 'Ambient fluid storytelling + capsules',
    gpuBudget: '0.5 - 1.9 ms (low-power GL2)',
    cpuLoad: '< 2% uniform update',
    ramMb: '18 - 30 MB',
    bundleKb: '11.6 KB zero-dependency ESM',
    targets: {
      cloudflare: {
        label: 'Cloudflare Zero-Dep Static',
        footprint: 'No React/Three runtime needed anywhere',
        coldStart: '< 10 ms tiny worker payload',
        command: 'npx wrangler deploy --name kb-liquid-field',
      },
      vercel: {
        label: 'Vercel Zero-CSS-Bloat Surface',
        footprint: 'Drops straight into Next.js via LiquidField',
        coldStart: 'First-paint CSS gradient instant',
        command: 'vercel deploy',
      },
      localhost: {
        label: 'Localhost Shader Sandbox',
        footprint: 'Live tint + pointer force tuning on HMR',
        coldStart: 'node scripts/serve-demo.mjs',
        command: 'pnpm --filter @starlight/materials-atlas dev',
      },
    },
  },
  {
    id: 'editorial-tome',
    label: 'Editorial',
    engine: 'CSS Print & Exhibition Grid',
    paradigm: 'Dragonsteel / Savee / Apple Monograph',
    ossReference: 'Museum Light-Stage Typography + Macro Stills',
    idealScale: 'Long-form research, books & collector editions',
    gpuBudget: '0 ms (Pure CSS compositor)',
    cpuLoad: '< 1% static scroll',
    ramMb: '16 - 28 MB',
    bundleKb: '0 KB JS overhead',
    targets: {
      cloudflare: {
        label: 'Cloudflare Ultra-Fast Static',
        footprint: '99-100 Lighthouse Performance target',
        coldStart: '< 12 ms HTML edge hit',
        command: 'npx wrangler deploy --name kb-editorial-press',
      },
      vercel: {
        label: 'Vercel ISR MDX Books & Essays',
        footprint: 'Instant on-demand revalidation per chapter',
        coldStart: '< 25 ms CDN edge cache',
        command: 'vercel deploy',
      },
      localhost: {
        label: 'Localhost Single-File Export',
        footprint: 'Zero-CDN HTML snapshots runnable offline',
        coldStart: 'Instant file:// load',
        command: 'node apps/material-atlas/scripts/build-standalone-portal.mjs',
      },
    },
  },
  {
    id: 'density-atlas',
    label: 'Density Atlas',
    engine: 'Vector Scatter & Proportion Matrix',
    paradigm: 'Observable Plot / Linear Insights Landscape',
    ossReference: 'Observable + DuckDB-Wasm ready coordinate view',
    idealScale: '100 - 50k tabular knowledge records',
    gpuBudget: '0 - 0.5 ms vector composite',
    cpuLoad: '2 - 4% filter pass',
    ramMb: '24 - 40 MB',
    bundleKb: '2 KB React + ARIA focus ring',
    targets: {
      cloudflare: {
        label: 'Cloudflare D1 + Static JSON',
        footprint: 'Sub-millisecond SQLite index queries at edge',
        coldStart: '< 18 ms query response',
        command: 'npx wrangler deploy --name kb-density-atlas',
      },
      vercel: {
        label: 'Vercel Postgres / DuckDB',
        footprint: 'Server-filtered datasets with instant URL state',
        coldStart: '< 40 ms serverless edge',
        command: 'vercel deploy',
      },
      localhost: {
        label: 'Localhost DuckDB-Wasm',
        footprint: 'Client-side parquet/JSONL analytics in browser',
        coldStart: 'Zero backend required',
        command: 'pnpm --filter @starlight/materials-atlas dev',
      },
    },
  },
];

export const MARKETPLACE_SPECIMENS: readonly MarketplaceSpecimen[] = [
  {
    id: 'spec-optical-kit',
    title: 'Optical Intelligence Kit',
    outcome: '3D Orbital Lens + Next.js starter kit',
    category: 'Kit',
    priceLabel: 'EUR 197 Kit',
    previewImage: '/assets/web/hero-starlight-orbital.webp',
    href: '/flagships/optical-intelligence',
    engineBadge: 'Three.js <= 8 ms',
  },
  {
    id: 'spec-spatial-palace',
    title: 'Spatial Mind Palace',
    outcome: '72-node constellation & infinite board',
    category: 'Engine',
    priceLabel: 'Open Registry',
    previewImage: '/assets/web/object-orbital-prism.webp',
    href: '#showroom-stage',
    engineBadge: 'Canvas2D + SVG',
  },
  {
    id: 'spec-liquid-field',
    title: 'Liquid Metaball Optics',
    outcome: 'Zero-dep WebGL2 smooth-min fluid backdrop',
    category: 'Engine',
    priceLabel: 'Studio Preview',
    previewImage: '/assets/web/spectral-glass.webp',
    href: '#showroom-stage',
    engineBadge: 'WebGL2 11.6 KB',
  },
  {
    id: 'spec-arcanea-portal',
    title: 'Arcanea Worldforge',
    outcome: 'Mythic world portal + Damascus PBR',
    category: 'Portal',
    priceLabel: 'EUR 149 Kit',
    previewImage: '/assets/web/hero-arcanea-portal.webp',
    href: '/flagships/arcanea-worldforge',
    engineBadge: 'PBR 5-Map',
  },
  {
    id: 'spec-dragonhearts',
    title: 'Dragonhearts Press',
    outcome: 'Tactile leather & gilded tome editions',
    category: 'Portal',
    priceLabel: 'EUR 149 Kit',
    previewImage: '/assets/web/hero-dragonhearts-edition.webp',
    href: '/materials?material=embossed-leather',
    engineBadge: 'Print + Foil',
  },
  {
    id: 'spec-atelier-meridian',
    title: 'Atelier Meridian Proof',
    outcome: 'Buyer Next.js rebrand via CSS tokens',
    category: 'Kit',
    priceLabel: 'Live Demo',
    previewImage: '/assets/web/optical-glass.webp',
    href: 'https://atelier-meridian-kit-preview.frankxai.workers.dev/',
    external: true,
    engineBadge: 'Next 16 Export',
  },
  {
    id: 'spec-material-atlas',
    title: '15-Surface PBR Atlas',
    outcome: '6 seamless 1024px WebP texture packs',
    category: 'OSS',
    priceLabel: 'Apache-2.0',
    previewImage: '/assets/web/dragonsteel.webp',
    href: '/materials?material=dragonsteel',
    engineBadge: '52 Verified Maps',
  },
  {
    id: 'spec-public-registry',
    title: 'Public shadcn Registry',
    outcome: '17 live /r JSON modules + Workers CLI guide',
    category: 'OSS',
    priceLabel: 'Free HTTPS',
    previewImage: '/assets/web/hero-gencreator-studio.webp',
    href: '/experiments',
    engineBadge: 'Open JSON',
  },
];

export const COMPETITOR_BENCHMARK_ROWS: readonly CompetitorBenchmarkRow[] = [
  {
    platform: 'Starlight Marketplace',
    coreFocus: 'Knowledgebase visualization + PBR materials + full Next.js 16 kits',
    pricingModel: 'Free Apache-2.0 /r registry + EUR 29-197 commercial kits',
    limitationVsStarlight: 'Reference baseline',
    starlightEdge: 'Same knowledgebase runs live across 6 engines with measured GPU/RAM telemetry.',
  },
  {
    platform: '21st.dev',
    coreFocus: 'Community UI blocks, Magic Chat, MCP registry for coding agents',
    pricingModel: 'Free (2/day) / Pro from $6 per month',
    limitationVsStarlight: 'Mixed community styles; no cohesive PBR material or knowledge-graph layer.',
    starlightEdge: 'Unified 5-universe tokens + 52 verified DAM assets + hardware-gated WebGL.',
  },
  {
    platform: 'Aceternity UI Pro',
    coreFocus: '200+ animated Framer/Tailwind marketing components & SaaS blocks',
    pricingModel: 'Free basics / Pro ~$169 - $199 licenses',
    limitationVsStarlight: 'Dark SaaS glow signature repeats fast; zero 3D PBR material pipeline.',
    starlightEdge: 'Anti-slop enforcement, Distinct Arcanea/Editorial modes, R2 + Polar kit scripts.',
  },
  {
    platform: 'Magic UI Pro',
    coreFocus: 'Startup hero effects, border beams, retro grids & landing templates',
    pricingModel: 'Free MIT OSS / Pro $199 one-time (templates from $49)',
    limitationVsStarlight: 'Primarily micro-effects for SaaS pages; not a knowledge-graph visualizer.',
    starlightEdge: 'Ships interactive 72-node constellation, infinite board, and 3D palace engines.',
  },
  {
    platform: 'Unicorn Studio',
    coreFocus: 'No-code layered WebGL shader & glass canvas editor',
    pricingModel: 'Free tier (badged) / Legend ~$14/mo',
    limitationVsStarlight: 'Cloud editor lock-in for commercial 4K/unbranded code workflows.',
    starlightEdge: 'Self-owned starlight-liquid WebGL2 + Cloudflare/Vercel/Localhost zero lock-in.',
  },
  {
    platform: 'Cosmos.so & Heptabase',
    coreFocus: 'Spatial aesthetic curation & visual whiteboard research tools',
    pricingModel: 'Closed SaaS subscriptions',
    limitationVsStarlight: 'Closed apps; you cannot install their canvas primitives into your own website.',
    starlightEdge: 'Open shadcn components & boilerplates you deploy directly onto your own domains.',
  },
];

export const ESTATE_PRODUCTION_DOMAINS: readonly LiveEstateDestination[] = [
  {
    domain: 'https://starlightintelligence.ai',
    brand: 'Starlight Intelligence',
    role: 'Optical Intelligence flagship & public Experience Marketplace',
    status: 'HTTP 200 Live',
  },
  {
    domain: 'https://www.arcanea.ai',
    brand: 'Arcanea',
    role: 'Mythic realism world portals, Academies & collector lore',
    status: 'HTTP 200 Live',
  },
  {
    domain: 'https://frankx.ai',
    brand: 'FrankX',
    role: 'Editorial authority, books & interactive Mind Palace',
    status: 'HTTP 200 Live',
  },
  {
    domain: 'https://gencreator.ai',
    brand: 'GenCreator',
    role: 'Agent Canvas & AI-native creator operating system',
    status: 'HTTP 200 Live',
  },
  {
    domain: 'https://starlightintelligence.org',
    brand: 'Starlight Open Research',
    role: 'Open Knowledge Tree, SIP protocol & benchmarks',
    status: 'HTTP 200 Live',
  },
];
