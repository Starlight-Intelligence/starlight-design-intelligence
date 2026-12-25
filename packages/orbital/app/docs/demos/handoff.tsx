'use client'

import { BATON, RELAY } from '../../../content/release'
import { Handoff } from '../../../kit/ax/Handoff'

export default function Demo() {
  return <div className="orb-hand"><Handoff baton={RELAY} /><Handoff baton={BATON} onTake={() => {}} onReturn={(missing) => console.info('Tell the agent', missing)} /></div>
}
