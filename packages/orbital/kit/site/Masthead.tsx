'use client'

import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@ui-sdk/react/dialog'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Orbit } from '../identity/Orbit'
import { ButtonLink } from '../ui/Button'

export type Place = { href: string; label: string }
type Props = { name: string; home: string; places: Place[]; action: Place; current?: string; mark?: ReactNode }

/** Clear at the top of a page, glass once the page is really passing behind it. */
export function Masthead({ name, home, places, action, current, mark }: Props) {
  const top = useRef<HTMLSpanElement>(null)
  const [over, setOver] = useState(false)
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setOver(!e!.isIntersecting))
    seen.observe(top.current!)
    return () => seen.disconnect()
  }, [])
  const list = places.map((p) => <li key={p.href}><a href={p.href} aria-current={p.href === current ? 'page' : undefined}>{p.label}</a></li>)
  return (
    <>
      <span ref={top} className="orb-masthead-top" aria-hidden="true" />
      <header className="orb-masthead" data-over={over || undefined}>
        <div className="orb-masthead-row">
          <a className="orb-masthead-name" href={home} aria-label={`${name}, home`}>
            {mark ?? <Orbit size={34} state="ready" label="" />}
            <span>{name}</span>
          </a>
          <div className="orb-masthead-end">
            <nav aria-label="Main"><ul>{list}</ul></nav>
            <ButtonLink href={action.href} size="small" tone={over ? 'action' : 'line'}>{action.label}</ButtonLink>
            <Dialog>
              <DialogTrigger className="orb-button orb-masthead-menu" data-tone="quiet" data-size="small">Menu</DialogTrigger>
              <DialogBackdrop className="orb-backdrop" />
              <DialogContent className="orb-sheet orb-glass">
                <div className="orb-sheet-top">
                  <DialogTitle className="orb-masthead-name">{name}</DialogTitle>
                  <DialogClose className="orb-button" data-tone="quiet" data-size="small">Close</DialogClose>
                </div>
                <ul className="orb-sheet-places">{list}</ul>
                <ButtonLink href={action.href}>{action.label}</ButtonLink>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>
    </>
  )
}
