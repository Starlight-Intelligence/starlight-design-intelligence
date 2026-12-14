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

export function KitsStudioClient() {
  const [selectedKitId, setSelectedKitId] = React.useState<string>('author-worldbuilder-kit');
  const [showDemoCheckout, setShowDemoCheckout] = React.useState<boolean>(false);

  const selectedKit = COMMERCIAL_KITS.find((k) => k.id === selectedKitId) ?? COMMERCIAL_KITS[0]!;
  const blueprint: KitBlueprint =
    KIT_BLUEPRINTS.find((b) => b.kitId === selectedKit.id) ?? KIT_BLUEPRINTS[0]!;

  const linkedMaterials = MATERIAL_CATALOG.filter((m) => blueprint.materialIds.includes(m.id));
  const blueprintJson = React.useMemo(() => JSON.stringify(blueprint, null, 2), [blueprint]);

  return (
    <main className="mx-auto max-w-[1280px] space-y-12 px-4 py-10 md:px-8 md:py-12">
      <header className="space-y-3 border-b border-hairline pb-6">
        <p className="font-mono text-xs text-signal">Commercial kits & productized webdesign studio</p>
        <h1 className="text-headline-lg font-semibold tracking-headline-lg text-balance">
          Eight engineered kits from <em className="font-serif font-normal text-accent-bright">open skills to flagship sprints.</em>
        </h1>
        <p className="max-w-[66ch] text-body-md text-on-surface/75">
          Inspect exact Next.js 16 route trees, dependency packages, shadcn registry installs, and performance guarantees for every Starlight Experience Studio product. All paid pricing remains in draft staging under ADR-009 (Polar MoR for digital products, Stripe BV for B2B sprints) until approved.
        </p>
      </header>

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
    </main>
  );
}
