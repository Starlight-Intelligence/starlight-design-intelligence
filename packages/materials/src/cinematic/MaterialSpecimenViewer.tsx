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

export interface MaterialSpecimenViewerProps {
  materialName: string;
  summary: string;
  posterSrc: string;
  posterAlt: string;
  optics: {
    ior: number;
    roughness: number;
    metalness: number;
    transmission: number;
  };
  rigs: readonly SpecimenLightingRig[];
  initialRig?: SpecimenRigId;
  actions?: React.ReactNode;
  className?: string;
}

export function MaterialSpecimenViewer({
  materialName,
  summary,
  posterSrc,
  posterAlt,
  optics,
  rigs,
  initialRig = 'observatory',
  actions,
  className,
}: MaterialSpecimenViewerProps) {
  const [activeRigId, setActiveRigId] = React.useState<SpecimenRigId>(initialRig);
  const [reducedFallback, setReducedFallback] = React.useState(false);

  const activeRig = rigs.find((r) => r.id === activeRigId) ?? rigs[0];

  const rigScrim: Record<SpecimenRigId, string> = {
    observatory:
      'bg-[radial-gradient(circle_at_74%_24%,color-mix(in_oklab,var(--sl-color-accent-bright)_24%,transparent)_0%,transparent_54%)]',
    daylight:
      'bg-[radial-gradient(circle_at_50%_18%,color-mix(in_oklab,var(--sl-color-on-surface)_22%,transparent)_0%,transparent_58%)]',
    arcane:
      'bg-[radial-gradient(circle_at_24%_32%,color-mix(in_oklab,var(--sl-color-signal)_26%,transparent)_0%,transparent_56%)]',
    collector:
      'bg-[radial-gradient(circle_at_80%_72%,color-mix(in_oklab,var(--sl-color-accent)_26%,transparent)_0%,transparent_54%)]',
  };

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
                  'rounded-full px-3.5 py-1.5 text-xs font-medium',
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
            'rounded-full px-3 py-1 font-mono text-xs',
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
        {!reducedFallback && activeRig && (
          <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0', rigScrim[activeRig.id])} />
        )}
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

      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="text-headline-md font-semibold tracking-headline-md">{materialName}</h3>
            <p className="max-w-[64ch] text-body-sm text-on-surface/75">{summary}</p>
          </div>
          {actions}
        </div>

        {activeRig && (
          <div className="rounded-lg border border-hairline bg-glass-opaque/70 p-4 text-body-sm">
            <div className="flex flex-wrap justify-between gap-2 font-mono text-xs text-accent-bright">
              <span>{activeRig.label}</span>
              <span className="text-on-surface/65">{activeRig.colorTemperature}</span>
            </div>
            <p className="mt-1.5 text-on-surface/80">{activeRig.note}</p>
          </div>
        )}
      </div>
    </article>
  );
}
