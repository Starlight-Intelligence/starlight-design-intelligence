import type { Metadata } from 'next'
import { Demo } from './Demo'

export const metadata: Metadata = { title: 'Buy', description: 'A product page an agent can order from, once a person approves.' }

export default async function Page({ searchParams }: { searchParams: Promise<{ stock?: string }> }) {
  return <Demo soldOut={(await searchParams).stock === '0'} />
}
