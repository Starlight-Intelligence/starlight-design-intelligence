import type { Metadata } from 'next'
import blueprint from '../../../kit/blueprint.json'
import { Code } from '../Stage'
import { Prompt } from './Prompt'

export const metadata: Metadata = {
  title: 'Make Orbital yours',
  description: 'Twelve answers turn the sample company into your own. Your coding agent can ask them for you.',
}

export default function Yours() {
  return (
    <>
      <header>
        <h1 className="orb-head">Make it yours</h1>
        <p className="orb-lead">{blueprint.about}</p>
      </header>

      <section>
        <h2 className="orb-title">Let your coding agent ask you</h2>
        <p className="orb-text">Paste this into Claude Code, Codex, Gemini or any other coding agent, inside your project.</p>
        <Prompt />
      </section>

      <section id="questions">
        <h2 className="orb-title">The twelve questions</h2>
        <ol className="orb-asks">
          {blueprint.answers.map((a) => (
            <li key={a.id}>
              <h3>{a.ask}</h3>
              <p>{a.good}</p>
              <p className="orb-note">{a.goes}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="orb-title">Leave these out</h2>
        <ul className="orb-rules">{blueprint.never.map((n) => <li key={n}><p>{n}</p></li>)}</ul>
      </section>

      <section id="film">
        <h2 className="orb-title">A film nobody else has</h2>
        <p className="orb-text">The scenes behind the pictures and films are plain Python for Blender, which is free. Change the colour of the glass or the size of the pearl in <code>art/forms.py</code>, and render a few test frames first.</p>
        <Code short>{'blender -b -P art/films.py -- --film orbit --frame wide --scale 0.5 --samples 48 --count 192 --at 0,0.25,0.5,0.75 --out out'}</Code>
        <p className="orb-text">When you like them, render the whole film and pack it. The six films in this kit took 12 hours of computer time. The workflow <code>orbital-film.yml</code> spreads that over fourteen machines, and the whole set was ready in 66 minutes.</p>
        <Code short>{'node scripts/pack_films.mjs out public/orbital/film'}</Code>
      </section>

      <section id="online">
        <h2 className="orb-title">Put it online</h2>
        <p className="orb-text"><code>pnpm build</code> writes a plain folder. Vercel, Cloudflare or any other static host can serve it, and nothing in it needs a server. The one thing that does need yours is <a href="/docs/#server">the check behind each approval</a>.</p>
      </section>
    </>
  )
}
