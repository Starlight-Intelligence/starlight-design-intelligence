import type { Metadata } from 'next'
import parts from '../../../kit/parts.json'

type Props = { params: Promise<{ part: string }> }

export const dynamicParams = false
export const metadata: Metadata = { title: 'An Orbital part, running', robots: { index: false } }
export const generateStaticParams = () => parts.filter((p) => p.alone).map((p) => ({ part: p.name }))

/** Some parts fill a window. The docs show them in one of their own, and this is what it holds. */
export default async function Alone({ params }: Props) {
  const { part } = await params
  const { default: Demo } = await import(`../../docs/demos/${part}.tsx`)
  return <main id="main"><Demo /></main>
}
