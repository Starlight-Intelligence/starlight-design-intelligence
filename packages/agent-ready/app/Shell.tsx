'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { type ReactNode, useEffect, useState } from 'react'
import { getAgent } from '@/kit/index'

declare global {
  interface Window { starlightAgent?: ReturnType<typeof getAgent> }
}

const PAGES = [['/buy', 'Buy'], ['/book', 'Book'], ['/account', 'Account']] as const

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname()
  const [look, setLook] = useState<'glass' | 'brand'>('glass')
  useEffect(() => {
    // Lets you try the bridge from the console, and lets the tests reach it.
    window.starlightAgent = getAgent()
    if (new URLSearchParams(location.search).get('look') === 'brand') setLook('brand')
  }, [])
  return (
    <div className="shell" data-look={look} data-scene={path === '/book' ? 'day' : undefined}>
      <header className="top">
        <Link href="/" className="mark">Agent-ready</Link>
        <nav aria-label="Journeys">{PAGES.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{name}</Link>)}</nav>
        <button type="button" onClick={() => setLook(look === 'glass' ? 'brand' : 'glass')}>{look === 'glass' ? 'Plain look' : 'Glass look'}</button>
      </header>
      <main>{children}</main>
    </div>
  )
}
