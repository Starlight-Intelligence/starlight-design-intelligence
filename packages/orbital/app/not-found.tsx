import type { Metadata } from 'next'
import { Orbit } from '../kit/identity/Orbit'
import { ButtonLink } from '../kit/ui/Button'

export const metadata: Metadata = { title: 'Nothing at this address' }

export default function Lost() {
  return (
    <main id="main" className="orb-lost">
      <Orbit state="interrupted" size={120} label="" />
      <h1 className="orb-display">Nothing at this address</h1>
      <p className="orb-lead">The page may have moved, or the link was cut short on its way to you.</p>
      <ButtonLink href="/">Go to the start</ButtonLink>
    </main>
  )
}
