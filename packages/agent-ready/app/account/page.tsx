import type { Metadata } from 'next'
import { Demo } from './Demo'

export const metadata: Metadata = { title: 'Account', description: 'Plan settings an agent can change, once a person approves.' }

export default function Page() {
  return <Demo />
}
