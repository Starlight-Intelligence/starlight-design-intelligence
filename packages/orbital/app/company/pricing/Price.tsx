'use client'

import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from '@ui-sdk/react/slider'
import { useState } from 'react'
import { money } from '../../../kit/ax/contracts'
import { ButtonLink } from '../../../kit/ui/Button'
import { ACTION } from '../../../content/caldane'

const DESK = 240
const INCLUDED = 30
const EACH = 3.4
const euro = (amount: number) => money({ amount, currency: 'EUR' })

/** The sum, out loud. Move it and every line changes, so nobody has to ask how the total came about. */
export function Price() {
  const [asked, setAsked] = useState(60)
  const extra = Math.max(0, asked - INCLUDED)
  return (
    <div className="orb-price">
      <div className="orb-price-ask">
        <p id="orb-asked" className="orb-title">Questions in a month</p>
        <p className="orb-price-figure orb-figures" aria-hidden="true">{asked}</p>
        <Slider value={asked} min={10} max={300} step={10} onValueChange={(v: number | number[]) => setAsked(Array.isArray(v) ? v[0]! : v)}>
          <SliderControl className="orb-slider">
            <SliderTrack className="orb-slider-track"><SliderIndicator className="orb-slider-fill" /><SliderThumb className="orb-slider-thumb" aria-labelledby="orb-asked" /></SliderTrack>
          </SliderControl>
        </Slider>
        <p className="orb-text">A question is one answer with its sources, its check and the letter or memo that goes with it. Follow-ups on the same question are free.</p>
      </div>
      <div className="orb-price-sum">
        <dl className="orb-lines orb-figures">
          <div><dt>One desk</dt><dd>{euro(DESK)}</dd></div>
          <div><dt>First {INCLUDED} questions</dt><dd>Included</dd></div>
          <div><dt>{extra} more at {euro(EACH)}</dt><dd>{euro(extra * EACH)}</dd></div>
          <div data-total=""><dt>A month</dt><dd><span role="status">{euro(DESK + extra * EACH)}</span></dd></div>
        </dl>
        <ButtonLink href={ACTION.href}>{ACTION.label}</ButtonLink>
        <p className="orb-note">Sample prices, before tax. A family or a principal can ask for <a href="/private/">a private desk</a>.</p>
      </div>
    </div>
  )
}
