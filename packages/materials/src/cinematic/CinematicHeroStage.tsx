'use client';

import * as React from 'react';
import { cn } from 'cn';
import { materialSurface } from '../primitives/material.ts';

export interface CinematicHeroStageProps {
  eyebrow: string;
  headline: string;
  headlineAccent?: string;
  subcopy: string;
  posterSrc: string;
  posterAlt: string;
  posterWidth?: number;
  posterHeight?: number;
  videoSrc?: string;
  telemetryBadge?: string;
  primaryCta?: React.ReactNode;
  secondaryCta?: React.ReactNode;
  metaFooter?: React.ReactNode;
  className?: string;
}

export function CinematicHeroStage({
  eyebrow,
  headline,
  headlineAccent,
  subcopy,
  posterSrc,
  posterAlt,
  posterWidth = 1344,
  posterHeight = 756,
  videoSrc,
  telemetryBadge,
  primaryCta,
  secondaryCta,
  metaFooter,
  className,
}: CinematicHeroStageProps) {
  const [reducedMotion, setReducedMotion] = React.useState(true);

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <section
      className={cn(
        'relative isolate overflow-hidden rounded-xl border border-hairline bg-primary text-on-surface',
        className
      )}
    >
      <img
        src={posterSrc}
        alt={posterAlt}
        width={posterWidth}
        height={posterHeight}
        decoding="async"
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover object-center opacity-55"
      />
      {videoSrc && !reducedMotion && (
        <video
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover object-center opacity-55"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(110deg,var(--sl-color-primary)_14%,color-mix(in_oklab,var(--sl-color-primary)_76%,transparent)_56%,color-mix(in_oklab,var(--sl-color-primary)_38%,transparent)_100%)]"
      />

      <div className="relative z-10 grid gap-8 px-6 py-12 md:grid-cols-[1.2fr_0.8fr] md:items-end md:px-10 md:py-16">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-hairline bg-primary/80 px-3 py-1 font-mono text-xs text-signal">
              {eyebrow}
            </span>
            {telemetryBadge && (
              <span className="rounded-full border border-hairline bg-primary/80 px-3 py-1 font-mono text-xs text-accent-bright">
                {telemetryBadge}
              </span>
            )}
          </div>

          <h1 className="text-display leading-[1.06] font-semibold tracking-display text-balance">
            {headline}{' '}
            {headlineAccent && (
              <em className="font-serif font-normal text-accent-bright">{headlineAccent}</em>
            )}
          </h1>

          <p className="max-w-[58ch] text-body-lg text-on-surface/85">{subcopy}</p>

          {(primaryCta || secondaryCta) && (
            <div className="flex flex-wrap gap-3 pt-2">
              {primaryCta}
              {secondaryCta}
            </div>
          )}
        </div>

        {metaFooter && (
          <div className={cn('rounded-lg p-5', materialSurface.ink)}>
            {metaFooter}
          </div>
        )}
      </div>
    </section>
  );
}
