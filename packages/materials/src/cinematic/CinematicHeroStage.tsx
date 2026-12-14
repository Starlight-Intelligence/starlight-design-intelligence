'use client';

import * as React from 'react';
import { cn } from 'cn';

export interface CinematicHeroStageProps {
  eyebrow: string;
  headline: string;
  headlineAccent?: string;
  headlineMuted?: string;
  subcopy: string;
  posterSrc: string;
  posterAlt: string;
  posterWidth?: number;
  posterHeight?: number;
  videoSrc?: string;
  telemetryBadge?: string;
  primaryCta?: React.ReactNode;
  secondaryCta?: React.ReactNode;
  focalSlot?: React.ReactNode;
  metaFooter?: React.ReactNode;
  fullBleed?: boolean;
  className?: string;
}

export function CinematicHeroStage({
  eyebrow,
  headline,
  headlineAccent,
  headlineMuted,
  subcopy,
  posterSrc,
  posterAlt,
  posterWidth = 1344,
  posterHeight = 756,
  videoSrc,
  telemetryBadge,
  primaryCta,
  secondaryCta,
  focalSlot,
  metaFooter,
  fullBleed = true,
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
        'relative isolate overflow-hidden border-hairline bg-primary text-on-surface',
        fullBleed ? 'border-b' : 'rounded-xl border',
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
        className="absolute inset-0 size-full object-cover object-center opacity-50"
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
          className="absolute inset-0 size-full object-cover object-center opacity-50"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(105deg,var(--sl-color-primary)_18%,color-mix(in_oklab,var(--sl-color-primary)_78%,transparent)_54%,color-mix(in_oklab,var(--sl-color-primary)_35%,transparent)_100%)]"
      />

      <div
        className={cn(
          'relative z-10 mx-auto grid max-w-[1280px] gap-8 px-4 py-8 md:px-8 md:py-16',
          focalSlot || metaFooter ? 'lg:grid-cols-[1.08fr_0.92fr] lg:items-center' : ''
        )}
      >
        <div className="min-w-0 space-y-4 md:space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex max-w-full flex-wrap items-center rounded-full border border-hairline bg-primary/85 px-3 py-1 font-mono text-xs text-signal">
              {eyebrow}
            </span>
            {telemetryBadge && (
              <span className="hidden rounded-full border border-hairline bg-primary/85 px-3 py-1 font-mono text-xs text-accent-bright sm:inline-block">
                {telemetryBadge}
              </span>
            )}
          </div>

          <h1 className="text-display leading-[1.03] font-semibold tracking-display text-balance">
            {headline}
            {headlineMuted && (
              <span className="block text-on-surface/65">{headlineMuted}</span>
            )}
            {headlineAccent && (
              <>
                {' '}
                <em className="font-serif font-normal text-accent-bright">{headlineAccent}</em>
              </>
            )}
          </h1>

          <p className="max-w-[52ch] text-body-md text-on-surface/80 md:text-body-lg">{subcopy}</p>

          {(primaryCta || secondaryCta) && (
            <div className="flex flex-wrap gap-3 pt-1">
              {primaryCta}
              {secondaryCta}
            </div>
          )}
        </div>

        {focalSlot ? (
          <div>{focalSlot}</div>
        ) : metaFooter ? (
          <div className="border-t border-hairline pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            {metaFooter}
          </div>
        ) : null}
      </div>
    </section>
  );
}
