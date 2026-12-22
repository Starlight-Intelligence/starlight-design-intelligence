'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function NavLinks({ items }: { items: { label: string; href: string }[] }) {
  const path = usePathname()
  return items.map((i) => <Link key={i.href} href={i.href} aria-current={path === i.href ? 'page' : undefined}>{i.label}</Link>)
}
