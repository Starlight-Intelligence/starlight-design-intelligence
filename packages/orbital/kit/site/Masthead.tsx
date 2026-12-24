'use client'

import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@ui-sdk/react/dialog'
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Orbit } from '../identity/Orbit'
import { ButtonLink } from '../ui/Button'

export type Place = { href: string; label: string }
type Props = { name: string; home: string; places: Place[]; action: Place; current?: string; mark?: ReactNode }

/** Clear at the top of a page, glass once the page is really passing behind it. */
export function Masthead({ name, home, places, action, current, mark }: Props) {
  const top = useRef<HTMLSpanElement>(null)
  const [over, setOver] = useState(false)
  const [open, setOpen] = useState(false)
  const [look, setLook] = useState<string>()
  const goal = useRef<string>(undefined)
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setOver(!e!.isIntersecting))
    seen.observe(top.current!)
    // The bar takes the look of the part of the page that is passing behind it, or the one that part asks for in `data-bar`.
    const under = new Set<HTMLElement>()
    const tell = () => { const room = [...under].at(-1); setLook(room?.dataset.bar || room?.dataset.expression) }
    const passing = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) under.add(e.target as HTMLElement); else under.delete(e.target as HTMLElement)
      tell()
    }, { rootMargin: '-4% 0px -95% 0px' })
    const asks = new MutationObserver(tell)
    for (const room of document.querySelectorAll<HTMLElement>('main :is([data-expression], [data-bar])')) {
      if (room.offsetWidth <= innerWidth * 0.9 || getComputedStyle(room).position === 'absolute') continue
      passing.observe(room)
      asks.observe(room, { attributeFilter: ['data-bar'] })
    }
    return () => { seen.disconnect(); passing.disconnect(); asks.disconnect() }
  }, [])
  // A place on this same page: close the sheet first, because the page behind it cannot move while it is open.
  const leave = (event: MouseEvent<HTMLElement>) => {
    const link = (event.target as Element).closest('a')
    if (!link?.hash || link.pathname !== location.pathname || !document.querySelector(link.hash)) return
    event.preventDefault()
    goal.current = link.hash
    setOpen(false)
  }
  const arrive = (still: boolean) => {
    const { current: hash } = goal
    if (still || !hash) return
    goal.current = undefined
    // What the link itself would have done: go there, and leave a step to come back to.
    if (location.hash === hash) document.querySelector(hash)?.scrollIntoView()
    else location.hash = hash
  }
  const list = places.map((p) => <li key={p.href}><a href={p.href} aria-current={p.href === current ? 'page' : undefined}>{p.label}</a></li>)
  return (
    <>
      <span ref={top} className="orb-masthead-top" aria-hidden="true" />
      <header className="orb-masthead" data-over={over || undefined} data-expression={look}>
        <div className="orb-masthead-row">
          <a className="orb-masthead-name" href={home} aria-label={`${name}, home`}>
            {mark ?? <Orbit size={34} state="ready" label="" />}
            <span>{name}</span>
          </a>
          <div className="orb-masthead-end">
            <nav aria-label="Main"><ul>{list}</ul></nav>
            <ButtonLink href={action.href} size="small" tone={over ? 'action' : 'line'}>{action.label}</ButtonLink>
            <Dialog open={open} onOpenChange={(next: boolean) => setOpen(next)} onOpenChangeComplete={arrive}>
              <DialogTrigger className="orb-button orb-masthead-menu" data-tone="quiet" data-size="small">Menu</DialogTrigger>
              <DialogBackdrop className="orb-backdrop" />
              <DialogContent className="orb-sheet orb-glass" onClick={leave}>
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
