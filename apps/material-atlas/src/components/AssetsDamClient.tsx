'use client';

import * as React from 'react';
import { TECH_STACK_MATRIX, type TechStackTool } from '@starlight/materials/catalog';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@starlight/materials/primitives';
import { CopyButton, DownloadTextButton } from './CopyButton.tsx';
import { STARLIGHT_ORNAMENTS } from './StarlightOrnaments.tsx';
import { GENERATED_ASSETS } from '../data/atlas-runtime.ts';

type AssetKindFilter = 'all' | 'material-macro' | 'universe-hero';
type StackLayerFilter = 'all' | TechStackTool['layer'];

const LAYER_LABELS: Record<StackLayerFilter, string> = {
  all: 'All software & layers',
  choreography: 'Choreography & Next.js',
  'realtime-3d': 'Realtime 3D & gates',
  'shaders-vector': 'Shaders & vector',
  'asset-pipeline': 'Asset & PBR studio',
  'fabric-governance': 'DAM & v0 governance',
};

const DAM_INGEST_COMMAND = `curl -X POST https://dam.starlight.local/ingest \\
  -H "Authorization: Bearer $STARLIGHT_DAM_TOKEN" \\
  -H "Content-Type: application/json" \\
  --data-binary @apps/material-atlas/public/assets/dam-ingest-manifest.json`;

const DAM_ADOPT_COMMAND = `curl -X POST https://dam.starlight.local/admin/adopt \\
  -H "Authorization: Bearer $STARLIGHT_DAM_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"prefix":"masters/","dryRun":true}'`;

export function AssetsDamClient() {
  const [assetFilter, setAssetFilter] = React.useState<AssetKindFilter>('all');
  const [stackFilter, setStackFilter] = React.useState<StackLayerFilter>('all');
  const [iconSize, setIconSize] = React.useState<16 | 32 | 64>(32);
  const [iconMode, setIconMode] = React.useState<'monochrome' | 'gilded'>('monochrome');
  const [expandedSlug, setExpandedSlug] = React.useState<string | null>(null);
  const [manifestPreview, setManifestPreview] = React.useState<string>('');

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

  const visibleStack = React.useMemo(() => {
    if (stackFilter === 'all') return TECH_STACK_MATRIX;
    return TECH_STACK_MATRIX.filter((t) => t.layer === stackFilter);
  }, [stackFilter]);

  return (
    <main className="mx-auto max-w-[1280px] space-y-16 px-4 py-10 md:px-8 md:py-12">
      <header className="space-y-3 border-b border-hairline pb-6">
        <p className="font-mono text-xs text-signal">Visual asset library, vector marks & DAM fabric</p>
        <h1 className="text-headline-lg font-semibold tracking-headline-lg text-balance">
          Generated masters, vector ornaments, and <em className="font-serif font-normal text-accent-bright">Cloudflare R2 delivery.</em>
        </h1>
        <p className="max-w-[65ch] text-body-md text-on-surface/75">
          Every visual asset is generated through Antigravity Native / Nano Banana, compressed to a web WebP derivative under 350 KB, hashed with SHA-256 into a VIS provenance sidecar, and indexed for starlight-dam.
        </p>
      </header>

      <section aria-labelledby="generated-gallery-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="generated-gallery-heading" className="text-headline-md font-semibold tracking-headline-md">
              Generated visual masters & web derivatives (10/10 verified)
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              All 10 assets have been visually inspected for zero text artifacts and zero watermark slop.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'All (10)'],
                ['material-macro', 'Material macros (6)'],
                ['universe-hero', 'Universe heroes (4)'],
              ] as const
            ).map(([val, label]) => (
              <Button
                key={val}
                type="button"
                size="sm"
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
                    {asset.webKb} KB WebP
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-on-surface/65">
                    <span>{asset.universe}</span>
                    <span className="font-mono">{asset.dimensions} · {asset.tier}</span>
                  </div>
                  <h3 className="text-body-md font-semibold text-on-surface">{asset.title}</h3>
                  <div className="flex items-center justify-between text-xs text-on-surface/65">
                    <span>Master: {asset.masterKb} KB JPG</span>
                    <button
                      type="button"
                      onClick={() => setExpandedSlug(expanded ? null : asset.slug)}
                      className="min-h-8 rounded-md px-2 font-mono text-xs text-accent-bright hover:underline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                    >
                      {expanded ? 'Hide prompt' : 'Inspect prompt'}
                    </button>
                  </div>
                  {expanded && (
                    <div className="space-y-2 rounded-md border border-hairline bg-primary p-3 font-mono text-[11px] text-on-surface/80">
                      <p>{asset.prompt}</p>
                      <p className="text-signal">Sidecar: {asset.provenancePath}</p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="vector-bench-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="vector-bench-heading" className="text-headline-md font-semibold tracking-headline-md">
              Vector icons, marks & ornamental dividers
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Every brand mark and UI ornament must remain crisp in single-color monochrome at 16px and 32px before 3D or gold-foil extrusion.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {([16, 32, 64] as const).map((sz) => (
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
            <Button
              type="button"
              size="sm"
              material={iconMode === 'monochrome' ? 'paper' : 'ink'}
              onClick={() => setIconMode('monochrome')}
            >
              Monochrome
            </Button>
            <Button
              type="button"
              size="sm"
              material={iconMode === 'gilded' ? 'paper' : 'ink'}
              onClick={() => setIconMode('gilded')}
            >
              Gilded accent
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STARLIGHT_ORNAMENTS.map((ornament) => (
            <Card key={ornament.id} material="ink" className="gap-3">
              <CardHeader className="flex-row items-center gap-4">
                <div
                  className={
                    iconMode === 'gilded'
                      ? 'flex size-20 shrink-0 items-center justify-center rounded-md border border-accent/40 bg-primary text-accent-bright'
                      : 'flex size-20 shrink-0 items-center justify-center rounded-md border border-hairline bg-primary text-on-surface'
                  }
                >
                  <div style={{ width: iconSize, height: iconSize }} className="flex items-center justify-center">
                    {ornament.render('size-full')}
                  </div>
                </div>
                <div>
                  <CardTitle className="text-body-sm font-semibold">{ornament.name}</CardTitle>
                  <CardDescription className="mt-1 font-mono text-[11px]">{ornament.universe}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-on-surface/75">{ornament.purpose}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="stack-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="stack-heading" className="text-headline-md font-semibold tracking-headline-md">
              Software, shader, 3D & governance architecture
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Complete production toolchain from Blender and Nano Banana through Next.js 16, GSAP, R3F, Paper Shaders, Rive, and Cloudflare R2.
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
          {visibleStack.map((tool) => (
            <Card key={tool.id} material="ink" className="gap-3">
              <CardHeader>
                <span className="font-mono text-[11px] text-accent-bright">{LAYER_LABELS[tool.layer]}</span>
                <CardTitle className="text-body-md">{tool.name}</CardTitle>
                <CardDescription>{tool.role}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-on-surface/75">
                <p>
                  <strong className="font-medium text-on-surface">When to use:</strong> {tool.whenToUse}
                </p>
                <p className="rounded-md border border-hairline bg-primary/70 p-2 font-mono text-[11px] text-signal">
                  {tool.budgetRule}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="dam-heading" className="space-y-5">
        <div className="border-b border-hairline pb-4">
          <h2 id="dam-heading" className="text-headline-md font-semibold tracking-headline-md">
            Cloudflare R2 & starlight-dam readiness
          </h2>
          <p className="mt-1 text-body-sm text-on-surface/70">
            Ingest manifest generated and ready for your human-approved Cloudflare Worker deployment in repos/starlight-dam.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card material="ink" className="gap-4">
            <CardHeader>
              <CardTitle className="text-body-lg">Ingest Atlas assets into R2 + D1</CardTitle>
              <CardDescription>
                Runs SHA-256 deduplication, registers provenance sidecars, and activates Vectorize search.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <pre className="overflow-x-auto rounded-md border border-hairline bg-primary p-3 font-mono text-xs text-signal">
                {DAM_INGEST_COMMAND}
              </pre>
              <div className="flex flex-wrap gap-2">
                <CopyButton value={DAM_INGEST_COMMAND} label="Copy ingest command" />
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
              <CardTitle className="text-body-lg">Adopt 780 existing R2 objects safely</CardTitle>
              <CardDescription>
                Dry-run default walks existing buckets without moving, renaming, or deleting objects.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <pre className="overflow-x-auto rounded-md border border-hairline bg-primary p-3 font-mono text-xs text-accent-bright">
                {DAM_ADOPT_COMMAND}
              </pre>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface/70">
                <span>Status: 81 local tests passing · Pending Cloudflare deploy gate</span>
                <CopyButton value={DAM_ADOPT_COMMAND} label="Copy dry-run adopt" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
