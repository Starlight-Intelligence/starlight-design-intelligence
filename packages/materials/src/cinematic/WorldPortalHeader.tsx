'use client';

import * as React from 'react';
import { cn } from 'cn';

export interface WorldPortalChapterLink {
  id: string;
  label: string;
}

export interface WorldPortalHeaderProps {
  realmLabel: string;
  title: string;
  titleAccent?: string;
  canonNote: string;
  backdropSrc: string;
  backdropAlt: string;
  backdropWidth?: number;
  backdropHeight?: number;
  crestSlot?: React.ReactNode;
  chapters?: readonly WorldPortalChapterLink[];
  actions?: React.ReactNode;
  className?: string;
}

export function WorldPortalHeader({
  realmLabel,
  title,
  titleAccent,
  canonNote,
  backdropSrc,
  backdropAlt,
  backdropWidth = 1344,
  backdropHeight = 756,
  crestSlot,
  chapters = [],
  actions,
  className,
}: WorldPortalHeaderProps) {
  return (
    <header
      className={cn(
        'relative isolate overflow-hidden rounded-xl border border-hairline bg-primary text-on-surface',
        className
      )}
    >
      <img
        src={backdropSrc}
        alt={backdropAlt}
        width={backdropWidth}
        height={backdropHeight}
        decoding="async"
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover object-center opacity-50"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--sl-color-primary)_45%,transparent)_0%,var(--sl-color-primary)_94%)]"
      />

      <div className="relative z-10 flex flex-col gap-6 px-6 py-12 md:px-10 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-hairline bg-primary/85 px-3.5 py-1.5 font-mono text-xs text-signal">
            {crestSlot}
            <span>{realmLabel}</span>
          </div>

          {chapters.length > 0 && (
            <nav aria-label="World portal chapters" className="flex flex-wrap gap-2">
              {chapters.map((ch) => (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  className="rounded-full border border-hairline bg-primary/80 px-3 py-1 text-xs text-on-surface/85 transition-colors hover:border-highlight focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                >
                  {ch.label}
                </a>
              ))}
            </nav>
          )}
        </div>

        <div className="max-w-[780px] space-y-4">
          <h1 className="text-display leading-[1.06] font-semibold tracking-display text-balance">
            {title}{' '}
            {titleAccent && (
              <em className="font-serif font-normal text-accent-bright">{titleAccent}</em>
            )}
          </h1>
          <p className="max-w-[64ch] text-body-lg text-on-surface/85">{canonNote}</p>
        </div>

        {actions && <div className="flex flex-wrap gap-3 pt-1">{actions}</div>}
      </div>
    </header>
  );
}
