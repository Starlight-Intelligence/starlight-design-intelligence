'use client';

import * as React from 'react';
import { cn } from 'cn';
import { materialClasses } from '../primitives/material.ts';

export type SpecimenRigId = 'observatory' | 'daylight' | 'arcane' | 'collector';

export interface SpecimenLightingRig {
  id: SpecimenRigId;
  label: string;
  keyAngle: string;
  colorTemperature: string;
  note: string;
}

export interface SpecimenPbrPlate {
  channel: 'albedo' | 'normal' | 'roughness' | 'metalness' | 'ao';
  src: string;
  meta: string;
}

export interface MaterialSpecimenViewerProps {
  materialName: string;
  summary: string;
  posterSrc: string;
  posterAlt: string;
  resolutionBadge?: string;
  optics: {
    ior: number;
    roughness: number;
    metalness: number;
    transmission: number;
  };
  rigs: readonly SpecimenLightingRig[];
  pbrPlates?: readonly SpecimenPbrPlate[];
  initialRig?: SpecimenRigId;
  actions?: React.ReactNode;
  className?: string;
}

export function MaterialSpecimenViewer({
  materialName,
  summary,
  posterSrc,
  posterAlt,
  resolutionBadge = 'Tier B Web Macro (1152x864 WebP)',
  optics,
  rigs,
  pbrPlates = [],
  initialRig = 'observatory',
  actions,
  className,
}: MaterialSpecimenViewerProps) {
  const [activeRigId, setActiveRigId] = React.useState<SpecimenRigId>(initialRig);
  const [reducedFallback, setReducedFallback] = React.useState(false);

  const activeRig = rigs.find((r) => r.id === activeRigId) ?? rigs[0];

  return (
    <article
      className={cn(
        'overflow-hidden rounded-xl border border-hairline bg-primary text-on-surface',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-3.5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lighting rig selector">
          {rigs.map((rig) => {
            const pressed = rig.id === activeRig?.id;
            return (
              <button
                key={rig.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => setActiveRigId(rig.id)}
                className={cn(
                  'min-h-11 rounded-full px-3.5 py-1.5 text-xs font-medium md:min-h-9',
                  pressed ? materialClasses('paper', true) : materialClasses('ink', true)
                )}
              >
                {rig.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-pressed={reducedFallback}
          onClick={() => setReducedFallback((v) => !v)}
          className={cn(
            'min-h-11 rounded-full px-3 py-1 font-mono text-xs md:min-h-9',
            reducedFallback ? materialClasses('paper', true) : materialClasses('ink', true)
          )}
        >
          {reducedFallback ? 'Reduced transparency preview' : 'Optical surface'}
        </button>
      </div>

      <div className="relative aspect-[16/9] w-full overflow-hidden bg-glass-opaque">
        <img
          src={posterSrc}
          alt={posterAlt}
          width={1152}
          height={864}
          className={cn(
            'size-full object-cover object-center transition-opacity duration-300',
            reducedFallback ? 'opacity-90' : 'opacity-100'
          )}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_58%,color-mix(in_oklab,var(--sl-color-primary)_82%,transparent)_100%)]"
        />
        <div className="pointer-events-none absolute bottom-4 left-4 flex flex-wrap gap-2">
          <span className="rounded-full border border-hairline bg-primary/90 px-3 py-1 font-mono text-xs text-accent-bright">
            IOR {optics.ior}
          </span>
          <span className="rounded-full border border-hairline bg-primary/90 px-3 py-1 font-mono text-xs text-signal">
            Roughness {optics.roughness}
          </span>
          <span className="rounded-full border border-hairline bg-primary/90 px-3 py-1 font-mono text-xs text-on-surface/85">
            Metalness {optics.metalness}
          </span>
          {optics.transmission > 0 && (
            <span className="rounded-full border border-hairline bg-primary/90 px-3 py-1 font-mono text-xs text-on-surface/85">
              Transmission {optics.transmission}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="font-mono text-xs text-signal">{resolutionBadge}</div>
            <h3 className="text-headline-md font-semibold tracking-headline-md">{materialName}</h3>
            <p className="max-w-[64ch] text-body-sm text-on-surface/75">{summary}</p>
          </div>
          {actions}
        </div>

        {activeRig && (
          <div className="border-t border-hairline pt-4 text-body-sm">
            <div className="flex flex-wrap justify-between gap-2 font-mono text-xs text-accent-bright">
              <span>{activeRig.label}</span>
              <span className="text-on-surface/65">{activeRig.colorTemperature}</span>
            </div>
            <p className="mt-1.5 text-on-surface/80">{activeRig.note}</p>
          </div>
        )}

        {pbrPlates.length > 0 && (
          <div className="space-y-2.5 border-t border-hairline pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-on-surface/80">Inspectable 1024px WebP PBR Channels (derived)</span>
              <span className="text-on-surface/55">4K 16-bit EXR archival bake pending</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {pbrPlates.map((plate) => (
                <a
                  key={plate.channel}
                  href={plate.src}
                  target="_blank"
                  rel="noreferrer"
                  className="group overflow-hidden rounded-md border border-hairline bg-glass-opaque transition-colors hover:border-accent"
                >
                  <img
                    src={plate.src}
                    alt={`${materialName} ${plate.channel} PBR texture map`}
                    width={256}
                    height={256}
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                  <div className="px-2.5 py-2 font-mono text-[11px]">
                    <div className="font-medium text-accent-bright">{plate.channel}</div>
                    <div className="text-on-surface/60">{plate.meta}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
