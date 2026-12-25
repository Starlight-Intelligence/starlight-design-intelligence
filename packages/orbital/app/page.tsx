import type { Metadata, Viewport } from 'next'
import { ACTION, ASKED, COUNTS, HOLDS, LIST, OPEN, PLACES, SITES, TERMS } from '../content/orbital'
import { Funnel } from '../kit/launch/Funnel'
import { Waitlist } from '../kit/launch/Waitlist'
import { LightPass } from '../kit/identity/LightPass'
import { Orbit } from '../kit/identity/Orbit'
import { Footer } from '../kit/site/Footer'
import { Masthead } from '../kit/site/Masthead'
import { Questions } from '../kit/site/Questions'
import { ButtonLink } from '../kit/ui/Button'
import { Clip } from './Clip'
import { Fit } from './Fit'
import { Hero } from './Hero'
import { Looks } from './Looks'
import { Seal } from './Seal'
import { Signature } from './Signature'
import { Wall } from './Wall'
import { YourName } from './YourName'

export const metadata: Metadata = {
  title: 'Orbital, the interface kit for AI agents that ask first',
  description: 'Human approval, sources, costs and errors for AI agents, already designed and tested. Five finished sites around them, in React code you own.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover', themeColor: '#04070e' }

/** Each site stands in its own light, so the page changes colour as people walk past them. */
const ROOMS = [
  { site: 'company', look: 'meridian', shape: 'wide' },
  { site: 'private', look: 'porcelain', shape: 'left' },
  { site: 'founder', look: 'first-light', shape: 'right' },
  { site: 'workspace', look: 'meridian', shape: 'wide' },
  { site: 'docs', look: 'porcelain', shape: 'left' },
] as const

export default function Storefront() {
  return (
    <>
      <Masthead name="Orbital" home="/" places={PLACES} action={ACTION} mark={<Signature />} />
      <main id="main">
        <Hero />

        <section id="yes" className="orb-section orb-frame orb-yes" data-expression="porcelain" data-reach="approval">
          <h2 className="orb-display" data-at="wide">Change one word and your yes is gone</h2>
          <p className="orb-lead">Approve this letter. Then change anything in it.</p>
          <div data-try="approval"><Seal /></div>
          <ul className="orb-holds">
            {HOLDS.map((h) => (
              <li key={h.say}>
                <Orbit state={h.state} size={132} label="" />
                <h3 className="orb-title">{h.say}</h3>
                <p className="orb-text">{h.how}</p>
              </li>
            ))}
          </ul>
        </section>

        <Looks />

        <section id="sites" aria-labelledby="sites-title" data-reach="sites">
          <div className="orb-section orb-frame orb-sites-head">
            <h2 id="sites-title" className="orb-display" data-at="wide">Five sites, finished to the last word</h2>
            <ul className="orb-sites-index">{ROOMS.map(({ site }) => <li key={site}><a href={SITES[site].href}>{SITES[site].name}</a></li>)}</ul>
          </div>
          {ROOMS.map(({ site, look, shape }) => {
            const s = SITES[site]
            return (
              <div key={site} className="orb-room" data-expression={look} data-shape={shape}>
                <Clip site={site} />
                <div className="orb-room-words">
                  <h3 className="orb-head">{s.title}</h3>
                  <p className="orb-lead">{s.text}</p>
                  <ButtonLink href={s.href} tone="line">{s.open}</ButtonLink>
                </div>
              </div>
            )
          })}
        </section>

        <Wall />
        <Fit />

        <section id="box" className="orb-section orb-frame orb-tone">
          <h2 className="orb-head" data-at="wide">What comes with it, and what does not</h2>
          <div className="orb-columns">
            {TERMS.map((t) => (
              <div key={t.title}>
                <h3 className="orb-title">{t.title}</h3>
                <ul>{t.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">Before you ask</h2>
          <div data-at="after"><Questions items={ASKED} /></div>
        </section>

        <YourName />

        {OPEN && (
          <section id="list" className="orb-section orb-frame orb-tone" data-reach="list">
            <div data-at="before">
              <h2 className="orb-head">Know when it opens</h2>
              <p className="orb-lead orb-under">Leave your address. After that you can say what you would pay, which helps us set the price.</p>
            </div>
            <div data-at="after"><Waitlist productId="orbital" product="Orbital" endpoint={LIST.endpoint} privacy={{ href: LIST.privacy!, label: 'What we do with your address' }} /></div>
          </section>
        )}

        <section className="orb-maker orb-frame">
          <div data-at="before">
            <h2 className="orb-title">Made by Starlight Intelligence</h2>
            <p className="orb-text">The four-pointed star is our own mark and stays with us. Everything else on this page is for you.</p>
          </div>
          <div data-at="after"><LightPass src="/orbital/art/midnight-1254.webp" width={1254} height={1254} alt="The Starlight mark in dark glass: a four-pointed star, a blue ring around it, and a pearl on the ring." loading="lazy" /></div>
        </section>
      </main>
      <Footer name="Orbital" groups={[
        { title: 'Sites', places: [{ href: '/company/', label: 'Company' }, { href: '/workspace/', label: 'Workspace' }, { href: '/private/', label: 'Private office' }, { href: '/founder/', label: 'Founder' }] },
        { title: 'Kit', places: [{ href: '/docs/', label: 'Docs' }, { href: '/r/parts.json', label: 'Parts list' }, { href: '/llms.txt', label: 'Rules for agents' }] },
      ]}>
        <p>{COUNTS ? 'This page counts how many people reach each part. It sets no cookies, and it cannot tell who you are.' : 'This page sets no cookies and collects nothing.'}{OPEN && ' It stores your address only if you join the list.'}</p>
        <Funnel endpoint={COUNTS} />
      </Footer>
    </>
  )
}
