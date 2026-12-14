'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  LIGHTING_RIGS,
  MATERIAL_CATALOG,
  VISUAL_UNIVERSES,
  type LightingRigId,
  type MaterialCategory,
  type MaterialEntry,
  type UniverseId,
} from '@starlight/materials/catalog';
import { GlassSurface, type GlassState } from '@starlight/materials/glass';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@starlight/materials/primitives';
import { CopyButton } from './CopyButton.tsx';
import { InteractivePbrStage } from './InteractivePbrStage.tsx';
import { UniverseGlyph } from './StarlightOrnaments.tsx';

type DegradationSim = 'auto' | 'css-lite' | 'reduced-motion' | 'reduced-transparency';
type StageViewMode = 'macro-optical' | 'live-3d-pbr';
type InspectorTab = 'optics' | 'prompts' | 'code' | 'provenance';

const CATEGORY_LABELS: Record<MaterialCategory | 'all', string> = {
  all: 'All materials (15)',
  'optical-tech': 'Optical & tech (6)',
  'arcanea-fantasy': 'Arcanea fantasy (6)',
  'literary-collector': 'Literary & collector (3)',
};

const RIG_STAGE_BACKDROP: Record<LightingRigId, string> = {
  observatory: 'bg-[radial-gradient(circle_at_75%_22%,rgba(240,200,126,0.16),transparent_48%),radial-gradient(circle_at_20%_80%,rgba(130,216,230,0.10),transparent_55%)]',
  daylight: 'bg-[radial-gradient(circle_at_50%_10%,rgba(239,237,231,0.22),transparent_60%)]',
  arcane: 'bg-[radial-gradient(circle_at_68%_35%,rgba(130,216,230,0.22),transparent_52%),radial-gradient(circle_at_25%_75%,rgba(201,161,92,0.12),transparent_50%)]',
  collector: 'bg-[radial-gradient(circle_at_20%_25%,rgba(201,161,92,0.24),transparent_52%)]',
};

export function MaterialAtlasClient() {
  const [selectedId, setSelectedId] = React.useState<string>('optical-glass');
  const [universeFilter, setUniverseFilter] = React.useState<UniverseId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<MaterialCategory | 'all'>('all');
  const [lightingRig, setLightingRig] = React.useState<LightingRigId>('observatory');
  const [stageMode, setStageMode] = React.useState<StageViewMode>('macro-optical');
  const [degradationSim, setDegradationSim] = React.useState<DegradationSim>('auto');
  const [inspectorTab, setInspectorTab] = React.useState<InspectorTab>('optics');
  const [glassState, setGlassState] = React.useState<GlassState>({ mode: 'css', reason: 'server' });

  const [tunedRoughness, setTunedRoughness] = React.useState<number>(0.04);
  const [tunedMetalness, setTunedMetalness] = React.useState<number>(0.0);
  const [tunedIor, setTunedIor] = React.useState<number>(1.52);
  const [keyAngleDeg, setKeyAngleDeg] = React.useState<number>(38);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramId = params.get('material');
    if (paramId && MATERIAL_CATALOG.some((m) => m.id === paramId)) {
      setSelectedId(paramId);
    }
  }, []);

  const filteredMaterials = React.useMemo(() => {
    return MATERIAL_CATALOG.filter((item) => {
      if (universeFilter !== 'all' && item.universe !== universeFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [universeFilter, categoryFilter]);

  const activeMaterial: MaterialEntry = React.useMemo(() => {
    return (
      MATERIAL_CATALOG.find((m) => m.id === selectedId) ??
      filteredMaterials[0] ??
      MATERIAL_CATALOG[0]!
    );
  }, [selectedId, filteredMaterials]);

  // Reset live 3D tuning sliders to the selected material baseline whenever selection changes.
  React.useEffect(() => {
    setTunedRoughness(activeMaterial.optics.roughness);
    setTunedMetalness(activeMaterial.optics.metalness);
    setTunedIor(activeMaterial.optics.ior);
  }, [activeMaterial]);

  const activeUniverse = VISUAL_UNIVERSES.find((u) => u.id === activeMaterial.universe);
  const activeRig = LIGHTING_RIGS.find((r) => r.id === lightingRig) ?? LIGHTING_RIGS[0]!;
  const stagePoster = activeMaterial.asset.webSrc ?? '/assets/web/optical-glass.webp';

  const showWebglGlass =
    stageMode === 'macro-optical' && degradationSim === 'auto' && activeMaterial.usesWebglRefraction;

  return (
    <main className="mx-auto max-w-[1280px] space-y-10 px-4 py-10 md:px-8 md:py-12">
      <header className="flex flex-col gap-4 border-b border-hairline pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-xs text-accent-bright">Starlight Material Atlas v2 (15/15 master-ready)</p>
          <h1 className="text-headline-lg font-semibold tracking-headline-lg text-balance">
            Fifteen digital materials across <em className="font-serif font-normal text-accent-bright">optics, metal, crystal, and leather.</em>
          </h1>
          <p className="max-w-[64ch] text-body-md text-on-surface/75">
            Inspect every material with its studio macro photograph, toggle the gated Live 3D PBR specimen lab, test reduced-motion and reduced-transparency fallbacks, and copy prompts or install snippets.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button material="paper" size="sm" asChild>
            <Link href={`/studio?universe=${activeMaterial.universe}&material=${activeMaterial.id}`}>
              Use in brief assembler
            </Link>
          </Button>
          <Button material="ink" size="sm" asChild>
            <Link href="/kits">View kits & packages</Link>
          </Button>
        </div>
      </header>

      <section aria-label="Material filters" className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CATEGORY_LABELS) as (MaterialCategory | 'all')[]).map((cat) => (
            <Button
              key={cat}
              type="button"
              material={categoryFilter === cat ? 'paper' : 'ink'}
              size="sm"
              aria-pressed={categoryFilter === cat}
              onClick={() => setCategoryFilter(cat)}
            >
              {CATEGORY_LABELS[cat]}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            material={universeFilter === 'all' ? 'paper' : 'ink'}
            size="sm"
            onClick={() => setUniverseFilter('all')}
          >
            All universes
          </Button>
          {VISUAL_UNIVERSES.map((u) => (
            <Button
              key={u.id}
              type="button"
              material={universeFilter === u.id ? 'paper' : 'ink'}
              size="sm"
              onClick={() => setUniverseFilter(u.id)}
            >
              <UniverseGlyph universe={u.id} className="size-3.5" />
              <span>{u.name}</span>
            </Button>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[310px_1fr]">
        <aside aria-label="Material index" className="space-y-2">
          {filteredMaterials.map((item) => {
            const selected = item.id === activeMaterial.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={
                  selected
                    ? 'flex min-h-14 w-full items-center justify-between gap-3 rounded-lg border border-accent bg-glass-opaque px-3 py-2.5 text-left transition-[border-color,background-color] duration-120 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                    : 'flex min-h-14 w-full items-center justify-between gap-3 rounded-lg border border-hairline bg-primary/80 px-3 py-2.5 text-left transition-[border-color,background-color] duration-120 hover:border-highlight focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                }
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.asset.webSrc && (
                    <img
                      src={item.asset.webSrc}
                      alt=""
                      width={44}
                      height={33}
                      className="h-9 w-12 shrink-0 rounded border border-hairline object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-body-sm font-medium text-on-surface">{item.name}</div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-on-surface/60">
                      <span>IOR {item.optics.ior}</span>
                      <span>R {item.optics.roughness}</span>
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-signal/40 px-2 py-0.5 font-mono text-[11px] text-signal">
                  Master
                </span>
              </button>
            );
          })}
        </aside>

        <section aria-label="Material inspection stage" className="space-y-6">
          <div className="flex flex-col gap-4 rounded-lg border border-hairline bg-glass-opaque p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Stage view mode">
                <Button
                  type="button"
                  size="sm"
                  material={stageMode === 'macro-optical' ? 'paper' : 'ink'}
                  aria-pressed={stageMode === 'macro-optical'}
                  onClick={() => setStageMode('macro-optical')}
                >
                  Optical glass & macro
                </Button>
                <Button
                  type="button"
                  size="sm"
                  material={stageMode === 'live-3d-pbr' ? 'paper' : 'ink'}
                  aria-pressed={stageMode === 'live-3d-pbr'}
                  onClick={() => setStageMode('live-3d-pbr')}
                >
                  Live 3D PBR lab
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {LIGHTING_RIGS.map((rig) => (
                  <Button
                    key={rig.id}
                    type="button"
                    size="sm"
                    material={lightingRig === rig.id ? 'paper' : 'ink'}
                    aria-pressed={lightingRig === rig.id}
                    onClick={() => setLightingRig(rig.id)}
                  >
                    {rig.label}
                  </Button>
                ))}
              </div>
            </div>

            {stageMode === 'macro-optical' ? (
              <>
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Degradation mode simulator">
                  {(
                    [
                      ['auto', 'Auto GPU gate'],
                      ['css-lite', 'CSS tier'],
                      ['reduced-motion', 'Reduced motion'],
                      ['reduced-transparency', 'Reduced transparency'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDegradationSim(mode)}
                      aria-pressed={degradationSim === mode}
                      className={
                        degradationSim === mode
                          ? 'min-h-9 rounded-full border border-signal bg-primary px-3 font-mono text-xs text-signal focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                          : 'min-h-9 rounded-full border border-hairline bg-primary/60 px-3 font-mono text-xs text-on-surface/70 hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {showWebglGlass ? (
                  <GlassSurface
                    poster={stagePoster}
                    posterAlt={`${activeMaterial.name} studio macro specimen`}
                    posterWidth={1152}
                    posterHeight={864}
                    onPlan={setGlassState}
                    className="relative flex min-h-[380px] items-end rounded-lg border border-hairline p-5 md:min-h-[430px]"
                    panelClassName="max-w-[540px]"
                  >
                    <div className={`pointer-events-none absolute inset-0 -z-10 ${RIG_STAGE_BACKDROP[lightingRig]}`} />
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-signal">
                        <span>Tier: {glassState.mode}</span>
                        <span>Probe: {glassState.frameMs ? `${glassState.frameMs.toFixed(2)} ms` : glassState.reason}</span>
                      </div>
                      <h2 className="text-headline-md font-semibold">{activeMaterial.name}</h2>
                      <p className="text-body-sm text-on-surface/85">{activeMaterial.summary}</p>
                    </div>
                  </GlassSurface>
                ) : (
                  <div className="relative flex min-h-[380px] items-end overflow-hidden rounded-lg border border-hairline bg-primary p-5 md:min-h-[430px]">
                    <img
                      src={stagePoster}
                      alt={`${activeMaterial.name} studio macro specimen`}
                      width={1152}
                      height={864}
                      className="absolute inset-0 size-full object-cover"
                    />
                    <div className={`pointer-events-none absolute inset-0 ${RIG_STAGE_BACKDROP[lightingRig]}`} />
                    <div
                      className={
                        degradationSim === 'reduced-transparency'
                          ? 'relative z-10 max-w-[540px] rounded-lg border border-hairline bg-glass-opaque p-6 shadow-[inset_0_1px_0_var(--color-highlight)]'
                          : 'sl-glass relative z-10 max-w-[540px] rounded-lg border border-hairline bg-glass-tint p-6 shadow-[inset_0_1px_0_var(--color-highlight)]'
                      }
                    >
                      <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-xs text-accent-bright">
                        <span>Mode: {degradationSim}</span>
                        <span>Rig: {activeRig.label}</span>
                      </div>
                      <h2 className="text-headline-md font-semibold">{activeMaterial.name}</h2>
                      <p className="mt-2 text-body-sm text-on-surface/85">{activeMaterial.summary}</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-4">
                <InteractivePbrStage
                  material={activeMaterial}
                  lightingRig={lightingRig}
                  roughness={tunedRoughness}
                  metalness={tunedMetalness}
                  ior={tunedIor}
                  keyAngleDeg={keyAngleDeg}
                />
                <div className="grid gap-4 rounded-md border border-hairline bg-primary/80 p-4 sm:grid-cols-4">
                  <label className="space-y-1.5 text-xs">
                    <span className="flex justify-between font-mono text-on-surface/75">
                      <span>Roughness</span>
                      <span className="text-signal">{tunedRoughness.toFixed(2)}</span>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.02"
                      value={tunedRoughness}
                      onChange={(e) => setTunedRoughness(Number(e.target.value))}
                      className="w-full accent-accent"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="flex justify-between font-mono text-on-surface/75">
                      <span>Metalness</span>
                      <span className="text-signal">{tunedMetalness.toFixed(2)}</span>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.02"
                      value={tunedMetalness}
                      onChange={(e) => setTunedMetalness(Number(e.target.value))}
                      className="w-full accent-accent"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="flex justify-between font-mono text-on-surface/75">
                      <span>IOR</span>
                      <span className="text-signal">{tunedIor.toFixed(2)}</span>
                    </span>
                    <input
                      type="range"
                      min="1"
                      max="2.6"
                      step="0.02"
                      value={tunedIor}
                      onChange={(e) => setTunedIor(Number(e.target.value))}
                      className="w-full accent-accent"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="flex justify-between font-mono text-on-surface/75">
                      <span>Key angle</span>
                      <span className="text-signal">{keyAngleDeg} deg</span>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      step="5"
                      value={keyAngleDeg}
                      onChange={(e) => setKeyAngleDeg(Number(e.target.value))}
                      className="w-full accent-accent"
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="grid gap-3 rounded-md border border-hairline bg-primary/70 p-4 text-body-sm md:grid-cols-2">
              <div>
                <span className="font-mono text-xs text-on-surface/60">Active lighting rig</span>
                <p className="mt-1 font-medium text-on-surface">
                  {activeRig.label} ({activeRig.colorTemperature})
                </p>
                <p className="mt-1 text-xs text-on-surface/75">{activeMaterial.lightingNotes[lightingRig]}</p>
              </div>
              <div>
                <span className="font-mono text-xs text-on-surface/60">Universe & reduced motion contract</span>
                <p className="mt-1 font-medium text-on-surface">
                  {activeUniverse?.name} · {activeMaterial.optics.specularRole}
                </p>
                <p className="mt-1 text-xs text-on-surface/75">{activeMaterial.webBudget.reducedMotionRule}</p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-hairline bg-glass-opaque p-5">
            <div className="flex flex-wrap gap-2 border-b border-hairline pb-4" role="tablist" aria-label="Material engineering details">
              {(
                [
                  ['optics', 'Optics & PBR maps'],
                  ['prompts', 'Generation prompts'],
                  ['code', 'Code & shadcn'],
                  ['provenance', 'DAM & provenance'],
                ] as const
              ).map(([tab, label]) => (
                <Button
                  key={tab}
                  type="button"
                  role="tab"
                  size="sm"
                  aria-selected={inspectorTab === tab}
                  material={inspectorTab === tab ? 'paper' : 'ink'}
                  onClick={() => setInspectorTab(tab)}
                >
                  {label}
                </Button>
              ))}
            </div>

            {inspectorTab === 'optics' && (
              <div className="mt-5 space-y-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {[
                    ['IOR', String(tunedIor.toFixed(2))],
                    ['Roughness', String(tunedRoughness.toFixed(2))],
                    ['Metalness', String(tunedMetalness.toFixed(2))],
                    ['Transmission', String(activeMaterial.optics.transmission)],
                    ['Thickness', `${activeMaterial.optics.thickness} mm`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-md border border-hairline bg-primary/75 p-3">
                      <div className="font-mono text-xs text-on-surface/60">{k}</div>
                      <div className="mt-1 font-mono text-body-lg font-medium text-on-surface">{v}</div>
                    </div>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-md border border-hairline">
                  <table className="w-full min-w-[520px] border-collapse text-left text-body-sm">
                    <thead>
                      <tr className="border-b border-hairline bg-primary/80 text-xs text-on-surface/75">
                        <th className="px-3 py-2.5 font-medium">Channel</th>
                        <th className="px-3 py-2.5 font-medium">Format</th>
                        <th className="px-3 py-2.5 font-medium">Resolution</th>
                        <th className="px-3 py-2.5 font-medium">Physical role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {activeMaterial.pbrMaps.map((channel) => (
                        <tr key={channel.channel}>
                          <td className="px-3 py-2.5 font-mono text-xs text-accent-bright">{channel.channel}</td>
                          <td className="px-3 py-2.5 font-mono text-xs text-on-surface/80">{channel.bitDepth}</td>
                          <td className="px-3 py-2.5 font-mono text-xs text-on-surface/80">{channel.resolution}</td>
                          <td className="px-3 py-2.5 text-xs text-on-surface/75">{channel.purpose}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {inspectorTab === 'prompts' && (
              <div className="mt-5 space-y-4">
                {(
                  [
                    ['Antigravity Native / Nano Banana (macro & texture base)', activeMaterial.prompts.image],
                    ['Blender Cycles shader graph', activeMaterial.prompts.blender],
                    ['Veo continuous motion loop (4 to 8 seconds)', activeMaterial.prompts.video],
                  ] as const
                ).map(([title, body]) => (
                  <Card key={title} material="ink" className="gap-2 bg-primary/80">
                    <CardHeader className="flex-row items-center justify-between gap-3">
                      <CardTitle className="text-body-sm font-medium">{title}</CardTitle>
                      <CopyButton value={body} label="Copy prompt" />
                    </CardHeader>
                    <CardContent className="font-mono text-xs leading-relaxed text-on-surface/80">
                      {body}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {inspectorTab === 'code' && (
              <div className="mt-5 space-y-4">
                {[
                  ['Install via shadcn registry', activeMaterial.install.shadcnCommand],
                  ['Next.js / React component usage', activeMaterial.install.reactSnippet],
                  [
                    'Tuned React Three Fiber MeshPhysicalMaterial',
                    `<meshPhysicalMaterial roughness={${tunedRoughness.toFixed(2)}} metalness={${tunedMetalness.toFixed(2)}} ior={${tunedIor.toFixed(2)}} transmission={${activeMaterial.optics.transmission}} thickness={${activeMaterial.optics.thickness}} />`,
                  ],
                ].map(([label, snippet]) => (
                  <div key={label} className="rounded-md border border-hairline bg-primary/85 p-4">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-label-sm font-medium text-on-surface">{label}</span>
                      <CopyButton value={snippet} label="Copy code" />
                    </div>
                    <pre className="overflow-x-auto font-mono text-xs text-signal">{snippet}</pre>
                  </div>
                ))}
              </div>
            )}

            {inspectorTab === 'provenance' && (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-md border border-hairline bg-primary/80 p-4 text-body-sm">
                  <div className="font-mono text-xs text-on-surface/60">Asset tier & DAM key</div>
                  <div className="font-medium text-on-surface">{activeMaterial.asset.assetTier}</div>
                  <div className="font-mono text-xs text-signal">{activeMaterial.asset.damKey}</div>
                  <div className="pt-2 text-xs text-on-surface/75">
                    Web budget: &lt;= {activeMaterial.webBudget.heroMaxKb} KB WebP · LCP &lt;= {activeMaterial.webBudget.lcpTargetMs} ms · GPU probe &lt;= {activeMaterial.webBudget.gpuFrameMsMax} ms
                  </div>
                </div>
                <div className="space-y-2 rounded-md border border-hairline bg-primary/80 p-4 text-body-sm">
                  <div className="font-mono text-xs text-on-surface/60">Provenance sidecar</div>
                  <div className="font-mono text-xs text-on-surface">
                    {activeMaterial.asset.provenancePath}
                  </div>
                  <div className="pt-2">
                    <Button material="ink" size="sm" asChild>
                      <Link href="/assets">Inspect full DAM manifest</Link>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
