import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { fontVars } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'Worldgate, three finished websites for people who make worlds', template: '%s' },
  description: 'A website kit with source code for fantasy authors, game studios and AI products: story maps, a codex that hides spoilers, press kits, agent run logs and a crest maker.',
  // Off until the public launch is approved.
  robots: { index: false, follow: false },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0b0e1a' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={fontVars}><body>{children}</body></html>
}
