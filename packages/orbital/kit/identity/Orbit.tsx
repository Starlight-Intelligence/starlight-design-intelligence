import type { CSSProperties } from 'react'

/**
 * A status instrument drawn on the geometry of the Orbital Glass signature.
 * It is not the logo and never replaces it.
 *
 * The centre is what a person asked for. The pearl is the agent. The first half of the
 * path runs behind the centre: work you do not have to watch. The second half passes in
 * front of it: the part that needs you. A second orbit means someone else checked it.
 */
export type OrbitState = 'ready' | 'working' | 'needs-you' | 'checking' | 'done' | 'verified' | 'paused' | 'interrupted' | 'failed' | 'stopped'

const BACK = 'M12 95 C18 79 58 52 95 39 C117 31 130 33 130 43'
const FRONT = 'M130 43 C130 57 93 86 55 101 C27 112 9 108 12 95'
const LOOP = 'M12 95 C18 79 58 52 95 39 C117 31 130 33 130 43 C130 57 93 86 55 101 C27 112 9 108 12 95'
const CENTRE = 'M64 8 C69 38 75 55 112 62 C75 68 70 84 64 114 C58 84 53 68 16 62 C53 55 59 38 64 8 Z'

const REST: Record<OrbitState, number> = { ready: 0, working: 0.25, 'needs-you': 0.74, checking: 0.9, done: 1, verified: 1, paused: 0.32, interrupted: 0.32, failed: 0.32, stopped: 0.32 }
const WORDS: Record<OrbitState, string> = {
  ready: 'Ready', working: 'Working', 'needs-you': 'Waiting for you', checking: 'Being checked', done: 'Done',
  verified: 'Done and checked', paused: 'Paused', interrupted: 'Connection lost', failed: 'Stopped by an error', stopped: 'Stopped by you',
}

export type OrbitProps = {
  state?: OrbitState
  /** 0 to 1 for measured work. Leave it out when the length is unknown and the pearl keeps moving instead. */
  progress?: number
  size?: number | string
  /** Said to people using a screen reader, for example "Reading 14 of 40 documents". Empty when words beside it say the same. */
  label?: string
  /** The shape in the middle. The star belongs to Starlight, so other brands pass "point" or their own path. */
  centre?: 'point' | 'star' | string
  className?: string
}

export function Orbit({ state = 'ready', progress, size = 96, label, centre = 'point', className }: OrbitProps) {
  const measured = typeof progress === 'number'
  const done = Math.min(1, Math.max(0, progress ?? 0))
  const at = state === 'working' && measured ? done * 0.5 : REST[state]
  const moving = state === 'working' && !measured
  const words = label ?? WORDS[state]
  // Lines and dots keep their weight on screen, whatever the size, so a small orbit still reads.
  const px = typeof size === 'number' ? size : 320
  const line = Math.min(6.5, Math.max(1.05, 227 / px))
  const path = centre === 'star' ? CENTRE : centre === 'point' ? null : centre
  return (
    <svg
      className={['orb-orbit', className].filter(Boolean).join(' ')}
      viewBox="0 0 142 128"
      style={{ width: size, '--stroke': line, '--at': at, '--loop': `path('${LOOP}')` } as CSSProperties}
      data-state={state}
      data-moving={moving || undefined}
      {...(label === '' ? { 'aria-hidden': true } : state === 'working' && measured
        ? { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(done * 100), 'aria-valuetext': words, 'aria-label': words }
        : { role: 'img', 'aria-label': words })}
    >
      <path className="orb-orbit-track" d={BACK} />
      <path className="orb-orbit-trail" d={BACK} pathLength={1} style={{ strokeDasharray: `${Math.min(1, at * 2)} 2` }} />
      {(state === 'checking' || state === 'verified') && <path className="orb-orbit-second" d={LOOP} pathLength={1} transform="matrix(-1 0 0 1 134 0)" />}
      {path ? <path className="orb-orbit-centre" d={path} /> : <circle className="orb-orbit-centre" cx="64" cy="66" r={Math.max(11, 510 / px)} />}
      <path className="orb-orbit-gap" d={FRONT} />
      <path className="orb-orbit-track" d={FRONT} />
      <path className="orb-orbit-trail" d={FRONT} pathLength={1} style={{ strokeDasharray: `${Math.max(0, at * 2 - 1)} 2` }} />
      <circle className="orb-orbit-pearl" r={Math.max(6.4, 380 / px)} />
    </svg>
  )
}
