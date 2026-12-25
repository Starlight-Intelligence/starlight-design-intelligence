import type { Metadata } from 'next'
import { VOICES } from '../../content/orbital'
import parts from '../../kit/parts.json'
import tokens from '../../kit/tokens.json'
import { Find } from './Find'
import { Code } from './Stage'

export const metadata: Metadata = {
  title: 'Orbital docs',
  description: 'Add the styles, choose a look, connect your agents. Every part runs on its own page.',
}

const RULES = [
  { rule: 'One light', why: 'Every edge, shadow and tilt follows the same angle, 23.5 degrees. That is what makes the three looks one family.' },
  { rule: 'Glass only where something passes behind it', why: 'A menu over a moving page, a decision over a letter. Everywhere else the surface is solid, and small print on glass stays above 4.5 to 1.' },
  { rule: 'Colour means somebody is working or waiting', why: 'The pearl marks what is running, chosen or waiting for a person. It never decorates.' },
  { rule: 'The near side belongs to a person', why: 'On the orbit, work nobody has to watch runs behind the centre. What needs you crosses in front. A second orbit means someone else checked it.' },
  { rule: 'Nothing floats', why: 'Every column hangs on one line, forty parts from the left. Lists are ruled, and cards are the exception.' },
  { rule: 'One film a page', why: 'A page may open with a film, and a person can stop it. After that, things move because somebody scrolled or pressed something.' },
  { rule: 'Containers are cut, controls are round', why: 'You can tell what holds something from what does something without reading it.' },
  { rule: 'Say what is not known', why: 'Not found, unconfirmed, out of date and over the limit are normal states with their own words. They are drawn as carefully as success.' },
]

export default function Start() {
  return (
    <>
      <header>
        <h1 className="orb-head">Start with one part</h1>
        <p className="orb-lead">Orbital is code you copy into a React project. There is nothing to sign up for and nothing that calls home. Take the styles, add the parts you need, and leave the rest.</p>
      </header>

      <section id="find">
        <h2 className="orb-title">What do you need to do?</h2>
        <Find />
      </section>

      <section id="styles">
        <h2 className="orb-title">Add the styles once</h2>
        <Code short>{'npx shadcn@latest add {HOST}/r/styles.json'}</Code>
        <Code short>{"/* in your global stylesheet */\n@import '@ui-sdk/core/layer.css';\n@import '../components/orbital/styles/index.css';"}</Code>
        <p className="orb-text">Everything sits in cascade layers, so your own styles win without a fight. If you use Tailwind, import <code>tailwind.css</code> from the same folder and the colour names become utilities.</p>
      </section>

      <section>
        <h2 className="orb-title">Choose a look</h2>
        <Code short>{'<html data-expression="porcelain">\n  <body className="orb">'}</Code>
        <p className="orb-text">The attribute works on any element, so one page can change its look halfway. The sizes and the layout stay the same. The colours, the typeface and the pace change.</p>
        <div className="orb-swatches">
          {VOICES.map((v) => {
            const { color } = tokens.expression[v.id]
            return (
              <div key={v.id} data-expression={v.id}>
                <h3 className="orb-head">{v.name}</h3>
                <p className="orb-text">{v.use}</p>
                <ul aria-label={`Main colours of ${v.full}`}>
                  {(['ground', 'raised', 'ink', 'pearl', 'warm', 'cool'] as const).map((c) => <li key={c} title={`${c} ${color[c]}`}><i style={{ background: color[c] }} /></li>)}
                </ul>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <h2 className="orb-title">Add a part</h2>
        <Code short>{'npx shadcn@latest add {HOST}/r/approval.json'}</Code>
        <p className="orb-text">There are {parts.length} parts. Each has its own page with the part running, the code that made it, and a line on when to leave it out. The interactive ones stand on Vercel’s UI SDK, which handles focus, keyboards and the bridge that lets a browser agent read the page.</p>
      </section>

      <section id="agents">
        <h2 className="orb-title">Connect your agents</h2>
        <p className="orb-text">The parts read one plain object, a run. Whatever does the work sends events, one function turns events into the run, and the parts draw it. If your agent already streams through the Vercel AI SDK, the adapter does the translating.</p>
        <Code>{`const chat = useChat()
const { run, runtime } = useAiSdkRun(chat, {
  parties: [{ id: 'writer', name: 'Writer', does: 'Reads and writes', kind: 'agent', estimate: 0.4 }],
  limit: 5,
  tools: {
    sendLetter: {
      doing: ({ to }) => \`Sending a letter to \${to}\`,
      ask: ({ to, body }) => ({
        intent: { journey: 'letters', action: 'Send this letter', lines: [{ label: 'To', value: to }], data: { to, body } },
        why: 'The offer ends tomorrow.', ifNot: 'Nothing is sent.', undo: 'It cannot be called back.', yes: 'Send it',
      }),
    },
  },
})

return <Desk run={run} runtime={runtime} />`}</Code>
      </section>

      <section id="server">
        <h2 className="orb-title">Check the yes on your server</h2>
        <p className="orb-text">The page shows a person exactly what they approve. Only your server can enforce it. Work the fingerprint out again from the call you are about to run, and refuse anything that differs or was used before.</p>
        <Code>{`import { fingerprint } from '@/components/orbital/ax/contracts'

const print = await fingerprint(intentOf(call))
const yes = await approvals.take(call.approvalId) // removes it, so it works once
if (!yes || yes.print !== print) throw new Error('This is not the version that was approved')
await send(call)`}</Code>
      </section>

      <section>
        <h2 className="orb-title">The rules behind the look</h2>
        <ul className="orb-rules">
          {RULES.map((r) => <li key={r.rule}><h3>{r.rule}</h3><p>{r.why}</p></li>)}
        </ul>
      </section>

      <section>
        <h2 className="orb-title">If you are a coding agent</h2>
        <p className="orb-text">Making a whole company? <a href="/docs/yours/">Make it yours</a> has the questions to ask. Read <a href="/llms.txt">llms.txt</a> first. It has the rules that matter and one line per part. <a href="/r/parts.json">parts.json</a> has the same as data, and every file under /r carries the full source of a part with its dependencies.</p>
      </section>
    </>
  )
}
