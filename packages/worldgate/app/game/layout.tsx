import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { game } from '@/content/game'
import { Shell } from '../ui/shell'

export const metadata: Metadata = { title: { default: 'Wyrmroot, a game by Nine Lanterns', template: '%s | Wyrmroot' }, description: game.about }

export default function GameLayout({ children }: { children: ReactNode }) {
  return (
    <Shell world="forest" name={game.name} home="/game" crest={game.crest} material="crystal" nav={game.nav} over
      footer={<div className="wrap"><p>{game.name} is made by {game.studio}, seven people and a horse.</p><nav aria-label="More"><a href="/game/press">Press kit</a><a href="/game#playtest">Playtest</a></nav></div>}>
      {children}
    </Shell>
  )
}
