import type { Metadata, Viewport } from 'next'
import { HOLDS, SITES, TERMS } from '../content/orbital'
import parts from '../kit/parts.json'
import { Footer } from '../kit/site/Footer'
import { Picture } from '../kit/site/Picture'
import { ButtonLink } from '../kit/ui/Button'
import { Seal } from './Seal'
import { Shot } from './Shot'
import { Voices } from './Voices'

export const metadata: Metadata = {
  title: 'Orbital, the design kit for companies run with agents',
  description: 'One visual language in three voices, an approval that holds only for the exact words you read, and five finished sites to start from.',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 5, viewportFit: 'cover', themeColor: '#04070e' }

const groups = [...new Set(parts.map((p) => p.group))]
const Words = ({ site }: { site: keyof typeof SITES }) => {
  const s = SITES[site]
  return (
    <div className="orb-site-words">
      <h3 className="orb-title">{s.title}</h3>
      <p className="orb-text">{s.text}</p>
      <ButtonLink href={s.href} tone="line" size="small">{s.open}</ButtonLink>
    </div>
  )
}

export default function Storefront() {
  return (
    <Voices>
      <section id="sites" className="orb-section orb-frame orb-sites">
        <h2 className="orb-head" data-at="before">Five finished sites to start from</h2>
        <p className="orb-lead" data-at="after">Each one is complete, down to the words, the phone layout and the moment something goes wrong.</p>
        <div className="orb-site" data-at="full" data-shape="wide"><Shot site="company" /><Words site="company" /></div>
        <div className="orb-site" data-at="full" data-shape="edge"><Words site="workspace" /><Shot site="workspace" /></div>
        <div className="orb-site" data-shape="pair">
          <div><Shot site="private" phone /><Words site="private" /></div>
          <div><Shot site="founder" phone /><Words site="founder" /></div>
        </div>
        <div className="orb-site" data-at="full" data-shape="edge"><Words site="docs" /><Shot site="docs" /></div>
      </section>

      <section id="yes" className="orb-section orb-frame orb-tone">
        <div data-at="before">
          <h2 className="orb-head">A yes for exact words</h2>
          <p className="orb-lead">Most approval buttons approve a moment. This one is tied to a fingerprint of the text, the recipient and the amount. Approve the letter, then change anything in it.</p>
        </div>
        <div data-at="after"><Seal /></div>
        <dl className="orb-holds">
          {HOLDS.map((h) => <div key={h.say}><dt className="orb-title">{h.say}</dt><dd className="orb-text">{h.how}</dd></div>)}
        </dl>
      </section>

      <section id="box" className="orb-section orb-frame">
        <h2 className="orb-head" data-at="before">What is in the box</h2>
        <dl className="orb-now orb-box" data-at="after">
          {groups.map((g) => (
            <div key={g}>
              <dt>{g}</dt>
              <dd>
                <ul>{parts.filter((p) => p.group === g).map((p) => <li key={p.name}><a href={`/docs/${p.name}/`}>{p.title}</a></li>)}</ul>
              </dd>
            </div>
          ))}
          <div><dt>Foundations</dt><dd>Three voices from one file, written out for CSS, for Tailwind and for Figma. Every colour pair is measured for contrast in a test.</dd></div>
          <div><dt>For coding agents</dt><dd>An <a href="/r/registry.json">installable registry</a>, a <a href="/r/parts.json">parts list</a> that says when to leave each part out, and a <a href="/llms.txt">page of rules</a>.</dd></div>
        </dl>
        <div className="orb-columns">
          {TERMS.map((t) => (
            <div key={t.title}>
              <h3 className="orb-title">{t.title}</h3>
              <ul>{t.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="orb-close" data-expression="meridian">
        <Picture src="/orbital/art/ribbon" alt="" className="orb-close-art" />
        <div className="orb-close-words">
          <h2 className="orb-display">Try all of it before anyone asks for money</h2>
          <p className="orb-lead">Orbital is not on sale yet. Starlight is still deciding the licence and the price. Until then, every page and every part is open for you to judge.</p>
          <ButtonLink href="/docs/">Read the docs</ButtonLink>
        </div>
      </section>
      <Footer name="Orbital" groups={[
        { title: 'Sites', places: [{ href: '/company/', label: 'Company' }, { href: '/workspace/', label: 'Workspace' }, { href: '/private/', label: 'Private office' }, { href: '/founder/', label: 'Founder' }] },
        { title: 'Kit', places: [{ href: '/docs/', label: 'Docs' }, { href: '/r/parts.json', label: 'Parts list' }, { href: '/llms.txt', label: 'Rules for agents' }] },
      ]}>
        <p>Made by Starlight Intelligence. The four-pointed star is Starlight’s own mark and is not part of the kit. This page sets no cookies and collects nothing.</p>
      </Footer>
    </Voices>
  )
}
