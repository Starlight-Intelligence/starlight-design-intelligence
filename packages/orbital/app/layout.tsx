import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from 'next/font/google'
import type { ReactNode } from 'react'
import './globals.css'

const sans = Instrument_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-instrument-sans', display: 'swap' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', variable: '--font-instrument-serif', display: 'swap' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-plex-mono', display: 'swap', preload: false })

export const metadata: Metadata = {
  title: { default: 'Orbital, the interface kit for AI agents that ask first', template: '%s' },
  description: 'Human approval, sources, costs and errors for AI agents, with five finished sites around them, in React code you own.',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
}

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-expression="meridian" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body className="orb">
        <a className="orb-skip" href="#main">Skip to the content</a>
        {children}
      </body>
    </html>
  )
}
