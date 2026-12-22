import type { Metadata } from 'next'
import { game } from '@/content/game'
import { Signup } from '@/kit/form/signup'
import { AssetShelf, CopyBlock, FactSheet } from '@/kit/press/press-kit'

export const metadata: Metadata = { title: 'Press kit' }

export default function GamePress() {
  return (
    <div className="wrap section" style={{ paddingTop: '8rem' }}>
      <div className="head"><h1>Press kit</h1><p className="lede">Stream it, film it, put it in a video that earns money. You do not need to ask.</p></div>
      <div className="split">
        <FactSheet facts={[['Game', game.name], ['Studio', `${game.studio}, Ghent`], ['Out', 'Late 2027'], ['On', 'PC'], ['Players', 'One to four, together online or in one house'], ['Length', 'About twenty hours, then as long as you like'], ['Contact', 'press@example.com']]} />
        <div><CopyBlock title="In one line" text="A co-operative survival game where the forest grows back every night, except where you have carried a light." /><CopyBlock title="In a paragraph" text={`${game.about} By day you gather oil and open paths. By night you choose what to keep. Four characters, one small horse, and wyrms that can be talked to.`} /></div>
      </div>
      <section className="section"><div className="head"><h2>Stills</h2></div><AssetShelf assets={[{ src: '/art/grove.webp', name: 'The grove', width: 356, height: 771 }, { src: '/art/cast-oracle.webp', name: 'Ione', width: 460, height: 1122 }, { src: '/art/cast-knight.webp', name: 'Hollow Nine', width: 638, height: 1305 }, { src: '/art/cast-lynx.webp', name: 'Glint', width: 544, height: 707 }]} /></section>
      <div className="split"><div className="stack"><h2>Ask for a key</h2><p>For press, streamers and people who run a game night at a library.</p></div>
        <Signup title="Key request" promise="We check each one by hand, so it can take three days." action="Request a key" done="Your request arrived" consent="Use these details to answer my request." extras={[{ name: 'outlet', label: 'Where would you cover it?', required: true }, { name: 'link', label: 'A link to something you made', type: 'url', required: true }]} /></div>
    </div>
  )
}
