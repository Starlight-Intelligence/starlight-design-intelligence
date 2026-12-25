'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { say } from '../../kit/launch/count'
import { VOICES, type VoiceId } from '../../content/orbital'
import { Button } from '../../kit/ui/Button'
import { VoicePicker } from '../VoicePicker'

/** The part itself, running, in whichever look the reader picks. */
export function Stage({ children }: { children: ReactNode }) {
  const [voice, pick] = useState<VoiceId>('meridian')
  return (
    <div className="orb-demo" data-expression={voice}>
      <div className="orb-demo-bar">
        <VoicePicker voice={voice} onPick={pick} />
        <p className="orb-note">{VOICES.find((v) => v.id === voice)!.full}</p>
      </div>
      <div className="orb-demo-stage">{children}</div>
    </div>
  )
}

/** Code with a copy button. {HOST} becomes the address this page is served from. */
export function Code({ children, short, counts }: { children: string; short?: boolean; counts?: string }) {
  const [host, setHost] = useState('https://orbital.example')
  const [copied, setCopied] = useState(false)
  useEffect(() => setHost(location.origin), [])
  const text = children.replaceAll('{HOST}', host)
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    if (counts) say('copied', counts)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div className="orb-code" data-short={short || undefined}>
      <pre tabIndex={0} aria-label="Code"><code>{text}</code></pre>
      <Button tone="quiet" size="small" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy'}</Button>
    </div>
  )
}
