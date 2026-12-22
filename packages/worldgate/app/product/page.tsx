import Image from 'next/image'
import { JsonLd } from '@/app/ui/json-ld'
import { duties, night, product, questions } from '@/content/product'
import { AgentDemo } from '@/kit/agent/agent-demo'
import { Signup } from '@/kit/form/signup'
import { Mandate } from '@/kit/product/mandate'
import { RunLog } from '@/kit/product/run-log'

export default function ProductHome() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: product.name, description: product.about, applicationCategory: 'DeveloperApplication' }} />
      <section className="watch">
        <div className="wrap inner">
          <div className="stack"><h1>{product.line}</h1><p className="lede">{product.about}</p><div className="wg-actions"><a className="wg-button" href="#start">Try it for a month</a><a className="wg-button" data-kind="quiet" href="#night">Read one night’s work</a></div></div>
          <Image src="/art/sentinel.webp" alt="A tall white and gold sentinel robot, standing guard" width={989} height={1311} priority sizes="(max-width: 900px) 100vw, 42vw" />
        </div>
      </section>
      <section className="section" id="night"><div className="wrap"><div className="head"><h2>One night, start to finish</h2><p className="lede">A sample night: two problems, one question for a person, and one thing it chose to leave alone.</p></div><RunLog title="Tuesday to Wednesday" summary="Seven steps. One person woken, for four minutes." steps={night} /></div></section>
      <section className="section band" id="mandate"><div className="wrap"><div className="head"><h2>You decide how far it goes</h2><p className="lede">Set each duty once. The dark panel reads your choices back, so there is no doubt about what you agreed to.</p></div><Mandate agent={product.name} duties={duties} /></div></section>
      <section className="section"><div className="wrap split">
        <div className="stack"><h2>Let your own assistant fill it in</h2><p>Your AI can prepare the mandate on this page. The duty that deletes data has no switch for it to press.</p></div>
        <AgentDemo asker="A visitor" changes="It will change two of the choices above. You can put them back." request="Set this up so it never adds machines, but may roll back on its own." moves={[
          { say: 'Sets Add more machines to Never.', step: { ref: 'Add more machines', action: 'setValue', args: ['never'] } },
          { say: 'Sets Roll back a release to Go ahead.', step: { ref: 'Roll back a release', action: 'setValue', args: ['alone'] } },
        ]} />
      </div></section>
      <section className="section band"><div className="wrap"><div className="head"><h2>Fair questions</h2></div><dl className="qa">{questions.map((q) => <div key={q.q}><dt>{q.q}</dt><dd>{q.a}</dd></div>)}</dl></div></section>
      <section className="section" id="start"><div className="wrap split">
        <div className="stack"><h2>Start with one bad service</h2><p>Give Wardline that service for a month and read what it writes.</p></div>
        <Signup title="Try it for a month" promise="We set it up with you in one call, and nothing is charged until you ask us to stay." action="Ask for a month" done="Your request arrived" consent="Email me about my trial." extras={[{ name: 'services', label: 'How many services do you run?', type: 'select', options: ['1 to 5', '6 to 30', 'More than 30'], required: true }]} />
      </div></section>
    </>
  )
}
