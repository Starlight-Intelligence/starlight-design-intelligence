import type { Metadata } from 'next'
import { connection } from 'next/server'
import { venue } from '@/app/catalog'
import { Demo } from './Demo'

export const metadata: Metadata = { title: 'Book', description: 'A booking page an agent can use, once a person approves.' }

export default async function Page() {
  await connection()
  return <Demo venue={venue()} />
}
