'use client';

import * as React from 'react';
import { cn } from 'cn';
import { materialClasses } from '../primitives/material.ts';

export interface EditionPlate {
  id: string;
  label: string;
  imageSrc: string;
  imageAlt: string;
  caption: string;
}

export interface EditionSpecRow {
  label: string;
  value: string;
}

export interface CollectorEditionShowcaseProps {
  title: string;
  subtitle: string;
  priceBadge: string;
  plates: readonly EditionPlate[];
  specs: readonly EditionSpecRow[];
  checkoutBoundaryNotice: string;
  actionSlot?: React.ReactNode;
  className?: string;
}

export function CollectorEditionShowcase({
  title,
  subtitle,
  priceBadge,
  plates,
  specs,
  checkoutBoundaryNotice,
  actionSlot,
  className,
}: CollectorEditionShowcaseProps) {
  const [activeId, setActiveId] = React.useState(plates[0]?.id ?? '');
  const activePlate = plates.find((p) => p.id === activeId) ?? plates[0];

  if (!activePlate) return null;

  return (
    <section
      className={cn(
        'grid gap-6 overflow-hidden rounded-xl border border-hairline bg-primary p-6 text-on-surface lg:grid-cols-[1.05fr_0.95fr]',
        className
      )}
    >
      <div className="space-y-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-hairline bg-glass-opaque">
          <img
            src={activePlate.imageSrc}
            alt={activePlate.imageAlt}
            width={1152}
            height={864}
            className="size-full object-cover object-center"
          />
        </div>

        <p className="text-body-sm text-on-surface/75">{activePlate.caption}</p>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Collector edition plates">
          {plates.map((plate) => {
            const pressed = plate.id === activePlate.id;
            return (
              <button
                key={plate.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => setActiveId(plate.id)}
                className={cn(
                  'min-h-11 rounded-full px-3.5 py-1.5 text-xs font-medium md:min-h-9',
                  pressed ? materialClasses('paper', true) : materialClasses('ink', true)
                )}
              >
                {plate.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-signal">Collector Craft Specification</span>
            <span className="rounded-full border border-hairline px-3 py-0.5 font-mono text-xs text-accent-bright">
              {priceBadge}
            </span>
          </div>

          <div>
            <h2 className="text-headline-lg font-semibold tracking-headline-lg text-balance">
              {title}
            </h2>
            <p className="mt-2 text-body-sm text-on-surface/75">{subtitle}</p>
          </div>

          <dl className="divide-y divide-hairline rounded-lg border border-hairline bg-glass-opaque/70">
            {specs.map((row) => (
              <div
                key={row.label}
                className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-2.5 text-body-sm"
              >
                <dt className="font-mono text-xs text-on-surface/65">{row.label}</dt>
                <dd className="text-on-surface/90">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-3 rounded-lg border border-accent/40 bg-glass-opaque p-4">
          <div className="font-mono text-xs text-accent-bright">Doctrine 0 Checkout Boundary</div>
          <p className="text-xs text-on-surface/75">{checkoutBoundaryNotice}</p>
          {actionSlot && <div className="pt-1">{actionSlot}</div>}
        </div>
      </div>
    </section>
  );
}
