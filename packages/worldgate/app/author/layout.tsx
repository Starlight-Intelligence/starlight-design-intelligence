import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { author } from '@/content/author'
import { Shell } from '../ui/shell'

export const metadata: Metadata = { title: { default: 'Odile Brandt, author of The Tidewright Books', template: '%s | Odile Brandt' }, description: 'Fantasy about debts, tides and stubborn apprentices.' }

export default function AuthorLayout({ children }: { children: ReactNode }) {
  return (
    <Shell world="castle" name={author.name} home="/author" crest={author.crest} material="obsidian" nav={author.nav}
      footer={<div className="wrap"><p>{author.series}, by {author.name}</p><nav aria-label="More"><a href="/author/press">For press and booksellers</a><a href="/author#letter">The letter</a></nav></div>}>
      {children}
    </Shell>
  )
}
