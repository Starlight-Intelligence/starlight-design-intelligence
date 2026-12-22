'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { ACTION, PLACES, VOICES, type VoiceId } from '../content/orbital'
import { LightPass } from '../kit/identity/LightPass'
import { Masthead } from '../kit/site/Masthead'
import { ButtonLink } from '../kit/ui/Button'
import { Signature } from './Signature'
import { VoicePicker } from './VoicePicker'

type Art = (typeof VOICES)[number]['art']
const set = ({ src, sizes }: Art) => sizes.map((w) => `${src}-${w}.webp ${w}w`).join(', ')
const SIZES = '(width < 56rem) 100vw, 60vw'

const ready = new Map<string, Promise<unknown>>()
/** The next picture has to be there before the light arrives, or it would uncover an empty wall. */
function fetchArt(art: Art) {
  if (!ready.has(art.src)) {
    const image = new Image()
    image.sizes = SIZES
    image.srcset = set(art)
    ready.set(art.src, image.decode().catch(() => ready.delete(art.src)))
  }
  return ready.get(art.src)
}

/** The first screen is the argument: choose a voice and the whole page changes hands under one pass of light. */
export function Voices({ children }: { children: ReactNode }) {
  const [voice, setVoice] = useState<VoiceId>('meridian')
  const [moved, setMoved] = useState(false)
  const turn = useRef(0)
  const now = VOICES.find((v) => v.id === voice)!
  const near = () => { for (const v of VOICES) void fetchArt(v.art) }

  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute('content', now.ground) }, [now])

  const pick = async (next: VoiceId) => {
    const swap = () => { setVoice(next); setMoved(true) }
    if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) { swap(); return }
    const mine = ++turn.current
    await Promise.race([fetchArt(VOICES.find((v) => v.id === next)!.art), new Promise((go) => setTimeout(go, 700))])
    if (mine !== turn.current) return
    const root = document.documentElement
    root.dataset.sweep = ''
    document.startViewTransition(() => flushSync(swap)).finished.finally(() => { if (mine === turn.current) delete root.dataset.sweep })
  }

  const picture = { src: `${now.art.src}-${now.art.sizes[1]}.webp`, srcSet: set(now.art), sizes: SIZES, width: now.art.width, height: now.art.height, alt: '' }
  return (
    <div className="orb-page" data-expression={voice}>
      <Masthead name="Orbital" home="/" places={PLACES} action={ACTION} mark={<Signature />} />
      <main id="main">
        <section className="orb-voices">
          <div className="orb-voices-art">
            {moved ? <img key={voice} {...picture} /> : <LightPass fetchPriority="high" {...picture} />}
          </div>
          <div className="orb-voices-words">
            <h1 className="orb-display">The design kit for companies run with agents</h1>
            <p className="orb-lead">Orbital gives you one visual language in three voices, an approval that holds only for the exact words you read, and five finished sites to start from.</p>
            <div className="orb-voices-pick">
              <VoicePicker voice={voice} onPick={pick} onNear={near} />
              <p className="orb-note" role="status">{now.full}. {now.use}</p>
            </div>
            <div className="orb-row">
              <ButtonLink href="#sites">See the five sites</ButtonLink>
              <ButtonLink href={ACTION.href} tone="line">{ACTION.label}</ButtonLink>
            </div>
          </div>
        </section>
        {children}
      </main>
    </div>
  )
}
