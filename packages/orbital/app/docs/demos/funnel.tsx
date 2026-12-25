'use client'

import { useCallback, useState } from 'react'
import { Funnel } from '../../../kit/launch/Funnel'
import { say, type Said } from '../../../kit/launch/count'
import { Button } from '../../../kit/ui/Button'

const WORDS = { seen: 'Opened the page', reached: 'Got to', tried: 'Used', copied: 'Copied', joined: 'Joined', priced: 'Named a price for' }

export default function Demo() {
  const [heard, setHeard] = useState<Said[]>([])
  const hear = useCallback((said: Said) => setHeard((now) => (now.some((s) => s.name === said.name && s.place === said.place) ? now : [...now, said])), [])
  return (
    <div className="orb-hand" data-reach="this-demo">
      <Funnel onSaid={hear} />
      <div className="orb-row"><Button data-try="a-button">Use something</Button><Button tone="line" onClick={() => say('copied', 'a-part')}>Copy something</Button></div>
      <div aria-live="polite">
        <p className="orb-note">All that would be sent. This page sends none of it.</p>
        <ol className="orb-steps">{heard.map((s) => <li key={s.name + s.place} data-state="done"><p className="orb-steps-title">{WORDS[s.name]} {s.place.replaceAll('-', ' ')}</p></li>)}</ol>
      </div>
    </div>
  )
}
