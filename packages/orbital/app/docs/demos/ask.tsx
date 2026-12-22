'use client'

import { useState } from 'react'
import { FILES } from '../../../content/desk'
import { PARTIES, QUESTION } from '../../../content/lease'
import { Ask } from '../../../kit/ax/Ask'

export default function Demo() {
  const [said, say] = useState('')
  return (
    <>
      <Ask question={QUESTION} files={FILES} parties={PARTIES} limit={6} currency="EUR" onStart={({ files, limit }) => say(`Started with ${files.length} files and a limit of ${limit} euros.`)} />
      <p className="orb-note" role="status">{said}</p>
    </>
  )
}
