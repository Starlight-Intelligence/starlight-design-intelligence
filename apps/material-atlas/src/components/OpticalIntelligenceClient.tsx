'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  BRAND_EXPERIENCE_MANIFESTS,
  LIGHTING_RIGS,
  MATERIAL_CATALOG,
  type LightingRigId,
} from '@starlight/materials/catalog';
import {
  BrandAtmosphereRail,
  CinematicHeroStage,
  LivingDemoFrame,
  ProvenanceRibbon,
  ScrollChapterReveal,
  type LivingDemoTab,
} from '@starlight/materials/cinematic';
import { Button } from '@starlight/materials/primitives';
import opticalManifest from '../../../../packages/materials/manifests/starlight-optical-intelligence.manifest.json';
import opticalCheckoutContract from '../../../../kits/optical-intelligence-kit/CHECKOUT-CONTRACT.json';
import opticalReleaseManifest from '../../../../kits/optical-intelligence-kit/RELEASE-MANIFEST.json';
import { GENERATED_ASSETS, PBR_PACK_RECORDS } from '../data/atlas-runtime.ts';
import { InteractivePbrStage, type PbrChannelView } from './InteractivePbrStage.tsx';

const OPTICAL_IDS = ['optical-glass', 'satin-titanium', 'obsidian'] as const;
const CHANNEL_OPTIONS: readonly { id: PbrChannelView; label: string }[] = [
  { id: 'composite', label: 'Composite' },
  { id: 'albedo', label: 'Albedo' },
  { id: 'normal', label: 'Normal' },
  { id: 'roughness', label: 'Roughness' },
  { id: 'metalness', label: 'Metalness' },
  { id: 'ao', label: 'AO' },
];

export function OpticalIntelligenceClient() {
  const [selectedMaterialId, setSelectedMaterialId] = React.useState<string>('optical-glass');
  const [lightingRig, setLightingRig] = React.useState<LightingRigId>('observatory');
  const [channelView, setChannelView] = React.useState<PbrChannelView>('composite');
  const [showCheckoutGate, setShowCheckoutGate] = React.useState(false);

  const opticalMaterials = React.useMemo(
    () =>
      OPTICAL_IDS.map((id) => MATERIAL_CATALOG.find((m) => m.id === id)).filter(
        (m): m is NonNullable<typeof m> => Boolean(m)
      ),
    []
  );

  const activeMaterial =
    opticalMaterials.find((m) => m.id === selectedMaterialId) ?? opticalMaterials[0]!;
  const activeAsset = GENERATED_ASSETS.find((a) => a.slug === activeMaterial.id);
  const activePbrPack = PBR_PACK_RECORDS.find((p) => p.materialId === activeMaterial.id);
  const manifestRef = BRAND_EXPERIENCE_MANIFESTS.find(
    (m) => m.manifestId === 'starlight-optical-intelligence'
  );

  const demoTabs: readonly LivingDemoTab[] = [
    {
      id: 'brand-manifest',
      label: 'Experience Manifest',
      badge: 'v0 / Codex / Claude Spec',
      headline: 'Portable Optical Intelligence contract with explicit visual boundaries',
      summary:
        'Single typed JSON manifest separating Starlight optical glass physics from Arcanea lore and enforcing a hard 1-GPU-canvas and 350 KB derivative cap.',
      metrics: [
        { label: 'Brand Pack', value: opticalManifest.brandPack },
        { label: 'Primary Geometry', value: 'Orbital Lens + Prism' },
        { label: 'GPU Probe Cap', value: `${opticalManifest.budgets.maxGpuProbeMs} ms` },
        { label: 'WebP Asset Cap', value: `${opticalManifest.budgets.maxHeroWebpKb} KB` },
      ],
      artifactCode: JSON.stringify(
        {
          manifestId: opticalManifest.manifestId,
          owningRepo: opticalManifest.owningRepo,
          pbrMaterials: opticalManifest.pbrMaterials.map((m) => m.materialId),
          explicitRejects: opticalManifest.referoReferenceLock.explicitRejects,
          damBuckets: opticalManifest.dam,
        },
        null,
        2
      ),
      actionSlot: (
        <Button material="paper" size="sm" asChild>
          <Link href="/studio?universe=starlight&pattern=01-cinematic-product-reveal">
            Open in Brief Studio
          </Link>
        </Button>
      ),
    },
    {
      id: 'pbr-textures',
      label: '5-Map PBR Spec',
      badge: activePbrPack?.resolutionClass ?? 'web-pbr-1024-derived',
      headline: 'Calibrated WebP channels paired with transparent archival status',
      summary:
        'All three primary optical surfaces ship seamless 1024px WebP maps verified under SHA-256. Lossless 4K 16-bit PNG/EXR archival bakes stay cleanly tracked as pending.',
      metrics: [
        { label: 'Specimen', value: activeMaterial.name },
        { label: 'Measured IOR', value: String(activeMaterial.optics.ior) },
        { label: 'Roughness / Metal', value: `${activeMaterial.optics.roughness} / ${activeMaterial.optics.metalness}` },
        { label: 'Archival 4K Bake', value: 'Pending Blender ACEScg' },
      ],
      artifactCode: activeMaterial.install.r3fSnippet,
      actionSlot: (
        <Button material="paper" size="sm" asChild>
          <Link href={`/materials?material=${activeMaterial.id}`}>
            Inspect in full Atlas
          </Link>
        </Button>
      ),
    },
    {
      id: 'checkout-contract',
      label: 'Polar MoR Contract',
      badge: 'ADR-009 Fail-Closed',
      headline: `Optical Intelligence Kit v${opticalReleaseManifest.version} (EUR ${opticalCheckoutContract.priceEur} proposed)`,
      summary:
        'Commercial checkout enforces Polar MoR (https://buy.polar.sh) under ADR-009, bundling 64 deterministic deliverables verified via Standard Webhooks fulfillment tests.',
      metrics: [
        { label: 'Release Archive', value: `${(opticalReleaseManifest.archiveBytes / 1024).toFixed(1)} KB ZIP` },
        { label: 'Bundled Files', value: `${opticalReleaseManifest.memberCount} verified` },
        { label: 'Payment Rail', value: opticalCheckoutContract.paymentRail },
        { label: 'Refund Window', value: `${opticalCheckoutContract.fulfillment.refundWindowDays} days` },
      ],
      artifactCode: JSON.stringify(
        {
          productSlug: opticalCheckoutContract.productSlug,
          state: opticalCheckoutContract.state,
          paymentRail: opticalCheckoutContract.paymentRail,
          releaseArchiveSha256: opticalReleaseManifest.archiveSha256,
          releaseFlags: opticalCheckoutContract.releaseFlags,
        },
        null,
        2
      ),
      actionSlot: (
        <Button material="ink" size="sm" onClick={() => setShowCheckoutGate((v) => !v)}>
          {showCheckoutGate ? 'Hide gate verification' : 'Inspect fail-closed status'}
        </Button>
      ),
    },
  ];

  return (
    <main className="space-y-16 pb-20">
      <CinematicHeroStage
        fullBleed
        eyebrow="Starlight Optical Intelligence"
        headline="Precision optics for systems"
        headlineMuted="that show how they work."
        subcopy="Crown glass, brushed titanium, and volcanic obsidian engineered as a portable design system with deterministic performance gates and verifiable asset provenance."
        posterSrc="/assets/web/hero-starlight-orbital.webp"
        posterAlt="Optical crown glass torus refracting directional light inside a dark observatory"
        primaryCta={
          <Button material="paper" asChild>
            <a href="#optical-instrument">Inspect Live 3D Instrument</a>
          </Button>
        }
        secondaryCta={
          <Button material="ink" asChild>
            <a href="#commercial-kit">Optical Kit (EUR 197)</a>
          </Button>
        }
        focalSlot={
          <div className="hidden justify-end lg:flex">
            <div className="w-full max-w-[440px] border-l border-hairline pl-6 text-body-sm">
              <div className="font-mono text-xs text-signal">Physical Architecture</div>
              <p className="mt-2 text-on-surface/80">
                Built around a calibrated three-material optical triad, 12 shadcn registry modules, and static-first WebP posters paired with an 8 ms GPU budget.
              </p>
              <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-hairline pt-4 font-mono text-xs">
                <div>
                  <dt className="text-on-surface/55">PBR Packs</dt>
                  <dd className="mt-1 text-body-md font-semibold text-accent-bright">3 x 5 maps</dd>
                </div>
                <div>
                  <dt className="text-on-surface/55">GPU Cap</dt>
                  <dd className="mt-1 text-body-md font-semibold text-accent-bright">&lt;= 8 ms</dd>
                </div>
                <div>
                  <dt className="text-on-surface/55">WebP Hero</dt>
                  <dd className="mt-1 text-body-md font-semibold text-accent-bright">&lt;= 350 KB</dd>
                </div>
              </dl>
            </div>
          </div>
        }
      />

      <ScrollChapterReveal
        id="optical-instrument"
        className="mx-auto max-w-[1280px] space-y-6 px-4 md:px-8"
      >
        <div className="flex flex-col gap-4 border-b border-hairline pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs text-signal">Interactive Orbital Lens &amp; PBR Inspection</p>
            <h2 className="mt-1 text-headline-lg font-semibold tracking-headline-lg">
              {activeMaterial.name}
            </h2>
            <p className="mt-1.5 max-w-[60ch] text-body-sm text-on-surface/75">
              {activeMaterial.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <BrandAtmosphereRail
              label="Material"
              value={activeMaterial.id}
              onChange={(id) => {
                setSelectedMaterialId(id);
                setChannelView('composite');
              }}
              options={opticalMaterials.map((m) => ({
                id: m.id,
                label: m.name,
                detail: m.summary,
              }))}
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div className="space-y-4">
            <InteractivePbrStage
              material={activeMaterial}
              lightingRig={lightingRig}
              roughness={activeMaterial.optics.roughness}
              metalness={activeMaterial.optics.metalness}
              ior={activeMaterial.optics.ior}
              keyAngleDeg={38}
              geometryPreset="orbital-lens"
              channelView={channelView}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Solo PBR shader channel">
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

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Studio lighting rig">
                {LIGHTING_RIGS.slice(0, 3).map((rig) => (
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
          </div>

          <div className="divide-y divide-hairline border-y border-hairline">
            <div className="py-4">
              <div className="font-mono text-xs text-signal">Macro Studio Specimen</div>
              <div className="mt-3 overflow-hidden rounded-lg border border-hairline bg-glass-opaque">
                <img
                  src={activeMaterial.asset.webSrc ?? '/assets/web/optical-glass.webp'}
                  alt={`${activeMaterial.name} studio photograph`}
                  width={1152}
                  height={864}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3 text-body-sm">
              <span className="font-mono text-xs text-on-surface/60">Refractive Index (IOR)</span>
              <span className="font-mono font-medium text-accent-bright tabular-nums">{activeMaterial.optics.ior}</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3 text-body-sm">
              <span className="font-mono text-xs text-on-surface/60">Roughness / Metalness</span>
              <span className="font-mono font-medium text-on-surface tabular-nums">
                {activeMaterial.optics.roughness} / {activeMaterial.optics.metalness}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3 text-body-sm">
              <span className="font-mono text-xs text-on-surface/60">Current Texture Tier</span>
              <span className="font-mono text-xs text-signal">1024px WebP PBR (4K EXR pending)</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3 text-body-sm">
              <span className="font-mono text-xs text-on-surface/60">Rig Behavior</span>
              <span className="text-right text-xs text-on-surface/80">{activeMaterial.lightingNotes[lightingRig]}</span>
            </div>
          </div>
        </div>

        {activePbrPack && (
          <div className="space-y-3 border-t border-hairline pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-body-md font-semibold">
                Inspectable 5-Channel PBR Maps ({activeMaterial.name})
              </h3>
              <span className="font-mono text-xs text-on-surface/65">
                {activePbrPack.resolutionClass} · {activePbrPack.archivalStatus}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {activePbrPack.channels.map((ch) => (
                <div
                  key={ch.channel}
                  className="overflow-hidden rounded-lg border border-hairline bg-glass-opaque"
                >
                  <button
                    type="button"
                    onClick={() => setChannelView(ch.channel)}
                    className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                  >
                    <img
                      src={ch.localPath}
                      alt={`${activeMaterial.name} ${ch.channel} map`}
                      width={256}
                      height={256}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-3 py-2 font-mono text-xs">
                      <span className="text-accent-bright">{ch.channel}</span>
                      <span className="text-on-surface/65">{ch.kb} KB</span>
                    </div>
                  </button>
                  <div className="border-t border-hairline px-3 py-1.5">
                    <a
                      href={ch.localPath}
                      download={`${activeMaterial.id}-${ch.channel}.webp`}
                      className="font-mono text-[11px] text-signal hover:underline"
                    >
                      Download WebP
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeAsset && (
          <ProvenanceRibbon
            assetId={activeAsset.assetId}
            r2Bucket="starlight-media-public"
            r2Key={activeAsset.r2KeyWeb}
            sha256={activeAsset.sha256Web}
            rightsStatus={`Tier B Web Master (${activeAsset.dimensions}, ${activeAsset.webKb} KB WebP)`}
          />
        )}
      </ScrollChapterReveal>

      <ScrollChapterReveal className="mx-auto max-w-[1280px] px-4 md:px-8">
        <LivingDemoFrame
          title="Architecture, Manifest & Commercial Contract"
          subtitle={`Canonical surface owner: ${manifestRef?.owningRepo ?? 'frankxai/starlightintelligence.ai'}`}
          tabs={demoTabs}
        />
      </ScrollChapterReveal>

      <ScrollChapterReveal
        id="commercial-kit"
        className="mx-auto max-w-[1280px] px-4 md:px-8"
      >
        <div className="grid gap-10 border-t border-hairline pt-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="font-mono text-xs text-signal">Commercial Product · v{opticalReleaseManifest.version}</div>
              <h2 className="text-headline-lg font-semibold tracking-headline-lg">
                Starlight Optical Intelligence Kit
              </h2>
              <p className="max-w-[58ch] text-body-md text-on-surface/80">
                Complete downloadable archive ({(opticalReleaseManifest.archiveBytes / 1024).toFixed(1)} KB, {opticalReleaseManifest.memberCount} verified files) containing all 12 shadcn registry modules, 3 Optical PBR packs, Next.js 16 boilerplate, commercial license, and customization playbook.
              </p>
            </div>

            <div className="divide-y divide-hairline border-y border-hairline text-body-sm">
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <span className="font-mono text-xs text-on-surface/65">Proposed Price &amp; Rail</span>
                <span className="font-mono text-accent-bright">EUR 197 · Polar MoR (14-day refund window)</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <span className="font-mono text-xs text-on-surface/65">Customer Verification</span>
                <span className="text-on-surface/85">Fresh Next.js 16 install + Atelier Meridian rebrand tested cleanly</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <span className="font-mono text-xs text-on-surface/65">Fulfillment Verification</span>
                <span className="text-on-surface/85">Standard Webhooks HMAC + signed R2 unlock + refund revocation (6/6 pass)</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <span className="font-mono text-xs text-on-surface/65">Release SHA-256</span>
                <span className="font-mono text-xs text-signal">{opticalReleaseManifest.archiveSha256.slice(0, 24)}...</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button material="paper" onClick={() => setShowCheckoutGate((v) => !v)}>
                {showCheckoutGate ? 'Hide Checkout Contract' : 'Join Release Waitlist / Inspect Gate'}
              </Button>
              <Button material="ink" asChild>
                <Link href="/kits">Compare All 8 Studio Blueprints</Link>
              </Button>
            </div>

            {showCheckoutGate && (
              <div className="rounded-lg border border-accent/50 bg-glass-opaque p-4 text-body-sm">
                <div className="font-mono text-xs text-accent-bright">
                  Doctrine 0 Status: {opticalCheckoutContract.state} (Waitlist Preview)
                </div>
                <p className="mt-1.5 text-on-surface/80">
                  Live checkout at https://buy.polar.sh activates strictly after OP27-05 and founder approval flip all five release flags in CHECKOUT-CONTRACT.json. No live billing is active in this preview.
                </p>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-lg border border-hairline bg-glass-opaque">
            <img
              src="/assets/web/object-orbital-prism.webp"
              alt="Orbital crown glass sculpture resting on matte volcanic obsidian"
              width={1152}
              height={864}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="border-t border-hairline px-5 py-4 text-body-sm text-on-surface/75">
              Tier B Web Object Render (`1152x864` · `43 KB` WebP). Interactive Draco `.glb` sculpture export follows the Blender archival workflow.
            </div>
          </div>
        </div>
      </ScrollChapterReveal>
    </main>
  );
}
