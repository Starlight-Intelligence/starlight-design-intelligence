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
  type SpecimenPbrPlate,
} from '@starlight/materials/cinematic';
import { Button } from '@starlight/materials/primitives';
import worldforgeManifest from '../../../../packages/materials/manifests/arcanea-worldforge.manifest.json';
import { UniverseGlyph } from './StarlightOrnaments.tsx';
import { GENERATED_ASSETS, PBR_PACK_RECORDS } from '../data/atlas-runtime.ts';

const ARCANEA_MATERIAL_IDS = ['dragonsteel', 'mana-crystal', 'runic-gold'] as const;

const LOCKED_TEN_GATES = [
  { gate: '01 · Foundation', guardian: 'Lyssandria', domain: 'Earth & Survival', godbeast: 'Kaelith', hz: '174 Hz', materialId: 'celestial-stone' },
  { gate: '02 · Flow', guardian: 'Leyla', domain: 'Creativity & Emotion', godbeast: 'Veloura', hz: '285 Hz', materialId: 'mana-crystal' },
  { gate: '03 · Fire', guardian: 'Draconia', domain: 'Power & Will', godbeast: 'Draconis', hz: '396 Hz', materialId: 'dragonsteel' },
  { gate: '04 · Heart', guardian: 'Maylinn', domain: 'Love & Healing', godbeast: 'Laeylinn', hz: '417 Hz', materialId: 'dragonheart' },
  { gate: '05 · Voice', guardian: 'Alera', domain: 'Truth & Expression', godbeast: 'Otome', hz: '528 Hz', materialId: 'runic-gold' },
  { gate: '06 · Sight', guardian: 'Lyria', domain: 'Intuition & Vision', godbeast: 'Yumiko', hz: '639 Hz', materialId: 'mana-crystal' },
  { gate: '07 · Crown', guardian: 'Aiyami', domain: 'Enlightenment', godbeast: 'Sol', hz: '741 Hz', materialId: 'runic-gold' },
  { gate: '08 · Starweave', guardian: 'Elara', domain: 'Perspective', godbeast: 'Thessara', hz: '852 Hz', materialId: 'dragonsteel' },
  { gate: '09 · Unity', guardian: 'Ino', domain: 'Partnership', godbeast: 'Kyuro', hz: '963 Hz', materialId: 'dragonscale' },
  { gate: '10 · Source', guardian: 'Shinkami', domain: 'Meta-Consciousness', godbeast: 'Amaterasu', hz: '1111 Hz', materialId: 'runic-gold' },
] as const;

const COLLECTOR_PLATES: readonly EditionPlate[] = [
  {
    id: 'dragonsteel-medallion',
    label: 'Dragonsteel Relic',
    imageSrc: '/assets/web/object-dragonsteel-sigil.webp',
    imageAlt: 'Hand-forged octagonal Damascus dragonsteel relic inlaid with antique gold',
    caption: 'Forged folded Damascus carbon steel with recessed 22k gold geometry and mineral stone facet (Tier B WebP render).',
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
  const [selectedGateIndex, setSelectedGateIndex] = React.useState<number>(2);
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
  const activePbrPack = PBR_PACK_RECORDS.find((p) => p.materialId === activeMaterial.id);
  const activeGate = LOCKED_TEN_GATES[selectedGateIndex] ?? LOCKED_TEN_GATES[0];

  const specimenRigs: readonly SpecimenLightingRig[] = LIGHTING_RIGS.map((r) => ({
    id: r.id,
    label: r.label,
    keyAngle: r.keyAngle,
    colorTemperature: r.colorTemperature,
    note: activeMaterial.lightingNotes[r.id],
  }));

  const pbrPlates: readonly SpecimenPbrPlate[] = activePbrPack
    ? activePbrPack.channels.map((c) => ({
        channel: c.channel,
        src: c.localPath,
        meta: `${c.dimensions} · ${c.kb} KB`,
      }))
    : [];

  return (
    <main data-universe="arcanea" className="space-y-16 pb-20">
      <WorldPortalHeader
        realmLabel="Arcanea Worldforge Portal"
        title="Forge worlds of Damascus steel, basalt, and"
        titleAccent="crystalline mana."
        titleFontClass="font-[family-name:var(--font-arcanea)]"
        canonNote="Grounded in the Primordial Duality of Lumina (Form) and Nero (Fertile Void), the Five Elements, Ten Gates, and Seven Academy Houses. Luminor is the highest magic rank, never an entity type."
        backdropSrc="/assets/web/hero-arcanea-portal.webp"
        backdropAlt="Monumental twilight citadel spanning an azure crystalline mana chasm"
        crestSlot={<UniverseGlyph universe="arcanea" className="size-4 text-accent-bright" />}
        chapters={[
          { id: 'world-materials', label: 'Mythic Forge' },
          { id: 'canon-gates', label: 'Ten Gates Index' },
          { id: 'collector-edition', label: 'Collector Editions' },
        ]}
        actions={
          <>
            <Button material="paper" asChild>
              <Link href="/materials?material=dragonsteel">Open Live 3D Forge</Link>
            </Button>
            <Button material="ink" asChild>
              <Link href="/studio?universe=arcanea&pattern=03-world-portal">
                Compile Worldforge Brief
              </Link>
            </Button>
          </>
        }
      />

      <ScrollChapterReveal
        id="world-materials"
        className="mx-auto max-w-[1280px] space-y-6 px-4 md:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
          <div>
            <p className="font-mono text-xs text-signal">Mythic Realism Material Forge</p>
            <h2 className="mt-1 font-[family-name:var(--font-arcanea)] text-headline-lg font-semibold tracking-tight">
              Three seamless physical alloys &amp; mineral packs for worlds and collector editions.
            </h2>
          </div>

          <BrandAtmosphereRail
            label="Specimen"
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
          resolutionBadge="Tier B Web Macro (1152x864 WebP) + 1024px Derived PBR Pack"
          optics={{
            ior: activeMaterial.optics.ior,
            roughness: activeMaterial.optics.roughness,
            metalness: activeMaterial.optics.metalness,
            transmission: activeMaterial.optics.transmission,
          }}
          rigs={specimenRigs}
          pbrPlates={pbrPlates}
          initialRig="arcane"
          className="rounded-sm"
          actions={
            <Button material="paper" size="sm" asChild>
              <Link href={`/materials?material=${activeMaterial.id}`}>
                Inspect 5 PBR Maps in Live 3D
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
            rightsStatus={`Tier B Web Master (${activeAsset.dimensions}, ${activeAsset.webKb} KB WebP)`}
            className="rounded-sm"
          />
        )}
      </ScrollChapterReveal>

      <ScrollChapterReveal
        id="canon-gates"
        className="mx-auto max-w-[1280px] space-y-6 px-4 md:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <p className="font-mono text-xs text-accent-bright">Locked Cosmology Index</p>
            <h2 className="mt-1 font-[family-name:var(--font-arcanea)] text-headline-lg font-semibold">
              Ten Gates, Guardians &amp; Material Correspondences
            </h2>
          </div>
          <span className="font-mono text-xs text-on-surface/70">
            Houses: {worldforgeManifest.canonLock.sevenHouses.join(' · ')}
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div role="tablist" aria-label="Ten Gates index" className="divide-y divide-hairline border-y border-hairline">
            {LOCKED_TEN_GATES.map((item, idx) => {
              const selected = idx === selectedGateIndex;
              return (
                <button
                  key={item.gate}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedGateIndex(idx)}
                  className={
                    selected
                      ? 'flex min-h-12 w-full items-center justify-between gap-4 bg-glass-opaque px-4 text-left text-on-surface'
                      : 'flex min-h-12 w-full items-center justify-between gap-4 px-4 text-left text-on-surface/75 hover:bg-glass-opaque/45 hover:text-on-surface'
                  }
                >
                  <span className="font-mono text-xs text-accent-bright">{item.gate}</span>
                  <span className="font-medium">{item.guardian}</span>
                  <span className="font-mono text-xs text-signal">{item.hz}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-sm border border-hairline bg-glass-opaque p-6 md:p-8">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs text-signal">
                <span>{activeGate.gate}</span>
                <span>{activeGate.hz} Solfeggio</span>
              </div>
              <h3 className="font-[family-name:var(--font-arcanea)] text-display font-semibold tracking-tight text-accent-bright">
                {activeGate.guardian}
              </h3>
              <p className="text-body-md text-on-surface/85">
                Domain: {activeGate.domain}. Bonded Godbeast: {activeGate.godbeast}.
              </p>
            </div>

            <div className="space-y-3 border-t border-hairline pt-4 text-body-sm">
              <div className="flex justify-between font-mono text-xs">
                <span className="text-on-surface/60">Recommended Material</span>
                <span className="text-on-surface">{activeGate.materialId}</span>
              </div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-on-surface/60">Canon Constraint</span>
                <span className="text-on-surface">Luminor = Rank, never entity type</span>
              </div>
              <div className="pt-2">
                <Button material="paper" size="sm" asChild>
                  <Link href={`/materials?material=${activeGate.materialId}`}>
                    Inspect {activeGate.materialId} Specimen
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </ScrollChapterReveal>

      <ScrollChapterReveal
        id="collector-edition"
        className="mx-auto max-w-[1280px] px-4 md:px-8"
      >
        <CollectorEditionShowcase
          title="Arcanea & Dragonhearts Collector Worldforge Bundle"
          subtitle="Pairs the Fantasy Material Collection (Dragonsteel, Mana Crystal, Runic Gold) with Arcanea world portal headers and heirloom hardcover collector binding specifications."
          priceBadge="EUR 79 (draft proposed · Polar MoR)"
          plates={COLLECTOR_PLATES}
          specs={[
            { label: 'Canonical World Repo', value: worldforgeManifest.owningRepo },
            { label: 'PBR Texture Sets', value: 'dragonsteel, mana-crystal, runic-gold (15 derived maps)' },
            { label: 'Payment Rail (ADR-009)', value: 'Polar MoR (preview waitlist until approved)' },
            { label: 'Archival 4K Status', value: '1024px WebP verified; 4K 16-bit EXR bake pending' },
          ]}
          checkoutBoundaryNotice="All Arcanea & Worldforge collector editions remain staged in waitlist preview until merchant approval, pricing, rights, terms, and fulfillment are signed off."
          className="rounded-sm"
          actionSlot={
            <div className="flex flex-wrap gap-2">
              <Button material="paper" size="sm" onClick={() => setEditionNoticeOpen((v) => !v)}>
                {editionNoticeOpen ? 'Hide Edition Details' : 'Inspect Collector Gate Details'}
              </Button>
              <Button material="ink" size="sm" asChild>
                <Link href="/kits">View Fantasy &amp; Author Kits</Link>
              </Button>
            </div>
          }
        />

        {editionNoticeOpen && (
          <div className="mt-4 rounded-sm border border-hairline bg-glass-opaque p-4 font-mono text-xs text-on-surface/80">
            Staged editions tracked in arcanea-ai-app shop catalog: Worldbuilder Production Edition (EUR 99 proposed), Worldbuilder Studio License (EUR 299 proposed), Living Cosmos First Edition (EUR 29 proposed).
          </div>
        )}
      </ScrollChapterReveal>
    </main>
  );
}
