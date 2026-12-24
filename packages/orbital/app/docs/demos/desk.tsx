'use client'

import { LEASE } from '../../../content/lease'
import { Desk } from '../../../kit/ax/Desk'
import { scripted } from '../../../kit/ax/scripted'
import { useRun, useRuntime } from '../../../kit/ax/use-run'

export default function Demo() {
  const runtime = useRuntime(() => scripted(LEASE, { ahead: 5 }))
  return <Desk run={useRun(runtime)} runtime={runtime} />
}
