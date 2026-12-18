'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  COMMERCIAL_KITS,
  KIT_BLUEPRINTS,
  MATERIAL_CATALOG,
  type KitBlueprint,
} from '@starlight/materials/catalog';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@starlight/materials/primitives';
import { CopyButton, DownloadTextButton } from './CopyButton.tsx';
import { UniverseGlyph } from './StarlightOrnaments.tsx';
import {
  BOILERPLATE_BRANDS,
  PLATFORM_BOILERPLATES,
  type BoilerplateBrandId,
  type BoilerplatePlatformId,
} from '../data/platform-boilerplates.ts';

export function KitsStudioClient() {
  const [selectedPlatformId, setSelectedPlatformId] = React.useState<BoilerplatePlatformId>('vite-cloudflare');
  const [selectedBrandId, setSelectedBrandId] = React.useState<BoilerplateBrandId>('starlight');
  const [selectedKitId, setSelectedKitId] = React.useState<string>('author-worldbuilder-kit');
  const [showDemoCheckout, setShowDemoCheckout] = React.useState<boolean>(false);

  const selectedPlatform =
    PLATFORM_BOILERPLATES.find((p) => p.id === selectedPlatformId) ?? PLATFORM_BOILERPLATES[0]!;
  const selectedBrand =
    BOILERPLATE_BRANDS.find((b) => b.id === selectedBrandId) ?? BOILERPLATE_BRANDS[0]!;
  const selectedKit = COMMERCIAL_KITS.find((k) => k.id === selectedKitId) ?? COMMERCIAL_KITS[0]!;
  const blueprint: KitBlueprint =
    KIT_BLUEPRINTS.find((b) => b.kitId === selectedKit.id) ?? KIT_BLUEPRINTS[0]!;

  const linkedMaterials = MATERIAL_CATALOG.filter((m) => blueprint.materialIds.includes(m.id));
  const blueprintJson = React.useMemo(() => JSON.stringify(blueprint, null, 2), [blueprint]);

  return (
    <main className="mx-auto max-w-[1280px] space-y-14 px-4 py-10 md:px-8 md:py-12">
      <header className="space-y-3 border-b border-hairline pb-6">
        <p className="font-mono text-xs text-signal">5-platform boilerplates & productized webdesign studio</p>
        <h1 className="text-headline-lg font-semibold tracking-headline-lg text-balance">
          Ship across <em className="font-serif font-normal text-accent-bright">Framer, Webflow, v0, Next.js and Vite + Cloudflare.</em>
        </h1>
        <p className="max-w-[68ch] text-body-md text-on-surface/75">
          Inspect starter file trees, marketplace economics, brand tokens, and DAM-backed hero masters across all 5 visual universes. All paid pricing remains in draft staging under ADR-009 until approved.
        </p>
      </header>

      <section aria-label="Platform boilerplate studio" className="space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="tablist" aria-label="Target webdesign platform" className="flex flex-wrap gap-2">
            {PLATFORM_BOILERPLATES.map((platform) => {
              const active = platform.id === selectedPlatform.id;
              return (
                <button
                  key={platform.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedPlatformId(platform.id)}
                  className={
                    active
                      ? 'min-h-11 rounded-full border border-accent bg-glass-opaque px-4 font-mono text-xs text-accent-bright focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                      : 'min-h-11 rounded-full border border-hairline bg-primary/80 px-4 font-mono text-xs text-on-surface/75 hover:border-highlight focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                  }
                >
                  {platform.name}
                </button>
              );
            })}
          </div>

          <div role="group" aria-label="Brand universe theme" className="flex flex-wrap gap-2">
            {BOILERPLATE_BRANDS.map((brand) => {
              const active = brand.id === selectedBrand.id;
              return (
                <button
                  key={brand.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedBrandId(brand.id)}
                  className={
                    active
                      ? 'inline-flex min-h-11 items-center gap-2 rounded-lg border border-accent bg-primary px-3 font-mono text-xs text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                      : 'inline-flex min-h-11 items-center gap-2 rounded-lg border border-hairline bg-primary/60 px-3 font-mono text-xs text-on-surface/70 hover:border-highlight focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                  }
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: brand.accentHex }}
                  />
                  <span>{brand.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Card material="ink" className="overflow-hidden">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-5 p-6">
              <div className="space-y-2 border-b border-hairline pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-signal">{selectedPlatform.runtimeStack}</span>
                  <span className="rounded-full border border-hairline px-2.5 py-0.5 text-on-surface/70">
                    {selectedPlatform.deployTarget}
                  </span>
                </div>
                <h2 className="text-headline-md font-semibold text-on-surface">{selectedPlatform.name}</h2>
                <p className="text-body-sm text-on-surface/75">{selectedPlatform.tagline}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-hairline bg-primary/80 p-3.5">
                  <div className="font-mono text-[11px] uppercase text-on-surface/55">Channel economics</div>
                  <p className="mt-1 text-xs text-on-surface/85">{selectedPlatform.channelEconomics}</p>
                </div>
                <div className="rounded-lg border border-hairline bg-primary/80 p-3.5">
                  <div className="font-mono text-[11px] uppercase text-on-surface/55">Universe tokens ({selectedBrand.label})</div>
                  <p className="mt-1 font-mono text-xs text-on-surface/85">
                    {selectedBrand.canvasHex} / {selectedBrand.accentHex} · {selectedBrand.displayFont}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-hairline bg-primary/80 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-on-surface/80">Entry / install workflow</span>
                  <CopyButton value={selectedPlatform.entryCommand} label="Copy workflow" />
                </div>
                <pre className="overflow-x-auto font-mono text-xs text-signal">{selectedPlatform.entryCommand}</pre>
              </div>

              <div className="space-y-2 rounded-lg border border-hairline bg-primary/80 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-on-surface/80">Starter snippet</span>
                  <CopyButton value={selectedPlatform.sampleSnippet} label="Copy snippet" />
                </div>
                <pre className="overflow-x-auto font-mono text-xs text-accent-bright">{selectedPlatform.sampleSnippet}</pre>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-xs text-on-surface/65">
                  Included in kits/platform-boilerplates/ ({selectedPlatform.starterFiles.length} primary files)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPlatform.starterFiles.map((filePath) => (
                    <span
                      key={filePath}
                      className="rounded border border-hairline bg-primary px-2 py-1 font-mono text-[11px] text-on-surface/80"
                    >
                      {filePath}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div
              className="flex flex-col justify-between gap-4 border-t border-hairline p-6 lg:border-t-0 lg:border-l"
              style={{ backgroundColor: selectedBrand.canvasHex }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span style={{ color: selectedBrand.accentHex }}>{selectedBrand.label} Preview</span>
                  <span className="text-on-surface/65">{selectedPlatform.id}</span>
                </div>
                <div className="overflow-hidden rounded-xl border border-hairline bg-primary">
                  <img
                    src={selectedBrand.assetPath}
                    alt={selectedBrand.assetTitle}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-hairline bg-primary/75 p-4 backdrop-blur-md">
                <div className="font-mono text-[11px] uppercase text-on-surface/60">
                  {selectedBrand.assetTitle}
                </div>
                <p className="text-xs text-on-surface/85">{selectedBrand.v0PromptSummary}</p>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <div className="space-y-6 border-t border-hairline pt-10">
        <div className="space-y-1">
          <p className="font-mono text-xs text-signal">Commercial kits & productized blueprints</p>
          <h2 className="text-headline-md font-semibold text-on-surface">
            Eight engineered kits from open skills to flagship sprints
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
        <aside aria-label="Commercial kit selector" className="space-y-2.5">
          {COMMERCIAL_KITS.map((kit) => {
            const active = kit.id === selectedKit.id;
            return (
              <button
                key={kit.id}
                type="button"
                onClick={() => {
                  setSelectedKitId(kit.id);
                  setShowDemoCheckout(false);
                }}
                className={
                  active
                    ? 'flex min-h-16 w-full flex-col justify-between gap-1 rounded-lg border border-accent bg-glass-opaque px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                    : 'flex min-h-16 w-full flex-col justify-between gap-1 rounded-lg border border-hairline bg-primary/80 px-4 py-3 text-left hover:border-highlight focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                }
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-body-sm font-semibold text-on-surface">{kit.name}</span>
                  <span
                    className={
                      kit.pricingStatus === 'free-open'
                        ? 'font-mono text-xs text-signal'
                        : 'font-mono text-xs text-accent-bright'
                    }
                  >
                    {kit.pricingStatus === 'free-open' ? 'Free' : kit.priceLabel.replace(' (draft proposed)', '')}
                  </span>
                </div>
                <span className="text-xs text-on-surface/65">{kit.audience}</span>
              </button>
            );
          })}
        </aside>

        <section aria-label="Selected kit blueprint" className="space-y-6">
          <Card material="ink" className="gap-5">
            <CardHeader className="gap-3 border-b border-hairline pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-accent-bright">
                  <UniverseGlyph universe={blueprint.universe} className="size-4" />
                  <span>{blueprint.targetRepoPattern}</span>
                </span>
                <span className="rounded-full border border-hairline px-3 py-0.5 font-mono text-xs text-signal">
                  {selectedKit.priceLabel}
                </span>
              </div>
              <CardTitle className="text-headline-md">{selectedKit.name}</CardTitle>
              <CardDescription>{selectedKit.audience}</CardDescription>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button material="paper" size="sm" asChild>
                  <Link href={`/studio?universe=${blueprint.universe}&material=${blueprint.materialIds[0] ?? 'optical-glass'}`}>
                    Open in brief assembler
                  </Link>
                </Button>
                <DownloadTextButton
                  filename={`${selectedKit.id}-blueprint.json`}
                  content={blueprintJson}
                  mimeType="application/json;charset=utf-8"
                  label="Download blueprint JSON"
                />
                <Button
                  type="button"
                  material="ink"
                  size="sm"
                  onClick={() => setShowDemoCheckout((v) => !v)}
                >
                  {showDemoCheckout ? 'Hide checkout boundary' : 'Inspect checkout contract'}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {showDemoCheckout && (
                <div className="rounded-lg border border-accent/50 bg-primary p-4 text-body-sm">
                  <div className="font-mono text-xs text-accent-bright">Doctrine 0 checkout boundary (no live charge)</div>
                  <p className="mt-1 text-on-surface/85">{selectedKit.checkoutBoundary}</p>
                  <p className="mt-2 font-mono text-xs text-on-surface/65">
                    Env contract: {blueprint.checkoutEnvVar ?? 'Open Apache-2.0 distribution or B2B invoice'} ({blueprint.paymentRail})
                  </p>
                </div>
              )}

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <h2 className="text-label-md font-semibold text-on-surface">Deliverables included</h2>
                  <ul className="space-y-2 text-body-sm text-on-surface/80">
                    {selectedKit.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h2 className="text-label-md font-semibold text-on-surface">Performance & quality guarantees</h2>
                  <ul className="space-y-2 text-body-sm text-on-surface/80">
                    {blueprint.performanceGuarantees.map((g) => (
                      <li key={g} className="flex items-start gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
                        <span>{g}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-label-md font-semibold text-on-surface">Route & deliverable architecture</h2>
                <div className="overflow-x-auto rounded-md border border-hairline bg-primary/80">
                  <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-hairline text-on-surface/70">
                        <th className="px-3 py-2 font-medium">Path or route</th>
                        <th className="px-3 py-2 font-medium">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {blueprint.routeTree.map((row) => (
                        <tr key={row.route}>
                          <td className="px-3 py-2.5 font-mono text-accent-bright">{row.route}</td>
                          <td className="px-3 py-2.5 text-on-surface/80">{row.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-md border border-hairline bg-primary/80 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-sm font-medium">Install commands</span>
                    <CopyButton value={blueprint.installCommands.join('\n')} label="Copy commands" />
                  </div>
                  <pre className="overflow-x-auto font-mono text-xs text-signal">
                    {blueprint.installCommands.join('\n')}
                  </pre>
                  <div className="pt-2 font-mono text-[11px] text-on-surface/60">
                    Packages: {blueprint.packages.join(', ')}
                  </div>
                </div>

                <div className="space-y-2 rounded-md border border-hairline bg-primary/80 p-4">
                  <span className="text-label-sm font-medium">Linked material masters</span>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {linkedMaterials.slice(0, 3).map((mat) => (
                      <Link
                        key={mat.id}
                        href={`/materials?material=${mat.id}`}
                        className="group overflow-hidden rounded-md border border-hairline bg-glass-opaque focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
                      >
                        <img
                          src={mat.asset.webSrc ?? '/assets/web/optical-glass.webp'}
                          alt={mat.name}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <div className="truncate px-2 py-1 text-[11px] text-on-surface/85 group-hover:text-accent-bright">
                          {mat.name}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
      </div>
    </main>
  );
}
