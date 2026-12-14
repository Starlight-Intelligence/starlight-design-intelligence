'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  COMMERCIAL_KITS,
  EXPERIENCE_PATTERNS,
  FLAGSHIP_SPRINT_EXPERIENCES,
  MATERIAL_CATALOG,
  VISUAL_UNIVERSES,
} from '@starlight/materials/catalog';
import { VECTOR_ORNAMENTS } from '@starlight/materials/icons';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@starlight/materials/primitives';
import { ArrowRight, Grid3X3, Layers, Table2 } from 'lucide-react';
import { ESTATE_PROGRESS_LAYERS, GENERATED_ASSETS, PBR_PACK_RECORDS } from '../data/atlas-runtime.ts';
import { UniverseGlyph } from './StarlightOrnaments.tsx';

type ViewMode = 'gallery' | 'canvas' | 'matrix';

const STATUS_STYLE: Record<string, string> = {
  Verified: 'border-signal/40 text-signal',
  Built: 'border-accent/50 text-accent-bright',
  'Pending deploy': 'border-hairline text-on-surface/75',
  'Draft pricing': 'border-hairline text-on-surface/75',
  'atlas-ready': 'border-signal/40 text-signal',
  'brief-ready': 'border-accent/50 text-accent-bright',
  'in-progress': 'border-hairline text-on-surface/75',
};

export function StudioHubClient() {
  const [viewMode, setViewMode] = React.useState<ViewMode>('gallery');
  const [selectedUniverse, setSelectedUniverse] = React.useState<string>('all');

  const filteredFlagships = React.useMemo(() => {
    if (selectedUniverse === 'all') return FLAGSHIP_SPRINT_EXPERIENCES;
    return FLAGSHIP_SPRINT_EXPERIENCES.filter((item) => item.universe === selectedUniverse);
  }, [selectedUniverse]);

  return (
    <main className="mx-auto max-w-[1280px] space-y-16 px-4 py-10 md:px-8 md:py-14">
      <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-glass-opaque px-3.5 py-1.5 text-label-sm text-on-surface/80">
            <span className="size-2 rounded-full bg-signal" aria-hidden="true" />
            <span>Starlight Cinematic Web & Material Intelligence</span>
          </div>
          <h1 className="text-display leading-[1.03] font-semibold tracking-display text-balance">
            One material system
            <span className="block text-on-surface/60">across five visual worlds.</span>
          </h1>
          <p className="max-w-[58ch] text-body-md text-on-surface/80 md:text-body-lg">
            15 calibrated materials, 6 synthesized 1024px WebP PBR packs, 12 portable shadcn components, and two flagship web experiences backed by 52 DAM-verified files.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button material="paper" asChild>
              <Link href="/flagships/optical-intelligence">
                <span>Explore Optical Flagship</span>
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button material="ink" asChild>
              <Link href="/materials">
                <span>Open Material Atlas (15)</span>
              </Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-4 pt-1 font-mono text-xs text-on-surface/70">
            <Link href="/flagships/arcanea-worldforge" className="hover:text-accent-bright hover:underline">
              Arcanea Worldforge Portal
            </Link>
            <Link href="/kits" className="hover:text-accent-bright hover:underline">
              Kits &amp; Polar Contracts
            </Link>
            <Link href="/experiments" className="hover:text-accent-bright hover:underline">
              Public Experiments
            </Link>
            <a href="/experiments-blueprint.html" target="_blank" rel="noreferrer" className="hover:text-accent-bright hover:underline">
              Experiments Blueprint HTML
            </a>
            <a href="/portal-offline.html" target="_blank" rel="noreferrer" className="hover:text-accent-bright hover:underline">
              Offline HTML Portal
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-hairline bg-glass-opaque">
          <div className="relative aspect-video w-full overflow-hidden">
            <img
              src="/assets/web/hero-starlight-orbital.webp"
              alt="Optical glass torus refracting light inside a nocturnal observatory"
              width={1344}
              height={756}
              decoding="async"
              fetchPriority="high"
              className="size-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 border-t border-hairline bg-primary/80 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-3 text-label-sm">
                <span className="font-medium text-on-surface">Flagship 01: Starlight Optical Intelligence</span>
                <span className="font-mono text-xs text-signal">Tier B WebP · 1344x756</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="progress-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 id="progress-heading" className="text-headline-md font-semibold tracking-headline-md">
              System build ledger across estate layers
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Distinguishes verified Tier B web artifacts and tested local code from pending 4K EXR archival bakes, cloud deploys, and Polar checkout activation.
            </p>
          </div>
          <span className="font-mono text-xs text-on-surface/65">
            {MATERIAL_CATALOG.length} materials · {GENERATED_ASSETS.length} Tier B renders · {PBR_PACK_RECORDS.length * 5} PBR maps · {VECTOR_ORNAMENTS.length} SVG marks
          </span>
        </div>

        <div className="divide-y divide-hairline border-y border-hairline">
          {ESTATE_PROGRESS_LAYERS.map((layer) => (
            <div
              key={layer.id}
              className="grid gap-2 py-4 md:grid-cols-[180px_1fr_auto] md:items-center md:gap-6"
            >
              <span className="font-mono text-xs text-on-surface/60">{layer.owner}</span>
              <div className="space-y-1">
                <div className="text-body-md font-semibold text-on-surface">{layer.layer}</div>
                <p className="text-body-sm text-on-surface/75">{layer.detail}</p>
              </div>
              <span
                className={`justify-self-start rounded-full border px-2.5 py-0.5 font-mono text-xs md:justify-self-end ${STATUS_STYLE[layer.status] ?? 'border-hairline text-on-surface/70'}`}
              >
                {layer.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="parallel-views-heading" className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-hairline pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="parallel-views-heading" className="text-headline-md font-semibold tracking-headline-md">
              Parallel websites, universes, and kits ({filteredFlagships.length} flagships)
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Switch between Gallery, Spatial Canvas, and Matrix views to oversee every flagship sprint and kit together.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="View mode switcher">
            <Button
              type="button"
              material={viewMode === 'gallery' ? 'paper' : 'ink'}
              size="sm"
              aria-pressed={viewMode === 'gallery'}
              onClick={() => setViewMode('gallery')}
            >
              <Grid3X3 className="size-4" />
              <span>Gallery view</span>
            </Button>
            <Button
              type="button"
              material={viewMode === 'canvas' ? 'paper' : 'ink'}
              size="sm"
              aria-pressed={viewMode === 'canvas'}
              onClick={() => setViewMode('canvas')}
            >
              <Layers className="size-4" />
              <span>Spatial canvas</span>
            </Button>
            <Button
              type="button"
              material={viewMode === 'matrix' ? 'paper' : 'ink'}
              size="sm"
              aria-pressed={viewMode === 'matrix'}
              onClick={() => setViewMode('matrix')}
            >
              <Table2 className="size-4" />
              <span>Comparison matrix</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by universe">
          <Button
            type="button"
            material={selectedUniverse === 'all' ? 'paper' : 'ink'}
            size="sm"
            onClick={() => setSelectedUniverse('all')}
          >
            All universes
          </Button>
          {VISUAL_UNIVERSES.map((u) => (
            <Button
              key={u.id}
              type="button"
              material={selectedUniverse === u.id ? 'paper' : 'ink'}
              size="sm"
              onClick={() => setSelectedUniverse(u.id)}
            >
              <UniverseGlyph universe={u.id} className="size-3.5" />
              <span>{u.name}</span>
            </Button>
          ))}
        </div>

        {viewMode === 'gallery' && (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredFlagships.map((exp) => {
              const universe = VISUAL_UNIVERSES.find((u) => u.id === exp.universe);
              const pattern = EXPERIENCE_PATTERNS.find((p) => p.id === exp.patternId);
              return (
                <article
                  key={exp.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-hairline bg-glass-opaque"
                >
                  {exp.heroImage && (
                    <div className="relative aspect-video w-full overflow-hidden border-b border-hairline">
                      <img
                        src={exp.heroImage}
                        alt={exp.name}
                        width={1344}
                        height={756}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col gap-4 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-label-sm text-accent-bright">
                        <UniverseGlyph universe={exp.universe} className="size-4" />
                        <span>{universe?.name}</span>
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-xs ${STATUS_STYLE[exp.buildStatus] ?? ''}`}
                      >
                        {exp.buildStatus}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-headline-md font-semibold tracking-headline-md">{exp.name}</h3>
                      <p className="mt-2 text-body-sm text-on-surface/75">{exp.summary}</p>
                    </div>
                    <div className="grid gap-2 rounded-md border border-hairline bg-primary/70 p-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-on-surface/60">Owning repository</span>
                        <span className="font-mono text-on-surface">{exp.owningRepo}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-on-surface/60">Experience pattern</span>
                        <span className="font-mono text-on-surface">
                          {pattern?.code} · {pattern?.name}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-on-surface/60">Material stack</span>
                        <span className="font-mono text-on-surface">{exp.materialIds.join(', ')}</span>
                      </div>
                    </div>
                    <ul className="space-y-1.5 text-body-sm text-on-surface/75">
                      {exp.acceptanceCriteria.map((rule) => (
                        <li key={rule} className="flex items-start gap-2">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      {exp.universe === 'starlight' && (
                        <Button material="paper" size="sm" asChild>
                          <Link href="/flagships/optical-intelligence">Open Optical Flagship</Link>
                        </Button>
                      )}
                      {exp.universe === 'arcanea' && (
                        <Button material="paper" size="sm" asChild>
                          <Link href="/flagships/arcanea-worldforge">Open Worldforge Portal</Link>
                        </Button>
                      )}
                      <Button material={exp.universe === 'starlight' || exp.universe === 'arcanea' ? 'ink' : 'paper'} size="sm" asChild>
                        <Link href={`/materials?material=${exp.materialIds[0] ?? 'optical-glass'}`}>
                          Inspect primary material
                        </Link>
                      </Button>
                      <Button material="ink" size="sm" asChild>
                        <Link href={`/studio?universe=${exp.universe}&pattern=${exp.patternId}`}>
                          Compile v0 brief
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {viewMode === 'canvas' && (
          <div className="space-y-4">
            <div className="rounded-lg border border-hairline bg-primary/60 p-4 text-body-sm text-on-surface/75">
              Spatial board across all five visual universes, showing hero artwork, signature materials, and owning repos side by side. Scroll horizontally on smaller viewports.
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4">
              {VISUAL_UNIVERSES.map((universe) => {
                const universeMaterials = MATERIAL_CATALOG.filter((m) => m.universe === universe.id);
                const flagship = FLAGSHIP_SPRINT_EXPERIENCES.find((f) => f.universe === universe.id);
                return (
                  <div
                    key={universe.id}
                    className="flex w-[320px] shrink-0 flex-col gap-4 rounded-lg border border-hairline bg-glass-opaque p-5"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-hairline pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-md border border-hairline bg-primary text-accent-bright">
                          <UniverseGlyph universe={universe.id} className="size-4" />
                        </span>
                        <div>
                          <h3 className="text-body-md font-semibold">{universe.name}</h3>
                          <p className="text-xs text-on-surface/65">{universe.subtitle}</p>
                        </div>
                      </div>
                      <span className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[11px] text-on-surface/70">
                        {universe.classification === 'collector-imprint-mode' ? 'imprint mode' : 'brand pack'}
                      </span>
                    </div>

                    {flagship?.heroImage && (
                      <div className="overflow-hidden rounded-md border border-hairline">
                        <img
                          src={flagship.heroImage}
                          alt={flagship.name}
                          width={1344}
                          height={756}
                          className="aspect-video w-full object-cover"
                        />
                      </div>
                    )}

                    <p className="text-body-sm text-on-surface/75">{universe.worldThesis}</p>

                    <div className="space-y-1.5">
                      <p className="text-label-sm font-medium text-on-surface/85">Signature materials</p>
                      <div className="flex flex-wrap gap-1.5">
                        {universe.signatureMaterials.map((matId) => {
                          const mat = MATERIAL_CATALOG.find((m) => m.id === matId);
                          return (
                            <Link
                              key={matId}
                              href={`/materials?material=${matId}`}
                              className="inline-flex min-h-8 items-center rounded-md border border-hairline bg-primary px-2.5 text-xs text-on-surface/85 hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                            >
                              {mat?.name ?? matId}
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-auto space-y-2 border-t border-hairline pt-3 text-xs text-on-surface/65">
                      <div className="font-mono">{universe.owningRepo}</div>
                      <div>{universeMaterials.length} master-ready materials</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === 'matrix' && (
          <div className="overflow-x-auto rounded-lg border border-hairline bg-glass-opaque">
            <table className="w-full min-w-[780px] border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-hairline bg-primary/70 text-label-sm text-on-surface/80">
                  <th className="px-4 py-3 font-medium">Flagship surface</th>
                  <th className="px-4 py-3 font-medium">Owning repo</th>
                  <th className="px-4 py-3 font-medium">Pattern</th>
                  <th className="px-4 py-3 font-medium">Primary materials</th>
                  <th className="px-4 py-3 font-medium">Budget & status</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredFlagships.map((exp) => {
                  const pattern = EXPERIENCE_PATTERNS.find((p) => p.id === exp.patternId);
                  return (
                    <tr key={exp.id} className="hover:bg-primary/40">
                      <td className="px-4 py-4 font-medium text-on-surface">{exp.name}</td>
                      <td className="px-4 py-4 font-mono text-xs text-on-surface/75">{exp.owningRepo}</td>
                      <td className="px-4 py-4 text-on-surface/80">
                        {pattern?.code} · {pattern?.name}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-on-surface/80">
                        {exp.materialIds.join(', ')}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs">
                        <span className="text-signal">{exp.buildStatus}</span>
                        <span className="block text-on-surface/55">LCP &lt;= 2.5s · 1 GPU max</span>
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          href={`/studio?universe=${exp.universe}&pattern=${exp.patternId}`}
                          className="inline-flex min-h-9 items-center rounded-full border border-hairline px-3 text-xs font-medium text-accent-bright hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                        >
                          Open brief
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="patterns-heading" className="space-y-6">
        <div className="border-b border-hairline pb-4">
          <h2 id="patterns-heading" className="text-headline-md font-semibold tracking-headline-md">
            Six reusable experience patterns
          </h2>
          <p className="mt-1 text-body-sm text-on-surface/70">
            Structural interaction patterns compiled into every v0, Codex, and Claude Code brief.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCE_PATTERNS.map((pattern) => (
            <Card key={pattern.id} material="ink" className="gap-3">
              <CardHeader>
                <span className="font-mono text-xs text-accent-bright">Pattern {pattern.code}</span>
                <CardTitle className="text-body-lg">{pattern.name}</CardTitle>
                <CardDescription>{pattern.sequence}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-body-sm text-on-surface/75">
                <p>
                  <strong className="font-medium text-on-surface">Best for:</strong> {pattern.bestFor}
                </p>
                <p>
                  <strong className="font-medium text-on-surface">Motion stack:</strong> {pattern.primaryMotionTool}
                </p>
                <p className="font-mono text-xs text-on-surface/60">{pattern.gpuBudgetRule}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="kits-preview-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 id="kits-preview-heading" className="text-headline-md font-semibold tracking-headline-md">
              Starlight Experience Studio product ladder
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Free open skills paired with draft-proposed material packs, website kits, and studio sprints (checkout remains gated for Frank).
            </p>
          </div>
          <Button material="paper" size="sm" asChild>
            <Link href="/kits">Inspect full kit blueprints</Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COMMERCIAL_KITS.slice(0, 4).map((kit) => (
            <Card key={kit.id} material="ink" className="gap-3">
              <CardHeader>
                <span className="font-mono text-xs text-signal">{kit.priceLabel}</span>
                <CardTitle className="text-body-md">{kit.name}</CardTitle>
                <CardDescription>{kit.audience}</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-on-surface/70">
                {kit.deliverables[0]}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
