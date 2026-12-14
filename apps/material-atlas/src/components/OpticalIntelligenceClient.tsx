'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  BRAND_EXPERIENCE_MANIFESTS,
  LIGHTING_RIGS,
  MATERIAL_CATALOG,
} from '@starlight/materials/catalog';
import {
  BrandAtmosphereRail,
  CinematicHeroStage,
  LivingDemoFrame,
  MaterialSpecimenViewer,
  ProvenanceRibbon,
  ScrollChapterReveal,
  type LivingDemoTab,
  type SpecimenLightingRig,
} from '@starlight/materials/cinematic';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@starlight/materials/primitives';
import opticalManifest from '../../../../packages/materials/manifests/starlight-optical-intelligence.manifest.json';
import opticalCheckoutContract from '../../../../kits/optical-intelligence-kit/CHECKOUT-CONTRACT.json';
import { GENERATED_ASSETS } from '../data/atlas-runtime.ts';

const OPTICAL_IDS = ['optical-glass', 'satin-titanium', 'obsidian'] as const;

export function OpticalIntelligenceClient() {
  const [selectedMaterialId, setSelectedMaterialId] = React.useState<string>('optical-glass');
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
  const heroAsset = GENERATED_ASSETS.find((a) => a.slug === 'hero-starlight-orbital');
  const manifestRef = BRAND_EXPERIENCE_MANIFESTS.find(
    (m) => m.manifestId === 'starlight-optical-intelligence'
  );

  const specimenRigs: readonly SpecimenLightingRig[] = LIGHTING_RIGS.map((r) => ({
    id: r.id,
    label: r.label,
    keyAngle: r.keyAngle,
    colorTemperature: r.colorTemperature,
    note: activeMaterial.lightingNotes[r.id],
  }));

  const demoTabs: readonly LivingDemoTab[] = [
    {
      id: 'brand-manifest',
      label: 'Experience Manifest',
      badge: 'starlight-optical-intelligence.manifest.json',
      headline: 'Portable Optical Intelligence spec for v0, Codex & Claude Code',
      summary:
        'Single source brand manifest locking Ornn, Expand.ai, and Anduril layout principles to Starlight sis tokens without Arcanea canon mixing.',
      metrics: [
        { label: 'Brand Pack', value: opticalManifest.brandPack },
        { label: 'Refero Lead', value: 'Ornn (6c30efaa)' },
        { label: 'Max GPU Budget', value: `${opticalManifest.budgets.maxGpuProbeMs} ms` },
        { label: 'Hero WebP Cap', value: `${opticalManifest.budgets.maxHeroWebpKb} KB` },
      ],
      artifactCode: JSON.stringify(
        {
          manifestId: opticalManifest.manifestId,
          owningRepo: opticalManifest.owningRepo,
          referoLeadingDirection: opticalManifest.referoReferenceLock.leadingDirection.name,
          explicitRejects: opticalManifest.referoReferenceLock.explicitRejects,
          damBuckets: opticalManifest.dam,
        },
        null,
        2
      ),
      actionSlot: (
        <Button material="paper" size="sm" asChild>
          <Link href="/studio?universe=starlight&pattern=01-cinematic-product-reveal">
            Compile in Brief Studio
          </Link>
        </Button>
      ),
    },
    {
      id: 'pbr-textures',
      label: '5-Map PBR Pipeline',
      badge: 'starlight-media-public',
      headline: 'Calibrated 1024px WebP maps (albedo, normal, roughness, metalness, ao)',
      summary:
        'Each flagship optical surface ships seamless 1024x1024 WebP texture maps derived from studio masters and verified under the 350 KB derivative ceiling.',
      metrics: [
        { label: 'Selected Material', value: activeMaterial.name },
        { label: 'Measured IOR', value: String(activeMaterial.optics.ior) },
        { label: 'Roughness / Metalness', value: `${activeMaterial.optics.roughness} / ${activeMaterial.optics.metalness}` },
        { label: 'PBR Pack Path', value: activeMaterial.asset.pbrPackPath ?? 'Scalar preset' },
      ],
      artifactCode: activeMaterial.install.r3fSnippet,
      actionSlot: (
        <Button material="paper" size="sm" asChild>
          <Link href={`/materials?material=${activeMaterial.id}`}>
            Inspect in Live 3D PBR Lab
          </Link>
        </Button>
      ),
    },
    {
      id: 'checkout-contract',
      label: 'Polar MoR Contract',
      badge: 'ADR-009 Fail-Closed',
      headline: 'Optical Intelligence Kit commercial gating (EUR 197 proposed)',
      summary:
        'Commercial kit purchases stay routed exclusively through Polar MoR (https://buy.polar.sh) and remain locked in waitlist preview until all five release flags pass.',
      metrics: [
        { label: 'Payment Rail', value: opticalCheckoutContract.paymentRail },
        { label: 'Contract State', value: opticalCheckoutContract.state },
        { label: 'Refund Window', value: `${opticalCheckoutContract.fulfillment.refundWindowDays} days` },
        { label: 'Fulfillment Bucket', value: opticalCheckoutContract.fulfillment.r2Bucket },
      ],
      artifactCode: JSON.stringify(opticalCheckoutContract, null, 2),
      actionSlot: (
        <Button material="ink" size="sm" onClick={() => setShowCheckoutGate((v) => !v)}>
          {showCheckoutGate ? 'Hide gate verification' : 'Test fail-closed checkout gate'}
        </Button>
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-[1280px] space-y-14 px-4 py-10 md:px-8 md:py-12">
      <CinematicHeroStage
        eyebrow="Flagship 01 · Starlight Optical Intelligence"
        telemetryBadge={heroAsset ? `${heroAsset.webKb} KB WebP · ${heroAsset.dimensions}` : '43.8 KB WebP'}
        headline="Precision optics for systems that show"
        headlineAccent="how they work."
        subcopy="Refracted crown glass, CNC satin titanium, and honed obsidian built on @starlight/materials, Refero instrument discipline, and Cloudflare R2 asset verification."
        posterSrc="/assets/web/hero-starlight-orbital.webp"
        posterAlt="Starlight Orbital Glass sculpture refracting a directional slit light beam"
        primaryCta={
          <Button material="paper" asChild>
            <Link href="/materials?material=optical-glass">Launch Live 3D PBR Lab</Link>
          </Button>
        }
        secondaryCta={
          <Button material="ink" asChild>
            <Link href="/kits">Inspect Optical Kit (EUR 197 draft)</Link>
          </Button>
        }
        metaFooter={
          <div className="space-y-3">
            <div className="font-mono text-xs text-signal">Refero Reference Lock</div>
            <p className="text-body-sm font-medium text-on-surface">
              Ornn (smoked glass + hairline restraint) · Expand.ai (orbital instrumentation) · Anduril (industrial cinema)
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs text-on-surface/75">
              <div>
                <div className="text-accent-bright">3</div>
                <div>Optical PBR packs</div>
              </div>
              <div>
                <div className="text-accent-bright">12</div>
                <div>Registry items</div>
              </div>
              <div>
                <div className="text-accent-bright">0 ms</div>
                <div>Static poster wait</div>
              </div>
            </div>
          </div>
        }
      />

      <ScrollChapterReveal className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-signal">Material specimen switcher</p>
            <h2 className="mt-1 text-headline-lg font-semibold tracking-headline-lg">
              Inspect optical glass, satin titanium, and obsidian under four lighting rigs.
            </h2>
          </div>

          <BrandAtmosphereRail
            label="Specimen"
            value={activeMaterial.id}
            onChange={setSelectedMaterialId}
            options={opticalMaterials.map((m) => ({
              id: m.id,
              label: m.name,
              detail: m.summary,
            }))}
          />
        </div>

        <MaterialSpecimenViewer
          materialName={activeMaterial.name}
          summary={activeMaterial.summary}
          posterSrc={activeMaterial.asset.webSrc ?? '/assets/web/optical-glass.webp'}
          posterAlt={`${activeMaterial.name} macro studio surface`}
          optics={{
            ior: activeMaterial.optics.ior,
            roughness: activeMaterial.optics.roughness,
            metalness: activeMaterial.optics.metalness,
            transmission: activeMaterial.optics.transmission,
          }}
          rigs={specimenRigs}
          actions={
            <Button material="paper" size="sm" asChild>
              <Link href={`/studio?universe=starlight&material=${activeMaterial.id}`}>
                Brief v0 with {activeMaterial.name}
              </Link>
            </Button>
          }
        />

        {activeAsset && (
          <ProvenanceRibbon
            assetId={activeAsset.assetId}
            r2Bucket="starlight-media-public"
            r2Key={activeAsset.r2KeyWeb}
            sha256={activeAsset.sha256Web}
            rightsStatus={`owned-generated (${activeAsset.webKb} KB WebP)`}
          />
        )}
      </ScrollChapterReveal>

      <ScrollChapterReveal>
        <LivingDemoFrame
          title="Optical Intelligence engineering contract"
          subtitle={`Canonical owner: ${manifestRef?.owningRepo ?? 'frankxai/starlightintelligence.ai'} · Polar MoR commercial staging`}
          tabs={demoTabs}
        />
      </ScrollChapterReveal>

      <ScrollChapterReveal className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card material="ink" className="gap-4">
          <CardHeader>
            <CardTitle className="text-headline-md">Optical Intelligence Kit deliverables (EUR 197 proposed)</CardTitle>
            <CardDescription>
              Packaged under kits/optical-intelligence-kit/ with COMMERCIAL license, INSTALL guide, and 14-day Polar MoR refund terms.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-body-sm text-on-surface/80">
              <li>12 portable React 19 + Tailwind 4 shadcn registry primitives and cinematic components</li>
              <li>3 synthesized 1024px WebP PBR packs (15 seamless texture maps all under 350 KB)</li>
              <li>Brand manifest JSON grounded in Ornn, Expand.ai, and Anduril Refero research</li>
              <li>Full DAM SHA-256 verification script aligned to starlight-media-public and starlight-media-archive</li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button material="paper" size="sm" onClick={() => setShowCheckoutGate((v) => !v)}>
                {showCheckoutGate ? 'Hide Doctrine 0 checkout boundary' : 'Inspect Doctrine 0 checkout gate'}
              </Button>
              <Button material="ink" size="sm" asChild>
                <Link href="/flagships/arcanea-worldforge">Compare Arcanea Worldforge</Link>
              </Button>
            </div>
            {showCheckoutGate && (
              <div className="rounded-lg border border-accent/50 bg-glass-opaque p-4 text-body-sm">
                <div className="font-mono text-xs text-accent-bright">
                  Current Checkout Mode: waitlist-preview (fail-closed verified)
                </div>
                <p className="mt-1.5 text-on-surface/80">
                  Live purchase on https://buy.polar.sh activates strictly after all 5 flags in CHECKOUT-CONTRACT.json become true and OP27-05 binds the live Polar checkout path.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card material="ink" className="overflow-hidden">
          <img
            src="/assets/web/object-orbital-prism.webp"
            alt="Orbital optical glass sculpture resting on dark volcanic stone"
            width={1152}
            height={864}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover"
          />
          <CardContent className="space-y-2 pt-4">
            <div className="font-mono text-xs text-signal">3D Sculpture Companion Asset</div>
            <p className="text-body-sm text-on-surface/80">
              Zero purple clouds or generic AI glow. Optical glass acts as structural instrumentation for verified systems.
            </p>
          </CardContent>
        </Card>
      </ScrollChapterReveal>
    </main>
  );
}
