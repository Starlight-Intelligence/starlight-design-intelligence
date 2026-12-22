import type { Metadata } from 'next'
import { Workspace } from './Workspace'

export const metadata: Metadata = {
  title: 'The Caldane workspace',
  description: 'Questions sorted by who has to act, answers that open to their source, and decisions that come to the front.',
}

export default function Page() {
  return <Workspace />
}
