import type { Metadata, Viewport } from 'next'
import { Instrument_Sans } from 'next/font/google'
import type { ReactNode } from 'react'
import './globals.css'
import '@/components/agent-ready/agent-ready.css'
import { Shell } from './Shell'

const sans = Instrument_Sans({ subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Agent-ready journeys', template: '%s, agent-ready journeys' },
  description: 'Buy, book and account pages an AI agent can operate, with a person’s approval locked to one exact request.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0b1433' }

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className={sans.className}><Shell>{children}</Shell></body></html>
}
