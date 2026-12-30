'use client'

import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from '@ui-sdk/react/slider'
import { useState } from 'react'
import { LEASE } from '../../../content/lease'
import { describe, emptyRun, reduce, standing, type RunEvent } from '../../../kit/ax/contracts'
import { RunHead } from '../../../kit/ax/RunHead'
import { still } from '../../../kit/ax/scripted'

const EVENTS: RunEvent[] = [{ type: 'begin', question: LEASE.question }, ...LEASE.beats.flatMap((b) => b.events)]

/** A run is a list of events. Take any part of the list and you have the screen as it was at that moment. */
export default function Demo() {
  const [n, setN] = useState(18)
  const run = EVENTS.slice(0, n).reduce(reduce, emptyRun('replay', LEASE.parties, LEASE.limit))
  return (
    <div className="orb-hand">
      <RunHead run={run} runtime={still([], LEASE.parties, LEASE.limit)} />
      <Slider value={n} min={0} max={EVENTS.length} step={1} onValueChange={(v: number | number[]) => setN(Array.isArray(v) ? v[0]! : v)}>
        <SliderControl className="orb-slider">
          <SliderTrack className="orb-slider-track"><SliderIndicator className="orb-slider-fill" /><SliderThumb className="orb-slider-thumb" aria-label="Events played" /></SliderTrack>
        </SliderControl>
      </Slider>
      <dl className="orb-lines orb-figures">
        <div><dt>Events</dt><dd>{n} of {EVENTS.length}</dd></div>
        <div><dt>describe()</dt><dd>{describe(run)}</dd></div>
        <div><dt>standing()</dt><dd>{standing(run)}</dd></div>
        <div><dt>Claims</dt><dd>{run.claims.length}, resting on {run.sources.length} passages</dd></div>
      </dl>
    </div>
  )
}
