'use client';

import * as React from 'react';
import {
  TECH_INTEGRATION_RECIPES,
  TECH_STACK_MATRIX,
  type TechStackTool,
} from '@starlight/materials/catalog';
import {
  VECTOR_ORNAMENTS,
  renderOrnamentSvg,
  renderOrnamentTsx,
  type OrnamentCategory,
} from '@starlight/materials/icons';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@starlight/materials/primitives';
import { CopyButton, DownloadTextButton } from './CopyButton.tsx';
import { RenderOrnamentSvg } from './StarlightOrnaments.tsx';
import {
  BRAND_ICONS_30,
  BRAND_ICON_UNIVERSE_META,
  renderBrandIconSvg,
  renderBrandIconTsx,
  type BrandIconUniverse,
} from '../data/brand-icons.ts';
import { GENERATED_ASSETS, PBR_PACK_RECORDS } from '../data/atlas-runtime.ts';

type DamLayerTab = 'all' | 'masters' | 'pbr' | 'brand-icons' | 'ornaments' | 'stack';
type AssetKindFilter = 'all' | 'material-macro' | 'universe-hero' | 'studio-object';
type StackLayerFilter = 'all' | TechStackTool['layer'];
type OrnamentFilter = 'all' | OrnamentCategory;
type BrandIconFilter = 'all' | BrandIconUniverse;

const DAM_ORIGIN = 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev';

const LAYER_LABELS: Record<StackLayerFilter, string> = {
  all: 'All software & layers',
  choreography: 'Choreography & Next.js',
  'realtime-3d': 'Realtime 3D & gates',
  'shaders-vector': 'Shaders & vector',
  'asset-pipeline': 'Asset & PBR studio',
  'fabric-governance': 'DAM & Cloudflare',
};

const ORNAMENT_CATEGORY_LABELS: Record<OrnamentFilter, string> = {
  all: 'All marks (24)',
  'universe-mark': 'Universes (5)',
  'pattern-glyph': 'Patterns (6)',
  'pbr-channel': 'PBR & DAM (7)',
  'collector-ornament': 'Ornaments (6)',
};

const DAM_VERIFY_COMMAND = 'node apps/material-atlas/scripts/dam-ingest.mjs --verify-only';
const DAM_PUSH_COMMAND = `STARLIGHT_DAM_TOKEN=$env:STARLIGHT_DAM_TOKEN node apps/material-atlas/scripts/dam-ingest.mjs --push --endpoint https://media.starlightintelligence.ai/ingest`;

export function AssetsDamClient() {
  const [layerTab, setLayerTab] = React.useState<DamLayerTab>('all');
  const [assetFilter, setAssetFilter] = React.useState<AssetKindFilter>('all');
  const [brandIconFilter, setBrandIconFilter] = React.useState<BrandIconFilter>('all');
  const [ornamentFilter, setOrnamentFilter] = React.useState<OrnamentFilter>('all');
  const [stackFilter, setStackFilter] = React.useState<StackLayerFilter>('all');
  const [iconSize, setIconSize] = React.useState<16 | 24 | 32 | 64>(32);
  const [iconMode, setIconMode] = React.useState<'monochrome' | 'gilded' | 'signal'>('monochrome');
  const [iconSurface, setIconSurface] = React.useState<'ink' | 'paper'>('ink');
  const [expandedSlug, setExpandedSlug] = React.useState<string | null>(null);
  const [expandedToolId, setExpandedToolId] = React.useState<string | null>('starlight-materials');
  const [manifestPreview, setManifestPreview] = React.useState<string>('');

  const pbrChannelCount = React.useMemo(
    () => PBR_PACK_RECORDS.reduce((acc, p) => acc + p.channels.length, 0),
    []
  );
  const totalDamFiles = GENERATED_ASSETS.length + pbrChannelCount;

  const macroCount = React.useMemo(
    () => GENERATED_ASSETS.filter((a) => a.kind === 'material-macro').length,
    []
  );
  const heroCount = React.useMemo(
    () => GENERATED_ASSETS.filter((a) => a.kind === 'universe-hero').length,
    []
  );
  const objectCount = React.useMemo(
    () => GENERATED_ASSETS.filter((a) => a.kind === 'studio-object').length,
    []
  );

  const visibleBrandIcons = React.useMemo(() => {
    if (brandIconFilter === 'all') return BRAND_ICONS_30;
    return BRAND_ICONS_30.filter((i) => i.universe === brandIconFilter);
  }, [brandIconFilter]);

  React.useEffect(() => {
    fetch('/assets/dam-ingest-manifest.json')
      .then((r) => (r.ok ? r.text() : ''))
      .then((text) => {
        if (text) setManifestPreview(text);
      })
      .catch(() => {});
  }, []);

  const visibleAssets = React.useMemo(() => {
    if (assetFilter === 'all') return GENERATED_ASSETS;
    return GENERATED_ASSETS.filter((a) => a.kind === assetFilter);
  }, [assetFilter]);

  const visibleOrnaments = React.useMemo(() => {
    if (ornamentFilter === 'all') return VECTOR_ORNAMENTS;
    return VECTOR_ORNAMENTS.filter((o) => o.category === ornamentFilter);
  }, [ornamentFilter]);

  const visibleStack = React.useMemo(() => {
    if (stackFilter === 'all') return TECH_STACK_MATRIX;
    return TECH_STACK_MATRIX.filter((t) => t.layer === stackFilter);
  }, [stackFilter]);

  const showMasters = layerTab === 'all' || layerTab === 'masters';
  const showPbr = layerTab === 'all' || layerTab === 'pbr';
  const showBrandIcons = layerTab === 'all' || layerTab === 'brand-icons';
  const showOrnaments = layerTab === 'all' || layerTab === 'ornaments';
  const showStack = layerTab === 'all' || layerTab === 'stack';

  return (
    <main className="mx-auto max-w-[1280px] space-y-14 px-4 py-10 md:px-8 md:py-12">
      <header className="space-y-5 border-b border-hairline pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="font-mono text-xs text-signal">
              All-Layers DAM · {totalDamFiles} verified R2 files + 30 Brand Icons + {VECTOR_ORNAMENTS.length} Ornaments
            </p>
            <h1 className="text-headline-lg font-semibold tracking-headline-lg text-balance">
              {GENERATED_ASSETS.length} Tier B visual masters, {pbrChannelCount} PBR WebP channels, and 30 brand icons.
            </h1>
            <p className="max-w-[66ch] text-body-md text-on-surface/75">
              Every DAM-indexed asset passes strict SHA-256 parity and the 350 KB WebP delivery ceiling for Cloudflare R2, Framer, Webflow, v0, Next.js, and Vite boilerplates.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button material="paper" size="sm" className="min-h-11 md:min-h-9" asChild>
              <a href="/portal-offline.html" target="_blank" rel="noreferrer">
                Open standalone HTML portal
              </a>
            </Button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="DAM asset layers"
          className="flex flex-wrap gap-1.5 rounded-xl border border-hairline bg-glass-opaque p-1.5"
        >
          {(
            [
              ['all', `All layers (${totalDamFiles + BRAND_ICONS_30.length + VECTOR_ORNAMENTS.length})`],
              ['masters', `Masters & WebP (${GENERATED_ASSETS.length})`],
              ['pbr', `PBR 5-Map Packs (${PBR_PACK_RECORDS.length})`],
              ['brand-icons', `Brand Vector Icons (${BRAND_ICONS_30.length})`],
              ['ornaments', `Ornaments (${VECTOR_ORNAMENTS.length})`],
              ['stack', 'Stack & R2 CLI'],
            ] as const
          ).map(([id, label]) => {
            const active = layerTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLayerTab(id)}
                className={
                  active
                    ? 'min-h-11 md:min-h-9 rounded-lg bg-on-surface px-3 font-mono text-xs font-semibold text-primary'
                    : 'min-h-11 md:min-h-9 rounded-lg px-3 font-mono text-xs text-on-surface/75 hover:text-on-surface'
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      {showMasters && (
      <section aria-labelledby="generated-gallery-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="generated-gallery-heading" className="text-headline-md font-semibold tracking-headline-md">
              Tier B Web Masters &amp; Derivatives ({GENERATED_ASSETS.length} renders + {pbrChannelCount} PBR channels = {totalDamFiles} verified)
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Covers all 5 universes (Starlight, Arcanea, GenCreator, Agentic Income, Blue Life Commons). All WebP derivatives stay strictly under 350 KB.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All (${GENERATED_ASSETS.length})`],
                ['material-macro', `Material macros (${macroCount})`],
                ['universe-hero', `Universe heroes (${heroCount})`],
                ['studio-object', `Object renders (${objectCount})`],
              ] as const
            ).map(([val, label]) => (
              <Button
                key={val}
                type="button"
                size="sm"
                className="min-h-11 md:min-h-9"
                material={assetFilter === val ? 'paper' : 'ink'}
                aria-pressed={assetFilter === val}
                onClick={() => setAssetFilter(val)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleAssets.map((asset) => {
            const expanded = expandedSlug === asset.slug;
            const budgetPct = Math.min(100, Math.round((asset.webKb / 350) * 100));
            const previewUrl = `${DAM_ORIGIN}${asset.webSrc}`;
            const isConceptOnly = asset.tags.includes('concept-only');
            return (
              <article
                key={asset.slug}
                className="flex flex-col overflow-hidden rounded-lg border border-hairline bg-glass-opaque"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-primary">
                  <img
                    src={asset.webSrc}
                    alt={asset.title}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full border border-hairline bg-primary/85 px-2.5 py-0.5 font-mono text-[11px] text-signal">
                    {asset.webKb} KB WebP ({budgetPct}% cap)
                  </span>
                  {isConceptOnly && (
                    <span className="absolute top-3 right-3 rounded-full border border-accent bg-primary/90 px-2.5 py-0.5 font-mono text-[11px] text-accent-bright">
                      Concept-only
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-on-surface/65">
                    <span>{asset.universe}</span>
                    <span className="font-mono">{asset.dimensions} · {asset.tier}</span>
                  </div>
                  <h3 className="text-body-md font-semibold text-on-surface">{asset.title}</h3>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-primary">
                    <div
                      className="h-full rounded-full bg-signal"
                      style={{ width: `${budgetPct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <CopyButton value={asset.webSrc} label="Copy Path" />
                    <CopyButton value={previewUrl} label="Copy URL" />
                    <CopyButton
                      value={`<img src="${asset.webSrc}" alt="${asset.title}" width={1152} height={864} className="w-full object-cover" />`}
                      label="Copy <img />"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-on-surface/65">
                    <span>Master: {asset.masterKb} KB ({asset.archivalStatus})</span>
                    <button
                      type="button"
                      onClick={() => setExpandedSlug(expanded ? null : asset.slug)}
                      className="min-h-11 rounded-md px-2 font-mono text-xs text-accent-bright hover:underline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus md:min-h-8"
                    >
                      {expanded ? 'Hide SHA' : 'Inspect SHA & R2'}
                    </button>
                  </div>
                  {expanded && (
                    <div className="space-y-1.5 rounded-md border border-hairline bg-primary p-3 font-mono text-[11px] text-on-surface/80">
                      <p>R2 web: {asset.r2KeyWeb}</p>
                      <p>R2 master: {asset.r2KeyMaster}</p>
                      <p className="text-signal">SHA-256: {asset.sha256Web.slice(0, 24)}...</p>
                      <p>Sidecar: {asset.provenancePath}</p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
      )}

      {showPbr && (
      <section aria-labelledby="pbr-packs-heading" className="space-y-5">
        <div className="border-b border-hairline pb-4">
          <h2 id="pbr-packs-heading" className="text-headline-md font-semibold tracking-headline-md">
            6 Synthesized PBR Texture Packs (30 WebP maps · 1024px derived)
          </h2>
          <p className="mt-1 text-body-sm text-on-surface/70">
            Click any texture plate to inspect full 1024x1024 resolution. 4K 16-bit PNG/EXR Cycles archival bakes remain tracked as pending.
          </p>
        </div>

        <div className="space-y-6">
          {PBR_PACK_RECORDS.map((pack) => (
            <div key={pack.materialId} className="space-y-3 rounded-lg border border-hairline bg-glass-opaque p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-medium text-on-surface">
                  {pack.materialId} <span className="ml-2 font-mono text-xs text-signal">{pack.universe}</span>
                </div>
                <div className="font-mono text-xs text-on-surface/65">
                  {pack.resolutionClass} · {pack.archivalStatus}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {pack.channels.map((ch) => (
                  <a
                    key={ch.channel}
                    href={ch.localPath}
                    target="_blank"
                    rel="noreferrer"
                    className="overflow-hidden rounded-md border border-hairline bg-primary hover:border-accent"
                  >
                    <img
                      src={ch.localPath}
                      alt={`${pack.materialId} ${ch.channel} map`}
                      width={256}
                      height={256}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-2.5 py-1.5 font-mono text-[11px]">
                      <span className="text-accent-bright">{ch.channel}</span>
                      <span className="text-on-surface/65">{ch.kb} KB</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {showBrandIcons && (
      <section aria-labelledby="brand-icons-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="brand-icons-heading" className="text-headline-md font-semibold tracking-headline-md">
              Brand Vector Foundry · 30 Bespoke 24x24 UI Icons (6 per universe)
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Precision stroke-width 1.5 SVGs built for Starlight, Arcanea, GenCreator, Agentic Income, and Blue Life Commons: copy raw SVG or React TSX cleanly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              className="min-h-11 md:min-h-9"
              material={brandIconFilter === 'all' ? 'paper' : 'ink'}
              onClick={() => setBrandIconFilter('all')}
            >
              All 30 Icons
            </Button>
            {(Object.keys(BRAND_ICON_UNIVERSE_META) as BrandIconUniverse[]).map((u) => (
              <Button
                key={u}
                type="button"
                size="sm"
                className="min-h-11 md:min-h-9"
                material={brandIconFilter === u ? 'paper' : 'ink'}
                onClick={() => setBrandIconFilter(u)}
              >
                {BRAND_ICON_UNIVERSE_META[u].label} (6)
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleBrandIcons.map((icon) => {
            const meta = BRAND_ICON_UNIVERSE_META[icon.universe];
            const boxSurface =
              iconSurface === 'paper'
                ? 'bg-surface-paper text-on-paper border-on-paper/20'
                : 'bg-primary text-on-surface border-hairline';
            return (
              <Card key={icon.id} material="ink" className="gap-3">
                <CardHeader className="flex-row items-center gap-4">
                  <div className={`flex size-16 shrink-0 items-center justify-center rounded-md border ${boxSurface} ${iconSurface === 'ink' ? meta.accentClass : ''}`}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={iconSize}
                      height={iconSize}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-label={icon.name}
                    >
                      {icon.paths.map((d) => (
                        <path key={d} d={d} />
                      ))}
                      {(icon.circles ?? []).map((c, idx) => (
                        <circle key={idx} cx={c.cx} cy={c.cy} r={c.r} />
                      ))}
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="truncate text-body-sm font-semibold">{icon.name}</CardTitle>
                    <CardDescription className="mt-1 font-mono text-[11px]">
                      {meta.badgeText} · {icon.id}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pt-0 text-xs text-on-surface/75">
                  <p>{icon.meaning}</p>
                  <div className="flex flex-wrap gap-2">
                    <CopyButton value={renderBrandIconSvg(icon, 24)} label="Copy SVG" />
                    <CopyButton value={renderBrandIconTsx(icon)} label="Copy TSX" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
      )}

      {showOrnaments && (
      <section aria-labelledby="vector-bench-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 id="vector-bench-heading" className="text-headline-md font-semibold tracking-headline-md">
                Vector icons, marks & ornamental library (24 glyphs)
              </h2>
              <p className="mt-1 text-body-sm text-on-surface/70">
                Canonical SVG specs exported by @starlight/materials/icons. Copy raw SVG or TSX directly into any product surface.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {([16, 24, 32, 64] as const).map((sz) => (
                <Button
                  key={sz}
                  type="button"
                  size="sm"
                  material={iconSize === sz ? 'paper' : 'ink'}
                  onClick={() => setIconSize(sz)}
                >
                  {sz}px
                </Button>
              ))}
              {(['monochrome', 'gilded', 'signal'] as const).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  material={iconMode === mode ? 'paper' : 'ink'}
                  onClick={() => setIconMode(mode)}
                >
                  {mode === 'monochrome' ? 'Monochrome' : mode === 'gilded' ? 'Gilded' : 'Signal'}
                </Button>
              ))}
              <Button
                type="button"
                size="sm"
                material={iconSurface === 'paper' ? 'paper' : 'ink'}
                onClick={() => setIconSurface((s) => (s === 'ink' ? 'paper' : 'ink'))}
              >
                {iconSurface === 'ink' ? 'Surface: Dark ink' : 'Surface: Paper'}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(ORNAMENT_CATEGORY_LABELS) as OrnamentFilter[]).map((cat) => (
              <Button
                key={cat}
                type="button"
                size="sm"
                material={ornamentFilter === cat ? 'paper' : 'ink'}
                onClick={() => setOrnamentFilter(cat)}
              >
                {ORNAMENT_CATEGORY_LABELS[cat]}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleOrnaments.map((ornament) => {
            const boxSurface =
              iconSurface === 'paper'
                ? 'bg-surface-paper text-on-paper border-on-paper/20'
                : 'bg-primary text-on-surface border-hairline';
            const colorClass =
              iconMode === 'gilded'
                ? 'text-accent-bright'
                : iconMode === 'signal'
                  ? 'text-signal'
                  : '';

            return (
              <Card key={ornament.id} material="ink" className="gap-3">
                <CardHeader className="flex-row items-center gap-4">
                  <div
                    className={`flex size-20 shrink-0 items-center justify-center rounded-md border ${boxSurface} ${colorClass}`}
                  >
                    <div style={{ width: iconSize, height: iconSize }} className="flex items-center justify-center">
                      <RenderOrnamentSvg spec={ornament} className="size-full" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="truncate text-body-sm font-semibold">{ornament.name}</CardTitle>
                    <CardDescription className="mt-1 font-mono text-[11px]">
                      {ornament.category} · {ornament.universe}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pt-0 text-xs text-on-surface/75">
                  <p>{ornament.purpose}</p>
                  <div className="flex flex-wrap gap-2">
                    <CopyButton value={renderOrnamentSvg(ornament, iconSize)} label="Copy SVG" />
                    <CopyButton value={renderOrnamentTsx(ornament)} label="Copy TSX" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
      )}

      {showStack && (
      <>
      <section aria-labelledby="stack-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="stack-heading" className="text-headline-md font-semibold tracking-headline-md">
              Software, shader, 3D & Cloudflare architecture
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Inspect integration recipes and hard GPU/performance guardrails across every library in the Starlight stack.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(LAYER_LABELS) as StackLayerFilter[]).map((layer) => (
              <Button
                key={layer}
                type="button"
                size="sm"
                material={stackFilter === layer ? 'paper' : 'ink'}
                onClick={() => setStackFilter(layer)}
              >
                {LAYER_LABELS[layer]}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleStack.map((tool) => {
            const recipe = TECH_INTEGRATION_RECIPES.find((r) => r.toolId === tool.id);
            const open = expandedToolId === tool.id;
            return (
              <Card key={tool.id} material="ink" className="gap-3">
                <CardHeader>
                  <span className="font-mono text-[11px] text-accent-bright">{LAYER_LABELS[tool.layer]}</span>
                  <CardTitle className="text-body-md">{tool.name}</CardTitle>
                  <CardDescription>{tool.role}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-xs text-on-surface/75">
                  <p>
                    <strong className="font-medium text-on-surface">When to use:</strong> {tool.whenToUse}
                  </p>
                  <p className="rounded-md border border-hairline bg-primary/70 p-2 font-mono text-[11px] text-signal">
                    {tool.budgetRule}
                  </p>
                  {recipe && (
                    <div className="space-y-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        material="ink"
                        onClick={() => setExpandedToolId(open ? null : tool.id)}
                      >
                        {open ? 'Hide recipe' : 'View integration recipe'}
                      </Button>
                      {open && (
                        <div className="space-y-2 rounded-md border border-hairline bg-primary p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-accent-bright">{recipe.installCmd}</span>
                            <CopyButton value={recipe.snippet} label="Copy snippet" />
                          </div>
                          <pre className="overflow-x-auto font-mono text-[11px] text-on-surface/85">
                            {recipe.snippet}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="dam-heading" className="space-y-5">
        <div className="border-b border-hairline pb-4">
          <h2 id="dam-heading" className="text-headline-md font-semibold tracking-headline-md">
            Cloudflare R2 & starlight-dam verification CLI
          </h2>
          <p className="mt-1 text-body-sm text-on-surface/70">
            Run local SHA-256 verification anytime or push to your deployed starlight-dam Worker once credentials and DNS are approved.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card material="ink" className="gap-4">
            <CardHeader>
              <CardTitle className="text-body-lg">Verify {totalDamFiles}/{totalDamFiles} DAM assets + PBR maps locally (dry check)</CardTitle>
              <CardDescription>
                Confirms {GENERATED_ASSETS.length} core masters/WebP derivatives plus {pbrChannelCount} WebP PBR texture maps across {PBR_PACK_RECORDS.length} material packs for starlight-media-archive and starlight-media-public.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <pre className="overflow-x-auto rounded-md border border-hairline bg-primary p-3 font-mono text-xs text-signal">
                {DAM_VERIFY_COMMAND}
              </pre>
              <div className="flex flex-wrap gap-2">
                <CopyButton value={DAM_VERIFY_COMMAND} label="Copy verify command" />
                {manifestPreview && (
                  <DownloadTextButton
                    filename="dam-ingest-manifest.json"
                    content={manifestPreview}
                    mimeType="application/json;charset=utf-8"
                    label="Download manifest JSON"
                  />
                )}
              </div>
            </CardContent>
          </Card>

          <Card material="ink" className="gap-4">
            <CardHeader>
              <CardTitle className="text-body-lg">Push manifest to deployed starlight-dam</CardTitle>
              <CardDescription>
                Reads STARLIGHT_DAM_TOKEN from your environment and posts to POST /ingest (plus 780 existing objects via /admin/adopt).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <pre className="overflow-x-auto rounded-md border border-hairline bg-primary p-3 font-mono text-xs text-accent-bright">
                {DAM_PUSH_COMMAND}
              </pre>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface/70">
                <span>Status: starlight-media-public + starlight-media-archive aligned · {totalDamFiles}/{totalDamFiles} check ready</span>
                <CopyButton value={DAM_PUSH_COMMAND} label="Copy push command" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
      </>
      )}
    </main>
  );
}
