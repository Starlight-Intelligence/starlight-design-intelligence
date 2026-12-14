'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@starlight/materials/primitives';
import { CinematicHeroStage, ProvenanceRibbon } from '@starlight/materials/cinematic';
import { Check, Copy, ExternalLink } from 'lucide-react';
import {
  ESTATE_EXPERIMENT_LAYERS,
  EXPERIMENT_ARCHETYPES,
  PUBLIC_EXPERIMENTS,
  PUBLIC_PREVIEW_ORIGIN,
  REGISTRY_ITEMS_LIVE,
  REGISTRY_SHA256,
  type LiveRegistryItem,
  type PublicExperimentEntry,
} from '../data/experiments-data.ts';

type RegistryFilterKind = 'all' | 'components' | 'foundations';
type ExperimentFilterKind = 'all' | 'live-preview' | 'buyer-rebrand' | 'queued';

const EXP_CATEGORY_LABELS: Record<ExperimentFilterKind, string> = {
  all: 'All experiments (6)',
  'live-preview': 'Live previews',
  'buyer-rebrand': 'Buyer rebrand proof',
  queued: 'Queued Tier A',
};

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Button
      type="button"
      size="sm"
      material="ink"
      onClick={handleCopy}
      aria-label={label}
      className="gap-1.5 font-mono text-xs"
    >
      {copied ? <Check className="size-3.5 text-signal" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      <span>{copied ? 'Copied' : label}</span>
    </Button>
  );
}

export function ExperimentsLabClient() {
  const [activeLayerId, setActiveLayerId] = React.useState(ESTATE_EXPERIMENT_LAYERS[0]!.id);
  const [regFilter, setRegFilter] = React.useState<RegistryFilterKind>('all');
  const [regQuery, setRegQuery] = React.useState('');
  const [selectedItemName, setSelectedItemName] = React.useState(
    REGISTRY_ITEMS_LIVE.find((item) => item.name === 'cinematic-hero-stage')?.name ??
      REGISTRY_ITEMS_LIVE[0]!.name
  );
  const [expFilter, setExpFilter] = React.useState<ExperimentFilterKind>('all');
  const [archetypeId, setArchetypeId] = React.useState(EXPERIMENT_ARCHETYPES[0]!.id);
  const [slugInput, setSlugInput] = React.useState(EXPERIMENT_ARCHETYPES[0]!.defaultSlug);

  const activeLayer =
    ESTATE_EXPERIMENT_LAYERS.find((layer) => layer.id === activeLayerId) ??
    ESTATE_EXPERIMENT_LAYERS[0]!;

  const filteredRegistry = React.useMemo(() => {
    const q = regQuery.trim().toLowerCase();
    return REGISTRY_ITEMS_LIVE.filter((item) => {
      const kindOk =
        regFilter === 'all' ||
        (regFilter === 'components' ? item.kind === 'component' : item.kind !== 'component');
      const queryOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return kindOk && queryOk;
    });
  }, [regFilter, regQuery]);

  const inspectedItem: LiveRegistryItem =
    REGISTRY_ITEMS_LIVE.find((item) => item.name === selectedItemName) ?? REGISTRY_ITEMS_LIVE[0]!;

  const filteredExperiments: readonly PublicExperimentEntry[] = React.useMemo(() => {
    if (expFilter === 'all') return PUBLIC_EXPERIMENTS;
    return PUBLIC_EXPERIMENTS.filter((exp) => exp.category === expFilter);
  }, [expFilter]);

  const activeArchetype =
    EXPERIMENT_ARCHETYPES.find((arch) => arch.id === archetypeId) ?? EXPERIMENT_ARCHETYPES[0]!;

  const cleanSlug =
    slugInput
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '') || 'exp-demo';
  const previewWorkerName = cleanSlug.startsWith('exp-')
    ? `${cleanSlug}-preview`
    : `exp-${cleanSlug}-preview`;
  const previewWorkerUrl = `https://${previewWorkerName}.frankxai.workers.dev/`;

  const generatedWorkflow = React.useMemo(() => {
    const registryUrls = activeArchetype.baseItems
      .map((name) => `  ${PUBLIC_PREVIEW_ORIGIN}/r/${name}.json`)
      .join(' \\\n');
    return [
      `# 1. Branch an isolated worktree cleanly (zero risk to main or sibling harnesses)`,
      `git worktree add -b agent/experiment/${cleanSlug} ../worktrees/${cleanSlug} origin/main`,
      ``,
      `# 2. Pull live Starlight registry items directly from HTTPS /r/*.json endpoints`,
      `npx shadcn@latest add \\`,
      registryUrls,
      ``,
      `# 3. Rebrand via app/globals.css CSS variables + enforce quality gates`,
      `python C:/Users/frank/starlight/repos/starlight-design-intelligence/scripts/verify_anti_slop.py --path ./app`,
      `pnpm typecheck && pnpm build`,
      ``,
      `# 4. Ship public non-production Workers preview (EUR 0 marginal cost)`,
      `npx wrangler deploy --name ${previewWorkerName}`,
      `# Live preview: ${previewWorkerUrl}`,
      ``,
      `# 5. Promote winning components back to packages/materials (or prune losers)`,
      `# npx wrangler delete --name ${previewWorkerName}`,
    ].join('\n');
  }, [activeArchetype, cleanSlug, previewWorkerName, previewWorkerUrl]);

  return (
    <main className="space-y-14 pb-12">
      <CinematicHeroStage
        eyebrow="Public Experiments Control · SSOT to Live Workers"
        telemetryBadge={`${REGISTRY_ITEMS_LIVE.length} /r/*.json Live · CORS *`}
        headline="Run public experiments from one design library"
        headlineMuted="without touching production domains."
        subcopy="Expose @starlight/materials over public CORS-enabled /r/*.json endpoints, launch isolated Cloudflare Workers experiments, verify desktop/mobile quality, and promote only proven winners."
        posterSrc="/assets/web/hero-starlight-orbital.webp"
        posterAlt="Starlight optical lens prism backdrop"
        posterWidth={1344}
        posterHeight={756}
        primaryCta={
          <Button material="paper" asChild>
            <a href="#registry-explorer">Explore /r/*.json Registry ({REGISTRY_ITEMS_LIVE.length})</a>
          </Button>
        }
        secondaryCta={
          <Button material="ink" asChild>
            <a href="/experiments-blueprint.html" target="_blank" rel="noreferrer" className="gap-1.5">
              <span>Zero-CDN HTML Blueprint</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </Button>
        }
        focalSlot={
          <div className="min-w-0 space-y-4 border-t border-hairline pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <p className="font-mono text-xs text-signal">Operating Envelope &amp; Safeguards</p>
            <p className="text-body-sm text-on-surface/80">
              Internal design primitives stay clean in Starlight-Intelligence/starlight-design-intelligence. Experiments ship to ephemeral *.workers.dev previews with strict CSS-token isolation and zero --prod blast radius.
            </p>
            <dl className="grid grid-cols-1 gap-4 border-t border-hairline pt-4 sm:grid-cols-3">
              <div>
                <dt className="font-mono text-[11px] text-on-surface/60">Live Registry</dt>
                <dd className="mt-0.5 font-mono text-body-lg text-accent-bright">
                  {REGISTRY_ITEMS_LIVE.length} JSON
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-on-surface/60">GPU Cap</dt>
                <dd className="mt-0.5 font-mono text-body-lg text-accent-bright">&lt;= 8 ms</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-on-surface/60">Preview Cost</dt>
                <dd className="mt-0.5 font-mono text-body-lg text-accent-bright">EUR 0</dd>
              </div>
            </dl>
          </div>
        }
      />

      <div className="mx-auto max-w-[1280px] space-y-16 px-4 md:px-8">
        <section aria-labelledby="architecture-layers-heading" className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
            <div className="space-y-1">
              <p className="font-mono text-xs text-signal">1 · Estate Separation</p>
              <h2 id="architecture-layers-heading" className="text-headline-md font-semibold tracking-headline-md">
                Where internal SSOT stops and public experiments begin
              </h2>
            </div>
            <Link href="/assets" className="font-mono text-xs text-accent-bright hover:underline">
              Inspect 52 DAM assets -&gt;
            </Link>
          </div>

          <div
            role="tablist"
            aria-label="Design estate layers"
            className="flex flex-wrap gap-2"
          >
            {ESTATE_EXPERIMENT_LAYERS.map((layer) => {
              const selected = layer.id === activeLayer.id;
              return (
                <Button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  size="sm"
                  material={selected ? 'paper' : 'ink'}
                  onClick={() => setActiveLayerId(layer.id)}
                >
                  {layer.step} · {layer.name}
                </Button>
              );
            })}
          </div>

          <div className="grid min-w-0 gap-6 rounded-xl border border-hairline bg-glass-opaque p-5 lg:grid-cols-[1.15fr_0.85fr] md:p-6">
            <div className="min-w-0 space-y-3">
              <span className="inline-block rounded-full border border-hairline px-3 py-1 font-mono text-xs text-signal">
                {activeLayer.visibility}
              </span>
              <h3 className="text-headline-sm font-semibold text-on-surface">
                {activeLayer.step} · {activeLayer.name}
              </h3>
              <p className="max-w-[60ch] text-body-sm text-on-surface/80 md:text-body-md">
                {activeLayer.roleSummary}
              </p>
            </div>
            <dl className="min-w-0 divide-y divide-hairline border-y border-hairline text-xs">
              <div className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                <dt className="shrink-0 font-mono text-on-surface/60">Canonical Owner</dt>
                <dd className="break-words font-mono text-on-surface sm:text-right">{activeLayer.ownerRepo}</dd>
              </div>
              <div className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                <dt className="shrink-0 font-mono text-on-surface/60">Surface / URL</dt>
                <dd className="break-words font-mono text-signal sm:text-right">{activeLayer.surfaceUrl}</dd>
              </div>
              <div className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                <dt className="shrink-0 font-mono text-on-surface/60">Promotion Gate</dt>
                <dd className="break-words font-mono text-accent-bright sm:text-right">{activeLayer.gateRule}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="registry-explorer" aria-labelledby="registry-heading" className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
            <div className="space-y-1">
              <p className="font-mono text-xs text-signal">2 · Live CORS shadcn Registry</p>
              <h2 id="registry-heading" className="text-headline-md font-semibold tracking-headline-md">
                Public /r/*.json modules served from Cloudflare Workers
              </h2>
              <p className="max-w-[62ch] text-body-sm text-on-surface/75">
                Any Next.js app, v0 session, or coding agent can install these components directly over HTTPS without cloning packages/materials.
              </p>
            </div>
            <CopyButton
              value={`${PUBLIC_PREVIEW_ORIGIN}/r/registry.json`}
              label="Copy index URL"
            />
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter registry module type">
              {(
                [
                  ['all', `All modules (${REGISTRY_ITEMS_LIVE.length})`],
                  [
                    'components',
                    `Components (${REGISTRY_ITEMS_LIVE.filter((i) => i.kind === 'component').length})`,
                  ],
                  [
                    'foundations',
                    `Tokens, Hooks & Lib (${REGISTRY_ITEMS_LIVE.filter((i) => i.kind !== 'component').length})`,
                  ],
                ] as const
              ).map(([kind, label]) => (
                <Button
                  key={kind}
                  type="button"
                  size="sm"
                  material={regFilter === kind ? 'paper' : 'ink'}
                  aria-pressed={regFilter === kind}
                  onClick={() => setRegFilter(kind)}
                >
                  {label}
                </Button>
              ))}
            </div>

            <label className="flex min-w-0 items-center gap-2 text-xs">
              <span className="sr-only">Search registry items</span>
              <input
                type="search"
                value={regQuery}
                onChange={(e) => setRegQuery(e.target.value)}
                placeholder="Search components or hooks..."
                className="min-h-11 w-full rounded-full border border-hairline bg-glass-opaque px-4 text-xs text-on-surface placeholder:text-on-surface/50 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus md:min-h-9 md:w-72"
              />
            </label>
          </div>

          <div className="grid min-w-0 gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="min-w-0 divide-y divide-hairline border-y border-hairline">
              {filteredRegistry.map((item) => {
                const selected = item.name === inspectedItem.name;
                return (
                  <div
                    key={item.name}
                    className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-accent-bright">{item.name}</span>
                        <span className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[10px] text-on-surface/65">
                          {item.fileCount} files · {(item.bytes / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      <p className="text-body-sm font-medium text-on-surface">{item.title}</p>
                      <p className="line-clamp-2 text-xs text-on-surface/70">{item.description}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        material={selected ? 'paper' : 'ink'}
                        aria-pressed={selected}
                        onClick={() => setSelectedItemName(item.name)}
                      >
                        {selected ? 'Inspecting' : 'Inspect'}
                      </Button>
                      <Button size="sm" material="ink" asChild>
                        <a href={item.relativeUrl} target="_blank" rel="noreferrer">
                          JSON
                        </a>
                      </Button>
                    </div>
                  </div>
                );
              })}
              {filteredRegistry.length === 0 && (
                <p className="py-6 text-body-sm text-on-surface/65">
                  No registry items matched that search query.
                </p>
              )}
            </div>

            <aside aria-label="Selected registry module details" className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
              <div className="min-w-0 space-y-4 rounded-xl border border-hairline bg-glass-opaque p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                  <div className="min-w-0">
                    <div className="font-mono text-xs text-signal">Selected Registry Item</div>
                    <h3 className="truncate text-body-lg font-semibold text-on-surface">
                      {inspectedItem.name}
                    </h3>
                  </div>
                  <CopyButton value={inspectedItem.shadcnCommand} label="Copy install CLI" />
                </div>

                <div className="min-w-0 space-y-2 text-xs">
                  <div className="font-mono text-on-surface/60">Public HTTPS Endpoint</div>
                  <a
                    href={inspectedItem.relativeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block break-all font-mono text-signal hover:underline"
                  >
                    {inspectedItem.publicUrl}
                  </a>
                </div>

                <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-hairline bg-primary p-4 font-mono text-xs text-signal">
                  {`${inspectedItem.shadcnCommand}\n\n${inspectedItem.sampleSnippet}`}
                </pre>
              </div>
            </aside>
          </div>
        </section>

        <section aria-labelledby="active-experiments-heading" className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
            <div className="space-y-1">
              <p className="font-mono text-xs text-signal">3 · Experiment Portfolio</p>
              <h2 id="active-experiments-heading" className="text-headline-md font-semibold tracking-headline-md">
                Active public previews &amp; queued candidates
              </h2>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter experiment status">
              {(Object.keys(EXP_CATEGORY_LABELS) as ExperimentFilterKind[]).map((cat) => (
                <Button
                  key={cat}
                  type="button"
                  size="sm"
                  material={expFilter === cat ? 'paper' : 'ink'}
                  aria-pressed={expFilter === cat}
                  onClick={() => setExpFilter(cat)}
                >
                  {EXP_CATEGORY_LABELS[cat]}
                </Button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-hairline border-y border-hairline">
            {filteredExperiments.map((exp) => (
              <div
                key={exp.id}
                className="grid gap-3 py-4 md:grid-cols-[120px_1fr_auto] md:items-center md:gap-6"
              >
                <div className="space-y-1">
                  <div className="font-mono text-xs text-accent-bright">{exp.code}</div>
                  <span className="inline-block rounded-full border border-hairline px-2.5 py-0.5 font-mono text-[11px] text-signal">
                    {exp.status}
                  </span>
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="text-body-md font-semibold text-on-surface">{exp.name}</h3>
                    <span className="font-mono text-xs text-on-surface/60">
                      {exp.universe} · {exp.archetype}
                    </span>
                  </div>
                  <p className="text-body-sm text-on-surface/80">{exp.notes}</p>
                  <p className="font-mono text-xs text-on-surface/65">{exp.evidenceMetric}</p>
                </div>
                <div className="flex shrink-0 items-center">
                  {exp.relativePath.startsWith('http') || exp.relativePath.endsWith('.html') ? (
                    <Button size="sm" material="paper" asChild>
                      <a href={exp.url} target="_blank" rel="noreferrer" className="gap-1.5">
                        <span>{exp.category === 'queued' ? 'Inspect Material' : 'Open Preview'}</span>
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  ) : (
                    <Button size="sm" material="ink" asChild>
                      <Link href={exp.relativePath}>
                        {exp.category === 'queued' ? 'Inspect Material' : 'Open Route'}
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="launcher-heading" className="min-w-0 space-y-5">
          <div className="space-y-1 border-b border-hairline pb-4">
            <p className="font-mono text-xs text-signal">4 · Repeatable 5-Step Protocol</p>
            <h2 id="launcher-heading" className="text-headline-md font-semibold tracking-headline-md">
              Launch a new public experiment safely in 5 commands
            </h2>
            <p className="max-w-[64ch] text-body-sm text-on-surface/75">
              Select a starter archetype and experiment slug to generate the isolated branch, live /r/*.json install, anti-slop check, ephemeral Worker deploy, and cleanup command.
            </p>
          </div>

          <div className="grid min-w-0 gap-6 rounded-xl border border-hairline bg-glass-opaque p-5 lg:grid-cols-[340px_1fr] md:p-6">
            <div className="min-w-0 space-y-4">
              <label className="block space-y-1.5">
                <span className="font-mono text-xs text-on-surface/70">Starter Archetype</span>
                <select
                  value={archetypeId}
                  onChange={(e) => {
                    const nextArch =
                      EXPERIMENT_ARCHETYPES.find((a) => a.id === e.target.value) ??
                      EXPERIMENT_ARCHETYPES[0]!;
                    setArchetypeId(nextArch.id);
                    setSlugInput(nextArch.defaultSlug);
                  }}
                  aria-label="Experiment archetype"
                  className="min-h-11 w-full rounded-lg border border-hairline bg-primary px-3 text-xs text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                >
                  {EXPERIMENT_ARCHETYPES.map((arch) => (
                    <option key={arch.id} value={arch.id}>
                      {arch.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-xs text-on-surface/70">Experiment Slug</span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  placeholder="exp-prism-hero"
                  aria-label="Experiment slug"
                  className="min-h-11 w-full rounded-lg border border-hairline bg-primary px-3 font-mono text-xs text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                />
              </label>

              <p className="text-xs text-on-surface/75">{activeArchetype.notes}</p>
              <CopyButton value={generatedWorkflow} label="Copy 5-step CLI workflow" />
            </div>

            <div className="min-w-0 space-y-2">
              <div className="break-all font-mono text-xs text-accent-bright">
                Preview target: {previewWorkerUrl}
              </div>
              <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-hairline bg-primary p-4 font-mono text-xs leading-relaxed text-signal">
                {generatedWorkflow}
              </pre>
            </div>
          </div>

          <ProvenanceRibbon
            assetId="sl-experiments-control"
            r2Bucket="starlight-media-public"
            r2Key="r/registry.json"
            sha256={REGISTRY_SHA256}
            rightsStatus="Apache-2.0 Registry · Staging Only"
            tier="Public Workers"
          />
        </section>
      </div>
    </main>
  );
}
