import manifest from '../../public/assets/dam-ingest-manifest.json';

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
  assetId: string;
  title: string;
  kind: 'material-macro' | 'universe-hero' | 'studio-object';
  universe: string;
  webSrc: string;
  masterPath: string;
  provenancePath: string;
  r2KeyWeb: string;
  r2KeyMaster: string;
  sha256Web: string;
  webKb: number;
  masterKb: number;
  dimensions: string;
  tier: 'Tier B';
  resolutionClass: string;
  archivalStatus: string;
  tags: readonly string[];
}

export interface PbrPackRecord {
  materialId: string;
  universe: string;
  resolutionClass: string;
  archivalStatus: string;
  packManifest: string;
  channels: readonly {
    channel: 'albedo' | 'normal' | 'roughness' | 'metalness' | 'ao';
    bitDepth: string;
    dimensions: string;
    kb: number;
    sha256: string;
    localPath: string;
    r2Key: string;
  }[];
}

export interface SkillCatalogRecord {
  name: string;
  track: 'Art direction' | 'Material engineering' | 'Asset production' | 'Web experience' | 'Fantasy & publishing' | 'v0 & QA';
  origin: 'Published in Atlas v2' | 'Existing canonical';
  distribution: 'Open source (Apache-2.0)' | 'Open source (MIT)' | 'Open pattern / proprietary assets';
  summary: string;
}

export const ESTATE_PROGRESS_LAYERS: readonly ProgressLayer[] = [
  {
    id: 'materials-pkg',
    layer: '@starlight/materials + shadcn registry',
    owner: 'packages/materials',
    status: 'Verified',
    detail: '15 master-ready materials, 24 vector icons, 8 kit blueprints, 7 tech recipes, 8 ms WebGL probe, and 15/15 passing tests.',
    artifactPath: 'packages/materials/src/catalog/materials-catalog.ts',
  },
  {
    id: 'master-assets',
    layer: 'Tier B Web Masters & PBR Packs',
    owner: 'apps/material-atlas/public/assets',
    status: 'Verified',
    detail: '22 Tier B image assets (1152x864/1344x756) + 30 derived 1024px WebP PBR maps = 52 verified DAM files under 326 KB; 4K EXR archival bakes pending.',
    artifactPath: 'docs/archival-material-and-film-workflow.md',
  },
  {
    id: 'portal-hub',
    layer: 'Material Atlas, Flagships & Offline Portal',
    owner: 'apps/material-atlas',
    status: 'Built',
    detail: '7-route Cloudflare Workers static app + Live 3D Optical Instrument + inspectable PBR channel gallery + offline HTML portal.',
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
    detail: '81 local tests passing + dam-ingest.mjs CLI ready for starlight-media-archive and starlight-media-public (media.starlightintelligence.ai).',
    artifactPath: 'apps/material-atlas/scripts/dam-ingest.mjs',
  },
  {
    id: 'commercial-kits',
    layer: 'Experience Studio Kits & Sprints',
    owner: 'apps/material-atlas/app/kits',
    status: 'Draft pricing',
    detail: '8 engineered kit blueprints with Polar MoR (digital) and Stripe BV (B2B) ADR-009 fail-closed checkout boundaries.',
    artifactPath: 'packages/materials/src/catalog/kit-blueprints.ts',
  },
];

export const GENERATED_ASSETS: readonly GeneratedAssetRecord[] = manifest.items.map((item) => ({
  slug: item.asset_id.replace(/^sl-mat-/, ''),
  assetId: item.asset_id,
  title: item.title,
  kind: item.kind as GeneratedAssetRecord['kind'],
  universe: item.brand,
  webSrc: item.local_web,
  masterPath: item.local_master,
  provenancePath: item.provenance_sidecar,
  r2KeyWeb: item.r2_key_web,
  r2KeyMaster: item.r2_key_master,
  sha256Web: item.sha256_web,
  webKb: Number((item.web_bytes / 1024).toFixed(1)),
  masterKb: Number((item.master_bytes / 1024).toFixed(1)),
  dimensions: item.web_dimensions,
  tier: 'Tier B',
  resolutionClass: (item as { resolution_class?: string }).resolution_class ?? 'web-master-tier-b',
  archivalStatus:
    (item as { archival_4k_status?: string }).archival_4k_status ?? 'pending-blender-acescg-bake',
  tags: item.tags,
}));

export const PBR_PACK_RECORDS: readonly PbrPackRecord[] = (manifest.pbr_packs ?? []).map((pack) => ({
  materialId: pack.material_id,
  universe: pack.universe,
  resolutionClass: pack.resolution_class ?? 'web-pbr-1024-derived',
  archivalStatus: pack.archival_4k_status ?? 'pending-4k-16bit-exr-bake',
  packManifest: pack.pack_manifest,
  channels: pack.channels.map((ch) => ({
    channel: ch.channel as PbrPackRecord['channels'][number]['channel'],
    bitDepth: ch.bit_depth,
    dimensions: ch.dimensions,
    kb: Number((ch.bytes / 1024).toFixed(1)),
    sha256: ch.sha256,
    localPath: ch.local_path,
    r2Key: ch.r2_key,
  })),
}));

export const SKILL_LIBRARY_INDEX: readonly SkillCatalogRecord[] = [
  {
    name: 'cinematic-art-direction',
    track: 'Art direction',
    origin: 'Published in Atlas v2',
    distribution: 'Open source (Apache-2.0)',
    summary: 'Lighting physics, camera framing, negative space locks, and five-universe composition grammar.',
  },
  {
    name: 'pbr-material-authoring',
    track: 'Material engineering',
    origin: 'Published in Atlas v2',
    distribution: 'Open source (Apache-2.0)',
    summary: '4K albedo, OpenGL normal, roughness, metalness, AO, and Draco/KTX2 derivation pipeline.',
  },
  {
    name: 'optical-and-fantasy-materials',
    track: 'Material engineering',
    origin: 'Published in Atlas v2',
    distribution: 'Open pattern / proprietary assets',
    summary: 'Glass IOR/transmission/thickness, forged Damascus dragonsteel, mana crystals, and embossed bookbinding foil.',
  },
  {
    name: 'cinematic-asset-production',
    track: 'Asset production',
    origin: 'Published in Atlas v2',
    distribution: 'Open source (Apache-2.0)',
    summary: 'Antigravity native and Veo asset pipeline with <=350 KB WebP derivatives and .vis.provenance.json enforcement.',
  },
  {
    name: 'cinematic-web-choreography',
    track: 'Web experience',
    origin: 'Published in Atlas v2',
    distribution: 'Open source (Apache-2.0)',
    summary: 'GSAP ScrollTrigger, R3F, Paper Shaders, and Rive routing under the 1-GPU-surface and 8 ms probe law.',
  },
  {
    name: 'fantasy-world-portals',
    track: 'Fantasy & publishing',
    origin: 'Published in Atlas v2',
    distribution: 'Open source (Apache-2.0)',
    summary: 'World threshold vistas, depth parallax, character and lore architecture grounded against canon.',
  },
  {
    name: 'collector-edition-commerce',
    track: 'Fantasy & publishing',
    origin: 'Published in Atlas v2',
    distribution: 'Open pattern / proprietary assets',
    summary: 'Dragonsteel-grade macro binding inspection, edition specs, and Polar MoR safe checkout handoff.',
  },
  {
    name: 'v0-art-directed-generation',
    track: 'v0 & QA',
    origin: 'Published in Atlas v2',
    distribution: 'Open source (Apache-2.0)',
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
