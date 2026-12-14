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
  titleFontClass?: string;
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
  titleFontClass,
  className,
}: WorldPortalHeaderProps) {
  return (
    <header
      className={cn(
        'relative isolate overflow-hidden border-b border-hairline bg-primary text-on-surface',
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
        className="absolute inset-0 size-full object-cover object-center opacity-55"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--sl-color-primary)_35%,transparent)_0%,var(--sl-color-primary)_94%)]"
      />

      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-5 px-4 py-8 md:px-8 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 whitespace-nowrap border-l-2 border-accent pl-3 font-mono text-xs text-signal">
            {crestSlot}
            <span>{realmLabel}</span>
          </div>

          {chapters.length > 0 && (
            <nav aria-label="World portal chapters" className="hidden flex-wrap gap-4 sm:flex">
              {chapters.map((ch) => (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  className="inline-flex min-h-11 items-center border-b border-transparent font-mono text-xs text-on-surface/80 transition-colors hover:border-accent hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                >
                  {ch.label}
                </a>
              ))}
            </nav>
          )}
        </div>

        <div className="max-w-[780px] space-y-4">
          <h1
            className={cn(
              'text-display leading-[1.04] font-semibold tracking-display text-balance',
              titleFontClass
            )}
          >
            {title}{' '}
            {titleAccent && (
              <span className="font-normal text-accent-bright">{titleAccent}</span>
            )}
          </h1>
          <p className="max-w-[60ch] text-body-md text-on-surface/80 md:text-body-lg">{canonNote}</p>
        </div>

        {actions && <div className="flex flex-wrap gap-3 pt-1">{actions}</div>}
      </div>
    </header>
  );
}
