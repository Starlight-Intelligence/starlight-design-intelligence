'use client'
import { AgentDock } from '@/app/AgentDock'
import { currency, MAX_SEATS, plans, settings } from '@/app/catalog'
import { complete } from '@/app/complete'
import { Account } from '@/kit/index'

export function Demo() {
  return (
    <>
      <Account plans={plans} currency={currency} saved={settings} maxSeats={MAX_SEATS} onComplete={complete} onClose={async () => {}} />
      <AgentDock request="Move us to Studio with four seats." moves={() => [
        { say: 'Picks the Studio plan.', step: { ref: 'Plan', action: 'setValue', args: ['studio'] } },
        { say: 'Sets the seats to 4.', step: { ref: 'Seats', action: 'setValue', args: [4] } },
        { say: 'Presses Save changes, and has to wait for you.', step: { ref: 'Save changes', action: 'press' } },
      ]} />
    </>
  )
}
