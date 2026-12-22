import type { Metadata } from 'next'
import { author, bios, books } from '@/content/author'
import { Cover } from '@/kit/book/cover'
import { Signup } from '@/kit/form/signup'
import { AssetShelf, CopyBlock, FactSheet } from '@/kit/press/press-kit'

export const metadata: Metadata = { title: 'Press and booksellers' }

export default function Press() {
  const next = books[2]!
  return (
    <>
      <div className="wrap section">
        <div className="head"><h1>Everything you need, without an email</h1><p className="lede">Copy it, download it, print it. If something is missing, write to press@example.com and a person will answer.</p></div>
        <div className="split">
          <div><CopyBlock title="Short biography" text={bios.short} /><CopyBlock title="Long biography" text={bios.long} /><CopyBlock title="The series in a breath" text="Three hundred years ago a country with a flood hung its ocean in the sky. The Tidewright Books follow the apprentice who hears it slip." /></div>
          <div className="stack"><h2>{next.title}</h2><div style={{ width: '11rem' }}><Cover {...next} sizes="180px" /></div>
            <div className="wide"><FactSheet facts={[['Out', next.when], ['Pages', String(next.pages)], ['Series', author.series], ['Formats', 'Hardback, ebook, audiobook'], ['Contact', 'press@example.com']]} /></div></div>
        </div>
      </div>
      <section className="section band"><div className="wrap"><div className="head"><h2>Pictures</h2></div><AssetShelf assets={[{ src: '/art/isle.webp', name: 'The high city', width: 450, height: 717 }, { src: '/art/gate-castle.webp', name: 'The arch', width: 722, height: 1088 }]} /></div></section>
      <section className="section" id="advance"><div className="wrap split">
        <div className="stack"><h2>Read it before everyone else</h2><p>Advance copies go to people who tell other people about books. Follower counts are not on the form.</p></div>
        <Signup title="Ask for an advance copy" promise="We read every application and answer within two weeks, including when the answer is no." action="Send my application" done="Your application arrived" consent="Use these details to answer my application, and for nothing else." extras={[{ name: 'where', label: 'Where do you talk about books?', type: 'text', required: true }, { name: 'format', label: 'Which format suits you?', type: 'select', options: ['Printed proof', 'Ebook', 'Audiobook'], required: true }, { name: 'last', label: 'The last book you pressed on a friend', type: 'textarea' }]} />
      </div></section>
    </>
  )
}
