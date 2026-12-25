'use client'

import { useState } from 'react'
import { needed, read } from '../../../kit/launch/reading'
import { Split } from '../../../kit/launch/Split'

const SIZE = needed(0.038, 0.2)
const show = (n: number) => n.toLocaleString('en-IE')

export default function Demo() {
  const [days, setDays] = useState(3)
  const visitors = days * 700
  const now = read({ visitors, joined: Math.round(visitors * 0.038) }, { visitors, joined: Math.round(visitors * 0.047) }, SIZE)
  return (
    <div className="orb-hand">
      <p className="orb-title"><Split id="sample" a="The first way to say it" b="The second way to say it" /></p>
      <p className="orb-note">Add ?split-sample=b to the address to see the other one.</p>
      <div className="orb-field"><label htmlFor="days">Day {days} of a made-up test, {show(visitors)} visitors each</label><input id="days" type="range" min={1} max={20} value={days} onChange={(e) => setDays(Number(e.target.value))} /></div>
      <p role="status">{now.say === 'too early' ? `Too early to say. Each version needs ${show(now.needed)} visitors, so ${show(now.missing)} are missing.` : now.say === 'no clear difference' ? 'Enough visitors, and no clear difference.' : `Version ${now.say.toUpperCase()} did better. A gap this large turns up by luck ${(now.chance * 100).toFixed(1)} times in a hundred.`}</p>
    </div>
  )
}
