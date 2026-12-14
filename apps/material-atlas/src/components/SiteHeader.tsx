'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@starlight/materials/primitives';
import { Menu } from 'lucide-react';
import { UniverseGlyph } from './StarlightOrnaments.tsx';

const NAV_ITEMS = [
  { href: '/', label: 'Showroom' },
  { href: '/materials', label: 'Materials' },
  { href: '/flagships/optical-intelligence', label: 'Optical' },
  { href: '/flagships/arcanea-worldforge', label: 'Worldforge' },
  { href: '/kits', label: 'Kits' },
  { href: '/experiments', label: 'Registry & Lab' },
] as const;

const DRAWER_EXTRA_ITEMS = [
  { href: '/assets', label: 'Assets & DAM' },
  { href: '/overview', label: 'Experience Ledger' },
  { href: '/studio', label: 'Brief Studio' },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' || pathname === '/index.html' : pathname.startsWith(href);

  const currentLabel =
    [...NAV_ITEMS, ...DRAWER_EXTRA_ITEMS].find((i) => isActive(i.href))?.label ?? 'Showroom';

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-primary/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-3 px-4 md:h-16 md:px-8">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-full pr-2 text-label-md font-medium text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-glass-opaque text-accent-bright">
            <UniverseGlyph universe="starlight" className="size-4" />
          </span>
          <span className="truncate whitespace-nowrap">Starlight Studio</span>
          <span className="hidden rounded-full border border-hairline px-2 py-0.5 font-mono text-[11px] text-signal sm:inline-block">
            Atlas v2
          </span>
        </Link>

        <nav aria-label="Primary sections" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'inline-flex min-h-9 items-center whitespace-nowrap rounded-full border border-accent/60 bg-glass-opaque px-3 text-label-sm font-medium text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                    : 'inline-flex min-h-9 items-center whitespace-nowrap rounded-full border border-transparent px-3 text-label-sm text-on-surface/75 transition-[background-color,color,border-color] duration-120 hover:border-hairline hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <span className="rounded-full border border-hairline bg-glass-opaque px-2.5 py-1 font-mono text-[11px] text-accent-bright">
            {currentLabel}
          </span>
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="inline-flex size-11 items-center justify-center rounded-full border border-hairline bg-glass-opaque text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent material="ink" side="right" className="border-l border-hairline px-5 pt-6">
              <SheetHeader className="border-b border-hairline pr-12 pb-4 text-left">
                <SheetTitle className="text-body-lg font-semibold text-on-surface">
                  Starlight Studio Navigation
                </SheetTitle>
                <SheetDescription className="font-mono text-xs text-signal">
                  Material Atlas v2 · Flagships · Kits
                </SheetDescription>
              </SheetHeader>
              <nav aria-label="Mobile sections" className="mt-5 flex flex-col gap-2">
                {[...NAV_ITEMS, ...DRAWER_EXTRA_ITEMS].map((item) => {
                  const active = isActive(item.href);
                  return (
                    <SheetClose key={item.href} asChild>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={
                          active
                            ? 'flex min-h-11 items-center justify-between rounded-lg border border-accent bg-glass-opaque px-4 text-body-md font-medium text-on-surface'
                            : 'flex min-h-11 items-center justify-between rounded-lg border border-hairline bg-primary/75 px-4 text-body-md text-on-surface/80'
                        }
                      >
                        <span>{item.label}</span>
                        {active && <span className="font-mono text-xs text-accent-bright">Current</span>}
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
