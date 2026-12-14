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
import { InteractivePbrStage, type PbrChannelView } from './InteractivePbrStage.tsx';
import { UniverseGlyph } from './StarlightOrnaments.tsx';
import { PBR_PACK_RECORDS } from '../data/atlas-runtime.ts';

type DegradationSim = 'auto' | 'css-lite' | 'reduced-motion' | 'reduced-transparency';
type StageViewMode = 'macro-optical' | 'live-3d-pbr';
type InspectorTab = 'optics' | 'prompts' | 'code' | 'provenance';

const CHANNEL_OPTIONS: readonly { id: PbrChannelView; label: string }[] = [
  { id: 'composite', label: 'Composite' },
  { id: 'albedo', label: 'Albedo' },
  { id: 'normal', label: 'Normal' },
  { id: 'roughness', label: 'Roughness' },
  { id: 'metalness', label: 'Metalness' },
  { id: 'ao', label: 'AO' },
];

const CATEGORY_LABELS: Record<MaterialCategory | 'all', string> = {
  all: 'All materials (15)',
  'optical-tech': 'Optical & tech (6)',
  'arcanea-fantasy': 'Arcanea fantasy (6)',
  'literary-collector': 'Literary & collector (3)',
};

const RIG_STAGE_BACKDROP: Record<LightingRigId, string> = {
  observatory: 'bg-[radial-gradient(circle_at_75%_22%,color-mix(in_oklab,var(--sl-color-accent-bright)_16%,transparent),transparent_48%)]',
  daylight: 'bg-[radial-gradient(circle_at_50%_10%,color-mix(in_oklab,var(--sl-color-on-surface)_18%,transparent),transparent_60%)]',
  arcane: 'bg-[radial-gradient(circle_at_68%_35%,color-mix(in_oklab,var(--sl-color-signal)_18%,transparent),transparent_52%)]',
  collector: 'bg-[radial-gradient(circle_at_20%_25%,color-mix(in_oklab,var(--sl-color-accent)_18%,transparent),transparent_52%)]',
};

export function MaterialAtlasClient() {
  const [selectedId, setSelectedId] = React.useState<string>('optical-glass');
  const [universeFilter, setUniverseFilter] = React.useState<UniverseId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<MaterialCategory | 'all'>('all');
  const [lightingRig, setLightingRig] = React.useState<LightingRigId>('observatory');
  const [stageMode, setStageMode] = React.useState<StageViewMode>('macro-optical');
  const [channelView, setChannelView] = React.useState<PbrChannelView>('composite');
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
  const activePbrPack = PBR_PACK_RECORDS.find((p) => p.materialId === activeMaterial.id);

  const showWebglGlass =
    stageMode === 'macro-optical' && degradationSim === 'auto' && activeMaterial.usesWebglRefraction;

  return (
    <main className="mx-auto max-w-[1280px] space-y-8 px-4 py-8 md:px-8 md:py-10">
      <header className="flex flex-col gap-4 border-b border-hairline pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <p className="font-mono text-xs text-accent-bright">
            Starlight Material Atlas v2 · 15 materials (6 PBR packs · 9 scalar presets)
          </p>
          <h1 className="text-headline-lg font-semibold tracking-headline-lg text-balance">
            Fifteen surfaces across optics, steel, crystal, and archival binding.
          </h1>
          <p className="max-w-[64ch] text-body-sm text-on-surface/75 md:text-body-md">
            Toggle Live 3D PBR shading, solo individual 1024px WebP maps, test reduced-motion fallbacks, and verify Tier B web assets versus pending 4K EXR archival bakes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button material="paper" size="sm" asChild>
            <Link href={`/studio?universe=${activeMaterial.universe}&material=${activeMaterial.id}`}>
              Use in brief assembler
            </Link>
          </Button>
          <Button material="ink" size="sm" asChild>
            <Link href="/kits">View kits &amp; packages</Link>
          </Button>
        </div>
      </header>

      <section aria-label="Material filters" className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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

        <label className="flex items-center gap-2 text-xs">
          <span className="font-mono text-on-surface/65">Universe</span>
          <select
            value={universeFilter}
            onChange={(e) => setUniverseFilter(e.target.value as UniverseId | 'all')}
            aria-label="Filter by universe"
            className="min-h-11 rounded-full border border-hairline bg-glass-opaque px-3.5 text-xs text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus md:min-h-9"
          >
            <option value="all">All universes (5)</option>
            {VISUAL_UNIVERSES.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* Compact mobile specimen scroller so the main inspection stage stays above the 390px fold */}
      <nav aria-label="Quick material selector" className="flex w-full max-w-full min-w-0 gap-2 overflow-x-auto pb-1 lg:hidden">
        {filteredMaterials.map((item) => {
          const selected = item.id === activeMaterial.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setChannelView('composite');
              }}
              className={
                selected
                  ? 'flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-accent bg-glass-opaque px-3.5 text-xs font-medium text-on-surface'
                  : 'flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-hairline bg-primary px-3.5 text-xs text-on-surface/75'
              }
            >
              <span>{item.name}</span>
              {item.asset.pbrPackPath && <span className="font-mono text-[10px] text-signal">PBR</span>}
            </button>
          );
        })}
      </nav>

      <div className="grid min-w-0 gap-8 lg:grid-cols-[300px_1fr]">
        <aside aria-label="Material index" className="hidden space-y-2 lg:block">
          {filteredMaterials.map((item) => {
            const selected = item.id === activeMaterial.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setChannelView('composite');
                }}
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
                  {item.asset.pbrPackPath ? '5-PBR' : 'WebP'}
                </span>
              </button>
            );
          })}
        </aside>

        <section aria-label="Material inspection stage" className="min-w-0 space-y-6">
          <div className="flex min-w-0 flex-col gap-4 rounded-lg border border-hairline bg-glass-opaque p-4 sm:p-5">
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
                  channelView={channelView}
                />
                {activePbrPack && (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Solo shader channel">
                    {CHANNEL_OPTIONS.map((ch) => (
                      <Button
                        key={ch.id}
                        type="button"
                        size="sm"
                        material={channelView === ch.id ? 'paper' : 'ink'}
                        aria-pressed={channelView === ch.id}
                        onClick={() => setChannelView(ch.id)}
                      >
                        {ch.label}
                      </Button>
                    ))}
                  </div>
                )}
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
              ).map(([tab, label], idx, arr) => (
                <Button
                  key={tab}
                  type="button"
                  id={`atlas-tab-${tab}`}
                  role="tab"
                  size="sm"
                  aria-selected={inspectorTab === tab}
                  aria-controls={`atlas-panel-${tab}`}
                  tabIndex={inspectorTab === tab ? 0 : -1}
                  material={inspectorTab === tab ? 'paper' : 'ink'}
                  onClick={() => setInspectorTab(tab)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      setInspectorTab(arr[(idx + 1) % arr.length]![0]);
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setInspectorTab(arr[(idx - 1 + arr.length) % arr.length]![0]);
                    }
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>

            {inspectorTab === 'optics' && (
              <div id="atlas-panel-optics" role="tabpanel" aria-labelledby="atlas-tab-optics" className="mt-5 space-y-6">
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

                {activePbrPack ? (
                  <div className="space-y-3 rounded-md border border-hairline bg-primary/65 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="text-signal">Inspectable 1024px WebP PBR Maps (5 channels verified)</span>
                      <span className="text-on-surface/60">4K 16-bit EXR archival bake pending</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                      {activePbrPack.channels.map((ch) => (
                        <a
                          key={ch.channel}
                          href={ch.localPath}
                          target="_blank"
                          rel="noreferrer"
                          className="overflow-hidden rounded-md border border-hairline bg-glass-opaque hover:border-accent"
                        >
                          <img
                            src={ch.localPath}
                            alt={`${activeMaterial.name} ${ch.channel} PBR channel`}
                            width={256}
                            height={256}
                            loading="lazy"
                            className="aspect-square w-full object-cover"
                          />
                          <div className="flex items-center justify-between px-2.5 py-2 font-mono text-[11px]">
                            <span className="text-accent-bright">{ch.channel}</span>
                            <span className="text-on-surface/65">{ch.kb} KB</span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-md border border-hairline bg-primary/65 p-4 text-body-sm text-on-surface/80">
                    <div className="font-mono text-xs text-accent-bright">Scalar Physical Preset (Tier B WebP macro only)</div>
                    <p className="mt-1 text-xs text-on-surface/70">
                      This secondary material renders from its Tier B WebP macro poster plus calibrated scalar optics; the 5-map 1024px/4K PBR texture bake is queued per docs/archival-material-and-film-workflow.md.
                    </p>
                  </div>
                )}

                <div className="overflow-x-auto rounded-md border border-hairline">
                  <table className="w-full min-w-[520px] border-collapse text-left text-body-sm">
                    <thead>
                      <tr className="border-b border-hairline bg-primary/80 text-xs text-on-surface/75">
                        <th className="px-3 py-2.5 font-medium">Target Channel Spec</th>
                        <th className="px-3 py-2.5 font-medium">Archival Target</th>
                        <th className="px-3 py-2.5 font-medium">Current Web Status</th>
                        <th className="px-3 py-2.5 font-medium">Physical role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {activeMaterial.pbrMaps.map((channel) => (
                        <tr key={channel.channel}>
                          <td className="px-3 py-2.5 font-mono text-xs text-accent-bright">{channel.channel}</td>
                          <td className="px-3 py-2.5 font-mono text-xs text-on-surface/80">{channel.bitDepth} · {channel.resolution.split('/')[0]}</td>
                          <td className="px-3 py-2.5 font-mono text-xs text-signal">
                            {activePbrPack && ['albedo', 'normal', 'roughness', 'metalness', 'ao'].includes(channel.channel)
                              ? '1024px WebP live'
                              : 'Archival bake pending'}
                          </td>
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
