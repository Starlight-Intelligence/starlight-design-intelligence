import type { Metadata } from 'next'
import { blueprints } from '@/content/blueprint'
import { KitShell } from '../ui/kit-shell'
import { Planner } from './planner'

export const metadata: Metadata = { title: 'Launch plans | Worldgate', description: 'What to sell, which page does which job, and what to do each week. For authors, studios and AI products.' }

export default function BlueprintPage() {
  return (
    <KitShell>
      <div className="wrap section">
        <div className="head"><h1>A website is half of a launch</h1><p className="lede">Here is the other half: what to offer, which page does which job, and what to do in which week. Ticks are saved in this browser.</p></div>
        <Planner plans={blueprints} />
      </div>
    </KitShell>
  )
}
