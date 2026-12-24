import { Orbit } from '../../../kit/identity/Orbit'

export default function Demo() {
  return (
    <ul className="orb-states">
      <li><Orbit state="ready" label="" /> Ready</li>
      <li><Orbit state="working" label="" /> Working, for as long as it takes</li>
      <li><Orbit state="working" progress={0.6} label="24 of 40 pages read" /> 24 of 40 pages read</li>
      <li><Orbit state="needs-you" label="" /> Waiting for you</li>
      <li><Orbit state="checking" label="" /> Being checked by someone else</li>
      <li><Orbit state="verified" label="" /> Done, and checked</li>
      <li><Orbit state="paused" label="" /> Paused</li>
      <li><Orbit state="interrupted" label="" /> Connection lost</li>
    </ul>
  )
}
