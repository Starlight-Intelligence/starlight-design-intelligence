'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UniverseGlyph } from './StarlightOrnaments.tsx';

const NAV_ITEMS = [
  { href: '/', label: 'Studio hub' },
  { href: '/materials', label: 'Material atlas' },
  { href: '/flagships/optical-intelligence', label: 'Optical' },
  { href: '/flagships/arcanea-worldforge', label: 'Worldforge' },
  { href: '/assets', label: 'Assets & DAM' },
  { href: '/kits', label: 'Kits' },
  { href: '/studio', label: 'Briefs' },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-primary/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] md:px-8">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-full pr-3 text-label-md font-medium text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
        >
          <span className="flex size-8 items-center justify-center rounded-full border border-hairline bg-glass-opaque text-accent-bright">
            <UniverseGlyph universe="starlight" className="size-4" />
          </span>
          <span>Starlight Experience Studio</span>
          <span className="hidden rounded-full border border-hairline px-2 py-0.5 font-mono text-xs text-signal sm:inline-block">
            Atlas v2
          </span>
        </Link>

        <nav aria-label="Primary sections" className="flex flex-wrap items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/' || pathname === '/index.html'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'inline-flex min-h-11 items-center rounded-full border border-accent/60 bg-glass-opaque px-3.5 text-label-md font-medium text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                    : 'inline-flex min-h-11 items-center rounded-full border border-transparent px-3.5 text-label-md text-on-surface/75 transition-[background-color,color,border-color] duration-120 hover:border-hairline hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
