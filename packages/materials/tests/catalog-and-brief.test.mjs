import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BRAND_EXPERIENCE_MANIFESTS,
  COMMERCIAL_KITS,
  EXPERIENCE_PATTERNS,
  FLAGSHIP_SPRINT_EXPERIENCES,
  KIT_BLUEPRINTS,
  LIGHTING_RIGS,
  MATERIAL_CATALOG,
  TECH_INTEGRATION_RECIPES,
  TECH_STACK_MATRIX,
  VISUAL_UNIVERSES,
  compileExperienceBrief,
} from '../src/catalog/index.ts';
import {
  VECTOR_ORNAMENTS,
  renderOrnamentSvg,
  renderOrnamentTsx,
} from '../src/icons/index.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = join(__dirname, '..');

test('catalog covers all 5 visual universes, 5 flagships, and 15 master-ready materials', () => {
  assert.equal(VISUAL_UNIVERSES.length, 5);
  assert.equal(MATERIAL_CATALOG.length, 15);
  assert.equal(EXPERIENCE_PATTERNS.length, 6);
  assert.equal(FLAGSHIP_SPRINT_EXPERIENCES.length, 5);
  assert.equal(LIGHTING_RIGS.length, 4);
  assert.equal(COMMERCIAL_KITS.length, 8);
  assert.equal(KIT_BLUEPRINTS.length, 8);
  assert.ok(TECH_STACK_MATRIX.length >= 14);
  assert.ok(TECH_INTEGRATION_RECIPES.length >= 7);

  const ids = new Set(MATERIAL_CATALOG.map((m) => m.id));
  assert.equal(ids.size, 15);

  const masterReady = MATERIAL_CATALOG.filter((m) => m.maturity === 'master-ready');
  assert.equal(masterReady.length, 15);
  for (const m of masterReady) {
    assert.ok(m.asset.webSrc && m.asset.webSrc.endsWith('.webp'), `${m.id} missing webSrc`);
    assert.ok(m.asset.masterPath && m.asset.masterPath.endsWith('.jpg'), `${m.id} missing masterPath`);
    assert.ok(m.asset.provenancePath && m.asset.provenancePath.endsWith('.vis.provenance.json'), `${m.id} missing provenance`);
    assert.ok(m.pbrMaps.length >= 5, `${m.id} must declare PBR maps`);
    assert.equal(m.webBudget.heroMaxKb, 350);
    assert.equal(m.webBudget.gpuFrameMsMax, 8);
    assert.equal(m.webBudget.lcpTargetMs, 2500);
    assert.ok(m.prompts.image.length > 20);
    assert.ok(m.prompts.blender.length > 20);
    assert.ok(m.prompts.video.length > 20);
  }
});

test('vector ornament library contains 24 glyphs with valid SVG and TSX rendering', () => {
  assert.equal(VECTOR_ORNAMENTS.length, 24);
  const ids = new Set(VECTOR_ORNAMENTS.map((o) => o.id));
  assert.equal(ids.size, 24);

  for (const item of VECTOR_ORNAMENTS) {
    const svg = renderOrnamentSvg(item, 32);
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'));
    assert.ok(svg.includes('width="32" height="32"'));
    const tsx = renderOrnamentTsx(item);
    assert.ok(tsx.includes('export function '));
  }
});

test('kit blueprints match every commercial kit cleanly', () => {
  for (const kit of COMMERCIAL_KITS) {
    const bp = KIT_BLUEPRINTS.find((item) => item.kitId === kit.id);
    assert.ok(bp, `Missing blueprint for kit ${kit.id}`);
    assert.ok(bp.packages.length >= 2);
    assert.ok(bp.routeTree.length >= 2);
    assert.ok(bp.installCommands.length >= 1);
  }
});

test('dragonhearts is classified as collector-imprint-mode rather than an unapproved brand pack', () => {
  const dragonhearts = VISUAL_UNIVERSES.find((u) => u.id === 'dragonhearts');
  assert.ok(dragonhearts);
  assert.equal(dragonhearts.classification, 'collector-imprint-mode');
  assert.equal(dragonhearts.owningRepo, 'frankxai/publishing-house');
});

test('compileExperienceBrief produces clean markdown and JSON without em dashes', () => {
  const brief = compileExperienceBrief({
    projectName: 'Dragonhearts Hardcover Reveal',
    productGoal: 'Present the gilded collector edition with macro photography and safe checkout.',
    universeId: 'dragonhearts',
    patternId: '04-collector-edition-reveal',
    materialIds: ['embossed-leather', 'gilded-paper'],
    targetHarness: 'v0',
    targetRoute: '/editions/dragonhearts',
  });

  assert.equal(brief.schema, 'starlight.experience_brief.v1');
  assert.equal(brief.materials.length, 2);
  assert.equal(brief.performanceBudget.maxGpuSurfacesPerRoute, 1);
  assert.equal(brief.markdown.includes('\u2014'), false);
  assert.ok(brief.markdown.includes('Embossed Leather'));
  assert.ok(brief.markdown.includes('Gilded Paper'));
  assert.ok(brief.markdown.includes('verify_anti_slop.py'));
});

test('atelier expands registry to 17 items (12 components), 6 PBR packs, 2 manifests, and ADR-009 Polar rails', () => {
  const reg = JSON.parse(readFileSync(join(PKG_ROOT, 'registry.json'), 'utf8'));
  assert.equal(reg.items.length, 17);
  const componentItems = reg.items.filter(
    (item) => item.type === 'registry:component' || item.type === 'registry:ui'
  );
  assert.equal(componentItems.length, 12);

  const pbrBacked = MATERIAL_CATALOG.filter((m) => Boolean(m.asset.pbrPackPath));
  assert.equal(pbrBacked.length, 6);

  for (const kit of COMMERCIAL_KITS) {
    assert.equal(kit.checkoutBoundary.toLowerCase().includes('whop'), false);
  }
  for (const bp of KIT_BLUEPRINTS) {
    assert.ok(['open-apache-2.0', 'polar-mor', 'stripe-bv'].includes(bp.paymentRail));
  }

  assert.equal(BRAND_EXPERIENCE_MANIFESTS.length, 2);
  for (const ref of BRAND_EXPERIENCE_MANIFESTS) {
    const abs = join(PKG_ROOT, '..', '..', ref.manifestPath);
    assert.ok(existsSync(abs), `Missing manifest JSON at ${abs}`);
    const parsed = JSON.parse(readFileSync(abs, 'utf8'));
    assert.equal(parsed.universeId, ref.universeId);
    assert.equal(parsed.pbrMaterials.length, 3);
  }
});
