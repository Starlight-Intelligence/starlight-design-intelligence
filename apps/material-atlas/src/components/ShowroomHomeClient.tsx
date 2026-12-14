'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@starlight/materials/primitives';
import {
  COMPETITOR_BENCHMARK_ROWS,
  ESTATE_PRODUCTION_DOMAINS,
  MARKETPLACE_SPECIMENS,
  type MarketplaceSpecimen,
} from '../data/showroom-knowledgebase.ts';
import { LiquidHeroCanvas } from './LiquidHeroCanvas.tsx';
import { ShowroomStage } from './ShowroomStage.tsx';
import { UniverseGlyph } from './StarlightOrnaments.tsx';

type MarketFilterId = 'All' | MarketplaceSpecimen['category'];

const FILTER_OPTIONS: readonly MarketFilterId[] = ['All', 'Kit', 'Engine', 'Portal', 'OSS'];

export function ShowroomHomeClient() {
  const [marketFilter, setMarketFilter] = React.useState<MarketFilterId>('All');

  const visibleSpecimens = React.useMemo(() => {
    if (marketFilter === 'All') return MARKETPLACE_SPECIMENS;
    return MARKETPLACE_SPECIMENS.filter((item) => item.category === marketFilter);
  }, [marketFilter]);

  return (
    <main className="min-w-0 overflow-x-hidden">
      {/* 1. Full-Bleed Planes + Liquid Opening Stage */}
      <section className="relative isolate flex min-h-[78vh] flex-col items-center justify-center overflow-hidden border-b border-hairline bg-primary px-4 py-16 text-center md:min-h-[82vh] md:px-8">
        <LiquidHeroCanvas
          tints={['#1b3b70', '#a7b3c4', '#c8b993']}
          intensity={0.68}
          blobCount={7}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_18%,var(--sl-color-primary)_88%)]"
        />

        <div className="relative z-10 mx-auto flex max-w-[820px] flex-col items-center space-y-6">
          {/* Small chrome/optical mark centered above headline (Planes aesthetic) */}
          <div className="flex items-center gap-2.5 rounded-full border border-hairline bg-primary/75 px-3.5 py-1.5 backdrop-blur-md">
            <UniverseGlyph universe="starlight" className="size-4 text-accent-bright" />
            <span className="font-mono text-xs text-on-surface/80">
              Starlight Experience Studio
            </span>
          </div>

          <h1 className="text-[clamp(2.5rem,6.2vw,5.15rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance text-on-surface">
            Knowledge made{' '}
            <span className="bg-[linear-gradient(110deg,#e6e4df_10%,#c8b993_55%,#a7b3c4_95%)] bg-clip-text text-transparent">
              visibly alive.
            </span>
          </h1>

          <p className="max-w-[44ch] text-body-md text-on-surface/75 md:text-body-lg">
            Six rendering engines. Fifteen optical and mythic materials. Ready for Cloudflare, Vercel, or localhost.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button material="paper" asChild>
              <a href="#showroom-stage" className="gap-2">
                <span>Explore Live Showroom</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button material="glass" asChild>
              <Link href="/kits">Browse Kits &amp; Registry</Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 font-mono text-xs text-on-surface/55">
            <span><strong className="font-medium text-on-surface/90">72-node</strong> live graph</span>
            <span><strong className="font-medium text-on-surface/90">&lt;= 8 ms</strong> WebGL gate</span>
            <span><strong className="font-medium text-on-surface/90">17</strong> public /r endpoints</span>
          </div>
        </div>
      </section>

      {/* 2. Interactive 6-Mode Knowledgebase Visualization Showroom */}
      <ShowroomStage />

      {/* 3. Visual Specimen Marketplace (Pryzm Clean Visual Gallery) */}
      <section
        aria-labelledby="marketplace-heading"
        className="mx-auto max-w-[1280px] space-y-6 border-t border-hairline px-4 py-14 md:px-8 md:py-20"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="font-mono text-xs text-signal">Visual Marketplace</p>
            <h2 id="marketplace-heading" className="text-headline-lg font-semibold tracking-headline-lg text-on-surface">
              Specimens, engines &amp; commercial kits
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter marketplace specimens">
            {FILTER_OPTIONS.map((cat) => (
              <Button
                key={cat}
                type="button"
                size="sm"
                material={marketFilter === cat ? 'paper' : 'ink'}
                aria-pressed={marketFilter === cat}
                onClick={() => setMarketFilter(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleSpecimens.map((item) => {
            const inner = (
              <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-hairline bg-glass-opaque transition-[border-color] duration-150 hover:border-accent-bright">
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-primary">
                  <img
                    src={item.previewImage}
                    alt={item.title}
                    width={640}
                    height={480}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 left-3 rounded-full border border-hairline bg-primary/85 px-2.5 py-0.5 font-mono text-[10px] text-signal backdrop-blur-sm">
                    {item.engineBadge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-body-md font-semibold text-on-surface">
                        {item.title}
                      </h3>
                      <ArrowUpRight className="size-4 shrink-0 text-on-surface/45 transition-colors group-hover:text-accent-bright" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-on-surface/70">{item.outcome}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-hairline pt-2.5 font-mono text-[11px]">
                    <span className="text-accent-bright">{item.priceLabel}</span>
                    <span className="text-on-surface/55">{item.category}</span>
                  </div>
                </div>
              </article>
            );

            return item.external ? (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus rounded-xl"
              >
                {inner}
              </a>
            ) : (
              <Link
                key={item.id}
                href={item.href}
                className="focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus rounded-xl"
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Competitive Position & Five Production Brand Surfaces */}
      <section
        aria-labelledby="benchmark-heading"
        className="mx-auto max-w-[1280px] space-y-12 border-t border-hairline px-4 py-14 md:px-8 md:py-20"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-signal">Market Benchmark</p>
            <h2 id="benchmark-heading" className="text-headline-md font-semibold tracking-headline-md text-on-surface">
              How Starlight compares to top web marketplaces
            </h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-hairline">
            <table className="w-full min-w-[680px] border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-hairline bg-glass-opaque font-mono text-[11px] text-on-surface/65">
                  <th className="px-4 py-3 font-medium">Platform</th>
                  <th className="px-4 py-3 font-medium">Core Focus</th>
                  <th className="px-4 py-3 font-medium">Pricing</th>
                  <th className="px-4 py-3 font-medium">Gap We Solve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {COMPETITOR_BENCHMARK_ROWS.map((row) => {
                  const isSelf = row.platform === 'Starlight Marketplace';
                  return (
                    <tr key={row.platform} className={isSelf ? 'bg-glass-opaque/75' : undefined}>
                      <td className="px-4 py-3.5 font-medium text-on-surface">
                        <span className={isSelf ? 'text-accent-bright' : undefined}>
                          {row.platform}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-on-surface/75">{row.coreFocus}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-signal">{row.pricingModel}</td>
                      <td className="px-4 py-3.5 text-xs text-on-surface/80">{row.starlightEdge}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-signal">Production Estate</p>
              <h3 className="text-headline-md font-semibold tracking-headline-md text-on-surface">
                Five live domains sharing one material substrate
              </h3>
            </div>
            <Link
              href="/experiments"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-accent-bright hover:underline"
            >
              <span>Open Experiments &amp; /r Registry</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-hairline border-y border-hairline">
            {ESTATE_PRODUCTION_DOMAINS.map((dest) => (
              <div
                key={dest.domain}
                className="grid gap-2 py-3.5 md:grid-cols-[200px_1fr_auto] md:items-center md:gap-6"
              >
                <a
                  href={dest.domain}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-xs text-signal hover:underline"
                >
                  {dest.domain.replace('https://', '')}
                </a>
                <div className="text-xs text-on-surface/80">
                  <strong className="font-medium text-on-surface">{dest.brand}</strong> · {dest.role}
                </div>
                <span className="justify-self-start rounded-full border border-hairline px-2.5 py-0.5 font-mono text-[10px] text-accent-bright md:justify-self-end">
                  {dest.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Planes Monumental Ground-Lit Closing Wordmark */}
      <section className="relative overflow-hidden border-t border-hairline bg-primary px-4 pt-16 pb-12 text-center md:px-8 md:pt-24">
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto max-w-[1280px] select-none font-sans text-[clamp(4rem,17vw,14rem)] leading-[0.82] font-semibold tracking-[-0.06em] text-on-surface/[0.06]"
        >
          STARLIGHT
        </div>
        <div className="relative z-10 -mt-6 flex flex-col items-center space-y-4 sm:-mt-10">
          <p className="text-body-md text-on-surface/75">
            Inspect raw PBR texture channels or pull components directly into your project.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button material="paper" asChild>
              <Link href="/materials">Inspect 15-Surface Material Atlas</Link>
            </Button>
            <Button material="ink" asChild>
              <Link href="/overview">Open Studio Ledger</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
