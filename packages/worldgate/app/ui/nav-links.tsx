'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { MouseEvent } from 'react'

// The layout stays mounted between pages, so an open phone menu has to be closed by hand.
const close = (e: MouseEvent<HTMLElement>) => { const menu = e.currentTarget.closest<HTMLElement>('nav:popover-open'); menu?.hidePopover() }

export function NavLinks({ items }: { items: { label: string; href: string }[] }) {
  const path = usePathname()
  return items.map((i) => <Link key={i.href} href={i.href} onClick={close} aria-current={path === i.href ? 'page' : undefined}>{i.label}</Link>)
}
