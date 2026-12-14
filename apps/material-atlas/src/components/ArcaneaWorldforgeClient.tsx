'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  LIGHTING_RIGS,
  MATERIAL_CATALOG,
} from '@starlight/materials/catalog';
import {
  BrandAtmosphereRail,
  CollectorEditionShowcase,
  MaterialSpecimenViewer,
  ProvenanceRibbon,
  ScrollChapterReveal,
  WorldPortalHeader,
  type EditionPlate,
  type SpecimenLightingRig,
} from '@starlight/materials/cinematic';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@starlight/materials/primitives';
import worldforgeManifest from '../../../../packages/materials/manifests/arcanea-worldforge.manifest.json';
import { UniverseGlyph } from './StarlightOrnaments.tsx';
import { GENERATED_ASSETS } from '../data/atlas-runtime.ts';

const ARCANEA_MATERIAL_IDS = ['dragonsteel', 'mana-crystal', 'runic-gold'] as const;

const LOCKED_TEN_GATES = [
  { gate: '01 · Foundation', guardian: 'Lyssandria', domain: 'Earth & Survival', hz: '174 Hz' },
  { gate: '02 · Flow', guardian: 'Leyla', domain: 'Creativity & Emotion', hz: '285 Hz' },
  { gate: '03 · Fire', guardian: 'Draconia', domain: 'Power & Will', hz: '396 Hz' },
  { gate: '04 · Heart', guardian: 'Maylinn', domain: 'Love & Healing', hz: '417 Hz' },
  { gate: '05 · Voice', guardian: 'Alera', domain: 'Truth & Expression', hz: '528 Hz' },
  { gate: '06 · Sight', guardian: 'Lyria', domain: 'Intuition & Vision', hz: '639 Hz' },
  { gate: '07 · Crown', guardian: 'Aiyami', domain: 'Enlightenment', hz: '741 Hz' },
  { gate: '08 · Starweave', guardian: 'Elara', domain: 'Perspective', hz: '852 Hz' },
  { gate: '09 · Unity', guardian: 'Ino', domain: 'Partnership', hz: '963 Hz' },
  { gate: '10 · Source', guardian: 'Shinkami', domain: 'Meta-Consciousness', hz: '1111 Hz' },
] as const;

const COLLECTOR_PLATES: readonly EditionPlate[] = [
  {
    id: 'dragonsteel-medallion',
    label: 'Dragonsteel Relic',
    imageSrc: '/assets/web/object-dragonsteel-sigil.webp',
    imageAlt: 'Hand-forged octagonal Damascus dragonsteel relic inlaid with gold tracery',
    caption: 'Forged folded Damascus carbon steel with recessed 22k gold geometry and mineral stone facet.',
  },
  {
    id: 'collector-slipcase',
    label: 'Collector Binding',
    imageSrc: '/assets/web/hero-dragonhearts-edition.webp',
    imageAlt: 'Dragonhearts heirloom collector hardcover book with gold foil and embossed spine',
    caption: 'Smyth-sewn archival binding in blind-debossed calfskin leather with gilded page block.',
  },
  {
    id: 'dragonheart-core',
    label: 'Dragonheart Mineral',
    imageSrc: '/assets/web/dragonheart.webp',
    imageAlt: 'Cut amber-gold mineral core set inside dark forged bronze and basalt frame',
    caption: 'Warm amber translucent mineral specimen calibrated for sanctuary threshold lighting.',
  },
];

export function ArcaneaWorldforgeClient() {
  const [selectedMaterialId, setSelectedMaterialId] = React.useState<string>('dragonsteel');
  const [editionNoticeOpen, setEditionNoticeOpen] = React.useState(false);

  const fantasyMaterials = React.useMemo(
    () =>
      ARCANEA_MATERIAL_IDS.map((id) => MATERIAL_CATALOG.find((m) => m.id === id)).filter(
        (m): m is NonNullable<typeof m> => Boolean(m)
      ),
    []
  );

  const activeMaterial =
    fantasyMaterials.find((m) => m.id === selectedMaterialId) ?? fantasyMaterials[0]!;
  const activeAsset = GENERATED_ASSETS.find((a) => a.slug === activeMaterial.id);

  const specimenRigs: readonly SpecimenLightingRig[] = LIGHTING_RIGS.map((r) => ({
    id: r.id,
    label: r.label,
    keyAngle: r.keyAngle,
    colorTemperature: r.colorTemperature,
    note: activeMaterial.lightingNotes[r.id],
  }));

  return (
    <main className="mx-auto max-w-[1280px] space-y-14 px-4 py-10 md:px-8 md:py-12">
      <WorldPortalHeader
        realmLabel="Flagship 02 · Arcanea Worldforge Portal (CANON_LOCKED)"
        title="Forge worlds of Damascus steel, basalt stone, and"
        titleAccent="crystalline mana."
        canonNote="Grounded directly in CANON_LOCKED.md: Primordial Duality of Lumina (Light/Form) and Nero (Fertile Void, never evil), Five Elements, Ten Gates, and Seven Academy Houses. Luminor is the highest magic rank, never an entity type."
        backdropSrc="/assets/web/hero-arcanea-portal.webp"
        backdropAlt="Monumental twilight citadel spanning an azure crystalline mana chasm"
        crestSlot={<UniverseGlyph universe="arcanea" className="size-4 text-accent-bright" />}
        chapters={[
          { id: 'world-materials', label: 'Mythic PBR forge' },
          { id: 'canon-gates', label: 'Ten Gates canon' },
          { id: 'collector-edition', label: 'Collector editions' },
        ]}
        actions={
          <>
            <Button material="paper" asChild>
              <Link href="/materials?material=dragonsteel">Open Live 3D PBR Forge</Link>
            </Button>
            <Button material="ink" asChild>
              <Link href="/studio?universe=arcanea&pattern=03-world-portal">
                Assemble Worldforge v0 Brief
              </Link>
            </Button>
          </>
        }
      />

      <ScrollChapterReveal id="world-materials" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-signal">Shader · Channel Studio · Taxi Studio Refero Lock</p>
            <h2 className="mt-1 text-headline-lg font-semibold tracking-headline-lg">
              Three seamless Mythic Realism PBR packs ready for R3F, Blender & web portals.
            </h2>
          </div>

          <BrandAtmosphereRail
            label="Alloy / Mineral"
            value={activeMaterial.id}
            onChange={setSelectedMaterialId}
            options={fantasyMaterials.map((m) => ({
              id: m.id,
              label: m.name,
              detail: m.summary,
            }))}
          />
        </div>

        <MaterialSpecimenViewer
          materialName={activeMaterial.name}
          summary={activeMaterial.summary}
          posterSrc={activeMaterial.asset.webSrc ?? '/assets/web/dragonsteel.webp'}
          posterAlt={`${activeMaterial.name} mythic macro specimen`}
          optics={{
            ior: activeMaterial.optics.ior,
            roughness: activeMaterial.optics.roughness,
            metalness: activeMaterial.optics.metalness,
            transmission: activeMaterial.optics.transmission,
          }}
          rigs={specimenRigs}
          initialRig="arcane"
          actions={
            <Button material="paper" size="sm" asChild>
              <Link href={`/materials?material=${activeMaterial.id}`}>
                Inspect 5 PBR Maps in WebGL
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

      <ScrollChapterReveal id="canon-gates" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <p className="font-mono text-xs text-accent-bright">arcanea-ai-app/.arcanea/lore/CANON_LOCKED.md</p>
            <h2 className="mt-1 text-headline-md font-semibold">
              Locked Cosmology: Ten Gates, Guardians & Academy Houses
            </h2>
          </div>
          <span className="font-mono text-xs text-on-surface/70">
            Houses: {worldforgeManifest.canonLock.sevenHouses.join(' · ')}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {LOCKED_TEN_GATES.map((item) => (
            <Card key={item.gate} material="ink" className="gap-2 py-4">
              <CardHeader className="px-4 pb-1">
                <div className="font-mono text-[11px] text-accent-bright">{item.gate}</div>
                <CardTitle className="text-body-md font-semibold">{item.guardian}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 px-4 text-xs text-on-surface/75">
                <div>{item.domain}</div>
                <div className="font-mono text-signal">{item.hz}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollChapterReveal>

      <ScrollChapterReveal id="collector-edition">
        <CollectorEditionShowcase
          title="Arcanea & Dragonhearts Collector Worldforge Bundle"
          subtitle="Pairs the Fantasy Material Collection (Dragonsteel, Mana Crystal, Runic Gold) with @arcanea/world-engine portal headers and museum collector binding specs."
          priceBadge="EUR 79 (draft proposed · Polar MoR)"
          plates={COLLECTOR_PLATES}
          specs={[
            { label: 'Canonical Repository', value: worldforgeManifest.owningRepo },
            { label: 'PBR Texture Sets', value: 'dragonsteel, mana-crystal, runic-gold (15 maps)' },
            { label: 'Payment Rail (ADR-009)', value: 'Polar MoR (staged waitlist preview in arcanea-ai-app)' },
            { label: 'Canon Compliance', value: 'CANON_LOCKED validated (Luminor = rank)' },
          ]}
          checkoutBoundaryNotice="All Arcanea & Fantasy Worldforge editions currently hold state='preview' in arcanea-ai-app/apps/web/lib/shop/catalog.ts until Frank approves merchant terms, pricing, and Polar checkout paths."
          actionSlot={
            <div className="flex flex-wrap gap-2">
              <Button material="paper" size="sm" onClick={() => setEditionNoticeOpen((v) => !v)}>
                {editionNoticeOpen ? 'Hide release flags' : 'Inspect Arcanea shop release flags'}
              </Button>
              <Button material="ink" size="sm" asChild>
                <Link href="/kits">View Fantasy & Author Kits</Link>
              </Button>
            </div>
          }
        />

        {editionNoticeOpen && (
          <div className="mt-4 rounded-lg border border-hairline bg-glass-opaque p-4 font-mono text-xs text-on-surface/80">
            {`arcanea-ai-app/apps/web/lib/shop/catalog.ts -> worldbuilder-production-edition (EUR 99 proposed), worldbuilder-studio-license (EUR 299 proposed), living-cosmos-first-edition (EUR 29 proposed). All fail closed to waitlist capture while approvedCheckoutPath is null.`}
          </div>
        )}
      </ScrollChapterReveal>
    </main>
  );
}
