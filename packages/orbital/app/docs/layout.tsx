import type { Viewport } from 'next'
import type { ReactNode } from 'react'
import { PLACES } from '../../content/orbital'
import { Footer } from '../../kit/site/Footer'
import { Masthead } from '../../kit/site/Masthead'
import { Signature } from '../Signature'
import { List } from './List'

export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover', themeColor: '#04070e' }

export default function Docs({ children }: { children: ReactNode }) {
  return (
    <>
      <Masthead name="Orbital" home="/" places={PLACES} action={{ href: '/#sites', label: 'See the sites' }} current="/docs/" mark={<Signature />} />
      <div className="orb-docs">
        <List />
        <main id="main" className="orb-docs-body">{children}</main>
      </div>
      <Footer name="Orbital" groups={[
        { title: 'Sites', places: [{ href: '/company/', label: 'Company' }, { href: '/workspace/', label: 'Workspace' }, { href: '/private/', label: 'Private office' }, { href: '/founder/', label: 'Founder' }] },
        { title: 'For agents', places: [{ href: '/llms.txt', label: 'Rules' }, { href: '/r/parts.json', label: 'Parts list' }, { href: '/r/registry.json', label: 'Registry' }] },
      ]}>
        <p>Made by Starlight Intelligence. Not on sale yet.</p>
      </Footer>
    </>
  )
}
