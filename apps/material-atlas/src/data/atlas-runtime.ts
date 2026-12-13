export interface ProgressLayer {
  id: string;
  layer: string;
  owner: string;
  status: 'Verified' | 'Built' | 'Pending deploy' | 'Draft pricing';
  detail: string;
  artifactPath: string;
}

export interface GeneratedAssetRecord {
  slug: string;
  title: string;
  kind: 'material-macro' | 'universe-hero';
  universe: string;
  aspect: string;
  webSrc: string;
  masterPath: string;
  provenancePath: string;
  webKb: number;
  masterKb: number;
  dimensions: string;
  tier: 'Tier B';
  prompt: string;
}

export interface SkillCatalogRecord {
  name: string;
  track: 'Art direction' | 'Material engineering' | 'Asset production' | 'Web experience' | 'Fantasy & publishing' | 'v0 & QA';
  origin: 'New in Atlas v1' | 'Existing canonical';
  distribution: 'Open source (MIT)' | 'Open pattern / proprietary assets';
  summary: string;
}

export const ESTATE_PROGRESS_LAYERS: readonly ProgressLayer[] = [
  {
    id: 'materials-pkg',
    layer: '@starlight/materials + shadcn registry',
    owner: 'packages/materials',
    status: 'Verified',
    detail: '15 materials, 5 visual universes, Experience Brief Compiler, 8 ms WebGL probe, and 12/12 passing tests.',
    artifactPath: 'packages/materials/src/catalog/materials-catalog.ts',
  },
  {
    id: 'master-assets',
    layer: 'Visual masters & WebP derivatives',
    owner: 'apps/material-atlas/public/assets',
    status: 'Verified',
    detail: '6 macro material masters + 4 universe 16:9 hero scenes generated natively, every WebP under 286 KB with .vis.provenance.json.',
    artifactPath: 'apps/material-atlas/public/assets/dam-ingest-manifest.json',
  },
  {
    id: 'portal-hub',
    layer: 'Material Atlas & Studio Hub',
    owner: 'apps/material-atlas',
    status: 'Built',
    detail: 'Static Cloudflare-ready Next.js 16 portal with Gallery, Spatial Canvas, Matrix, Lighting Lab, Vector Bench, and Brief Assembler.',
    artifactPath: 'apps/material-atlas/wrangler.jsonc',
  },
  {
    id: 'skills-playbook',
    layer: 'Webdesign skill library & playbook',
    owner: 'skills/ + playbooks/',
    status: 'Built',
    detail: '8 net-new cinematic web, PBR, Dragonhearts publishing, and v0 art-direction skills added beside 15 existing canonical skills.',
    artifactPath: 'playbooks/starlight-cinematic-web-system.md',
  },
  {
    id: 'dam-fabric',
    layer: 'starlight-dam R2 + D1 Worker',
    owner: 'repos/starlight-dam',
    status: 'Pending deploy',
    detail: '81 local tests passing; 780 existing R2 objects waiting for Frank-approved Cloudflare deploy and backfill.',
    artifactPath: 'apps/material-atlas/public/assets/dam-ingest-manifest.json',
  },
  {
    id: 'commercial-kits',
    layer: 'Experience Studio product ladder',
    owner: 'packages/materials + v0-template-os',
    status: 'Draft pricing',
    detail: 'Open skills + 7 proposed paid kits/sprints configured with safe demo-checkout boundaries until Frank approves live Stripe/Whop.',
    artifactPath: 'apps/material-atlas/app/studio/page.tsx',
  },
];

export const GENERATED_ASSETS: readonly GeneratedAssetRecord[] = [
  {
    slug: 'optical-glass',
    title: 'Optical Glass prism macro',
    kind: 'material-macro',
    universe: 'Starlight Intelligence',
    aspect: '4:3',
    webSrc: '/assets/web/optical-glass.webp',
    masterPath: '/assets/masters/optical-glass.jpg',
    provenancePath: '/assets/provenance/optical-glass.vis.provenance.json',
    webKb: 42.5,
    masterKb: 497.4,
    dimensions: '1152x864',
    tier: 'Tier B',
    prompt: '4:3 Leica studio macro photograph of a solid precision-cut optical crown glass prism beveled with brushed platinum rim resting on dark volcanic obsidian, clean champagne-gold and faint cyan caustic arc.',
  },
  {
    slug: 'obsidian',
    title: 'Honed Obsidian bevel macro',
    kind: 'material-macro',
    universe: 'Starlight Intelligence',
    aspect: '4:3',
    webSrc: '/assets/web/obsidian.webp',
    masterPath: '/assets/masters/obsidian.jpg',
    provenancePath: '/assets/provenance/obsidian.vis.provenance.json',
    webKb: 34.9,
    masterKb: 464.8,
    dimensions: '1152x864',
    tier: 'Tier B',
    prompt: '4:3 extreme studio macro photograph of hand-honed volcanic black obsidian slab transitioning from matte conchoidal slate to mirror-dark facet with warm champagne-gold rim light along a 45-degree bevel.',
  },
  {
    slug: 'satin-titanium',
    title: 'CNC Satin Titanium macro',
    kind: 'material-macro',
    universe: 'Starlight Intelligence',
    aspect: '4:3',
    webSrc: '/assets/web/satin-titanium.webp',
    masterPath: '/assets/masters/satin-titanium.jpg',
    provenancePath: '/assets/provenance/satin-titanium.vis.provenance.json',
    webKb: 113.9,
    masterKb: 649.6,
    dimensions: '1152x864',
    tier: 'Tier B',
    prompt: '4:3 extreme macro studio photograph of CNC-machined grade-5 aerospace satin brushed titanium plate with recessed chamfered channel and cool silver-slate softbox reflection.',
  },
  {
    slug: 'dragonsteel',
    title: 'Forged Dragonsteel Damascus macro',
    kind: 'material-macro',
    universe: 'Arcanea',
    aspect: '4:3',
    webSrc: '/assets/web/dragonsteel.webp',
    masterPath: '/assets/masters/dragonsteel.jpg',
    provenancePath: '/assets/provenance/dragonsteel.vis.provenance.json',
    webKb: 285.6,
    masterKb: 1169.2,
    dimensions: '1152x864',
    tier: 'Tier B',
    prompt: '4:3 extreme macro museum photograph of hand-forged layered Damascus dragonsteel plate featuring tight rippling metallic folds and a single hair-thin inlaid antique-gold fuller groove.',
  },
  {
    slug: 'mana-crystal',
    title: 'Mana Crystal mineral macro',
    kind: 'material-macro',
    universe: 'Arcanea',
    aspect: '4:3',
    webSrc: '/assets/web/mana-crystal.webp',
    masterPath: '/assets/masters/mana-crystal.jpg',
    provenancePath: '/assets/provenance/mana-crystal.vis.provenance.json',
    webKb: 93.7,
    masterKb: 648.0,
    dimensions: '1152x864',
    tier: 'Tier B',
    prompt: '4:3 macro museum mineral photograph of faceted translucent azure-cyan and pale champagne-gold crystalline quartz emerging from dark carved basalt matrix stone.',
  },
  {
    slug: 'embossed-leather',
    title: 'Embossed Collector Leather macro',
    kind: 'material-macro',
    universe: 'Dragonhearts',
    aspect: '4:3',
    webSrc: '/assets/web/embossed-leather.webp',
    masterPath: '/assets/masters/embossed-leather.jpg',
    provenancePath: '/assets/provenance/embossed-leather.vis.provenance.json',
    webKb: 191.0,
    masterKb: 845.2,
    dimensions: '1152x864',
    tier: 'Tier B',
    prompt: '4:3 extreme macro studio photograph of collector-edition deep obsidian-emerald full-grain calfskin bookbinding leather with blind-debossed border lines and 24k gold-foil corner ornament.',
  },
  {
    slug: 'hero-starlight-orbital',
    title: 'Starlight Orbital Glass observatory scene',
    kind: 'universe-hero',
    universe: 'Starlight Intelligence',
    aspect: '16:9',
    webSrc: '/assets/web/hero-starlight-orbital.webp',
    masterPath: '/assets/masters/hero-starlight-orbital.jpg',
    provenancePath: '/assets/provenance/hero-starlight-orbital.vis.provenance.json',
    webKb: 43.8,
    masterKb: 548.5,
    dimensions: '1344x756',
    tier: 'Tier B',
    prompt: '16:9 Leica nocturnal architectural photograph of a floating precision optical glass torus refracting a single warm-gold and faint cyan light beam inside a dark obsidian observatory hall.',
  },
  {
    slug: 'hero-arcanea-portal',
    title: 'Arcanea World Portal citadel scene',
    kind: 'universe-hero',
    universe: 'Arcanea',
    aspect: '16:9',
    webSrc: '/assets/web/hero-arcanea-portal.webp',
    masterPath: '/assets/masters/hero-arcanea-portal.jpg',
    provenancePath: '/assets/provenance/hero-arcanea-portal.vis.provenance.json',
    webKb: 50.5,
    masterKb: 577.7,
    dimensions: '1344x756',
    tier: 'Tier B',
    prompt: '16:9 widescreen cinematic matte painting of a monumental carved dark-slate and luminous azure crystal observatory citadel above a mirror-still twilight mana reservoir.',
  },
  {
    slug: 'hero-dragonhearts-edition',
    title: 'Dragonhearts Collector Edition still life',
    kind: 'universe-hero',
    universe: 'Dragonhearts',
    aspect: '16:9',
    webSrc: '/assets/web/hero-dragonhearts-edition.webp',
    masterPath: '/assets/masters/hero-dragonhearts-edition.jpg',
    provenancePath: '/assets/provenance/hero-dragonhearts-edition.vis.provenance.json',
    webKb: 107.4,
    masterKb: 682.1,
    dimensions: '1344x756',
    tier: 'Tier B',
    prompt: '16:9 overhead three-quarter studio still life of a thick dark emerald-obsidian leatherbound collector fantasy tome with gilded page edges and bronze clasp beside brass dividers.',
  },
  {
    slug: 'hero-gencreator-studio',
    title: 'GenCreator Studio specimen surface',
    kind: 'universe-hero',
    universe: 'GenCreator',
    aspect: '16:9',
    webSrc: '/assets/web/hero-gencreator-studio.webp',
    masterPath: '/assets/masters/hero-gencreator-studio.jpg',
    provenancePath: '/assets/provenance/hero-gencreator-studio.vis.provenance.json',
    webKb: 46.0,
    masterKb: 555.7,
    dimensions: '1344x756',
    tier: 'Tier B',
    prompt: '16:9 luxury minimalist studio desk surface in warm archival limestone paper and ivory tones with heavy uncoated cotton specimen sheets and a dark obsidian glass prism paperweight.',
  },
];

export const SKILL_LIBRARY_INDEX: readonly SkillCatalogRecord[] = [
  {
    name: 'cinematic-art-direction',
    track: 'Art direction',
    origin: 'New in Atlas v1',
    distribution: 'Open source (MIT)',
    summary: 'Lighting physics, camera framing, negative space locks, and five-universe composition grammar.',
  },
  {
    name: 'pbr-material-authoring',
    track: 'Material engineering',
    origin: 'New in Atlas v1',
    distribution: 'Open source (MIT)',
    summary: '4K albedo, OpenGL normal, roughness, metalness, AO, and Draco/KTX2 derivation pipeline.',
  },
  {
    name: 'optical-and-fantasy-materials',
    track: 'Material engineering',
    origin: 'New in Atlas v1',
    distribution: 'Open pattern / proprietary assets',
    summary: 'Glass IOR/transmission/thickness, forged Damascus dragonsteel, mana crystals, and embossed bookbinding foil.',
  },
  {
    name: 'cinematic-asset-production',
    track: 'Asset production',
    origin: 'New in Atlas v1',
    distribution: 'Open source (MIT)',
    summary: 'Antigravity native and Veo asset pipeline with <=350 KB WebP derivatives and .vis.provenance.json enforcement.',
  },
  {
    name: 'cinematic-web-choreography',
    track: 'Web experience',
    origin: 'New in Atlas v1',
    distribution: 'Open source (MIT)',
    summary: 'GSAP ScrollTrigger, R3F, Paper Shaders, and Rive routing under the 1-GPU-surface and 8 ms probe law.',
  },
  {
    name: 'fantasy-world-portals',
    track: 'Fantasy & publishing',
    origin: 'New in Atlas v1',
    distribution: 'Open pattern / proprietary assets',
    summary: 'World threshold vistas, depth parallax, character and lore architecture grounded against canon.',
  },
  {
    name: 'collector-edition-commerce',
    track: 'Fantasy & publishing',
    origin: 'New in Atlas v1',
    distribution: 'Open pattern / proprietary assets',
    summary: 'Dragonsteel-grade macro binding inspection, edition specs, and safe checkout handoff.',
  },
  {
    name: 'v0-art-directed-generation',
    track: 'v0 & QA',
    origin: 'New in Atlas v1',
    distribution: 'Open source (MIT)',
    summary: 'Compiles Material Atlas Experience Briefs into v0, Codex, and Claude Code without slop or fake proof.',
  },
  {
    name: 'brand-strategy-to-identity',
    track: 'Art direction',
    origin: 'Existing canonical',
    distribution: 'Open source (MIT)',
    summary: 'Translates brand packs into distinct visual territories before layout work begins.',
  },
  {
    name: 'visual-research-and-direction',
    track: 'Art direction',
    origin: 'Existing canonical',
    distribution: 'Open source (MIT)',
    summary: 'Observatory reference capture, mechanism extraction, and three-direction synthesis.',
  },
  {
    name: 'editorial-articulation',
    track: 'Art direction',
    origin: 'Existing canonical',
    distribution: 'Open source (MIT)',
    summary: 'Sentence-case copywriting, humanizer discipline, and structural proof placement.',
  },
  {
    name: 'typography-art-direction',
    track: 'Art direction',
    origin: 'Existing canonical',
    distribution: 'Open source (MIT)',
    summary: 'Scale hierarchy, serif italic accents, tabular mono numerals, and measure limits.',
  },
  {
    name: 'motion-and-interaction',
    track: 'Web experience',
    origin: 'Existing canonical',
    distribution: 'Open source (MIT)',
    summary: 'Motion-score authoring, hover/pointer-fine gates, and reduced-motion design.',
  },
  {
    name: 'landing-page-polish',
    track: 'Web experience',
    origin: 'Existing canonical',
    distribution: 'Open source (MIT)',
    summary: 'First-viewport clarity, proof rails, and removal of nested decorative card walls.',
  },
  {
    name: 'anti-slop-frontend',
    track: 'v0 & QA',
    origin: 'Existing canonical',
    distribution: 'Open source (MIT)',
    summary: 'Detects generic SaaS gradients, form-wall heroes, and AI prose cadences.',
  },
  {
    name: 'world-class-web-release',
    track: 'v0 & QA',
    origin: 'Existing canonical',
    distribution: 'Open source (MIT)',
    summary: 'Desktop/mobile verification, font receipts, performance checks, and rollback proof.',
  },
];
