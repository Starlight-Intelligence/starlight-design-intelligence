import type { Metadata } from 'next'
import { ACTION, FOOTER, NAME, PLACES } from '../../../content/caldane'
import { Footer } from '../../../kit/site/Footer'
import { Masthead } from '../../../kit/site/Masthead'
import { Write } from '../../../kit/site/Write'

export const metadata: Metadata = {
  title: 'Ask Caldane one question',
  description: 'Send one question and what you have on it. You see the first answer before you decide.',
}

const NEXT = [
  { name: 'We read it the same day', text: 'A person does, and tells you if we are the wrong people for it.' },
  { name: 'We set it up together', text: 'Half an hour. You choose the files it may open and the most it may spend.' },
  { name: 'You see the first answer', text: 'With its sources and its check. Then you decide whether to go on.' },
]

export default function Contact() {
  return (
    <>
      <Masthead name={NAME} home="/company/" places={PLACES} action={ACTION} current="/company/contact/" />
      <main id="main">
        <section className="orb-first orb-frame">
          <div data-at="before">
            <h1 className="orb-display orb-first-small">Ask us one question</h1>
            <p className="orb-lead">The one you keep putting off is usually the right one.</p>
          </div>
          <div data-at="after">
            <Write
              fields={[
                { name: 'question', label: 'What do you want to know?', long: true, hint: 'One question is enough. Leave out anything you would not put in an email.' },
                { name: 'files', label: 'What do you have on it?', hint: 'For example: a lease, three years of invoices, two letters.', optional: true },
                { name: 'name', label: 'Your name', autoComplete: 'name' },
                { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
              ]}
              action="Send the question"
              confirm="Send this question to Caldane"
            />
          </div>
        </section>
        <section className="orb-section orb-frame">
          <h2 className="orb-head" data-at="before">What happens next</h2>
          <ol className="orb-now" data-at="after">
            {NEXT.map((n) => <li key={n.name}><h3>{n.name}</h3><p>{n.text}</p></li>)}
          </ol>
        </section>
      </main>
      <Footer name={NAME} groups={FOOTER}><p>Caldane is an example company. This form keeps nothing and sends nothing.</p></Footer>
    </>
  )
}
