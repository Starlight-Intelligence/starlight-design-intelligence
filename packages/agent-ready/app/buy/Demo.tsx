'use client'
import { AgentDock } from '@/app/AgentDock'
import { product } from '@/app/catalog'
import { complete } from '@/app/complete'
import { LampPicture } from '@/app/LampPicture'
import { Buy } from '@/components/agent-ready'

export function Demo({ soldOut }: { soldOut: boolean }) {
  return (
    <>
      <Buy product={soldOut ? { ...product, stock: 0 } : product} onComplete={complete} picture={(finish) => <LampPicture finish={finish} />} />
      <AgentDock request="Two smoke lamps, gift wrapped." moves={() => [
        { say: 'Sets the quantity to 2.', step: { ref: 'Quantity', action: 'setValue', args: [2] } },
        { say: 'Picks the smoke finish.', step: { ref: 'Finish', action: 'setValue', args: ['smoke'] } },
        { say: 'Turns on gift wrap.', step: { ref: 'Gift wrap', action: 'setChecked', args: [true] } },
        { say: 'Presses Place order, and has to wait for you.', step: { ref: 'Place order', action: 'press' } },
      ]} />
    </>
  )
}
