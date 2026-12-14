import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from 'next/font/google';
import { SiteHeader } from '../src/components/SiteHeader.tsx';
import './globals.css';

const sans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-instrument-sans',
  display: 'swap',
});
const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
});
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Starlight Material Atlas v2 | Experience Studio',
  description:
    'Interactive material atlas, Live 3D PBR lab, asset provenance gallery, flagship experiences, and v0/Codex/Claude brief compiler across five visual universes.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#070A10',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${cormorant.variable} ${mono.variable} dark`}>
      <body className="font-sans antialiased selection:bg-accent/30 selection:text-on-surface">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-label-md focus:text-on-surface focus:outline-2 focus:outline-offset-[3px] focus:outline-focus"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <div id="main-content">{children}</div>
        <footer className="mt-20 border-t border-hairline">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-10 text-body-sm text-on-surface/70 md:flex-row md:items-center md:justify-between md:px-8">
            <div>
              <p className="font-medium text-on-surface">Starlight Experience Studio</p>
              <p className="mt-1">
                Canonical source: frankxai/starlight-design-intelligence (packages/materials + apps/material-atlas).
              </p>
            </div>
            <div className="flex flex-wrap gap-4 font-mono text-xs text-on-surface/60">
              <span>LCP budget: &lt;= 2.5s</span>
              <span>Hero asset cap: &lt;= 350 KB</span>
              <span>GPU frame cap: &lt;= 8 ms</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
