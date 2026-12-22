import type { Metadata } from 'next'
import { ACTION, FOOTER, NAME, PLACES } from '../../../content/caldane'
import { Footer } from '../../../kit/site/Footer'
import { Masthead } from '../../../kit/site/Masthead'
import { Questions } from '../../../kit/site/Questions'
import { Price } from './Price'

export const metadata: Metadata = {
  title: 'What a Caldane desk costs',
  description: 'One price for the desk and one for the questions you ask. Work it out before you talk to anyone.',
}

const ASKED = [
  { q: 'What if a question costs more than expected?', a: 'It cannot pass the limit you set for it. The desk stops at the limit, keeps what it has, and asks whether you want to go on.' },
  { q: 'Do we pay when the second reader finds a mistake?', a: 'You pay for the work once. If the check sends it back, doing it again is on us.' },
  { q: 'Which models do you use, and can we choose?', a: 'The agreement names every provider that may see your files. You can strike one out, and the desk will tell you what it can no longer do.' },
  { q: 'What happens when we leave?', a: 'You take your notes, letters and receipts with you in plain files. The rest is deleted within a day and you receive a list of what was removed.' },
]

export default function Pricing() {
  return (
    <>
      <Masthead name={NAME} home="/company/" places={PLACES} action={ACTION} current="/company/pricing/" />
      <main id="main">
        <section className="orb-first orb-frame">
          <h1 className="orb-display" data-at="wide">You pay for the desk, and for the questions you ask</h1>
          <Price />
        </section>
        <section className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">Asked before signing</h2>
          <div data-at="after"><Questions items={ASKED} /></div>
        </section>
      </main>
      <Footer name={NAME} groups={FOOTER}><p>These are sample prices for an example company. Nothing here is for sale.</p></Footer>
    </>
  )
}
