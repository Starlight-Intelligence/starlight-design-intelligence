import type { Metadata } from 'next'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import parts from '../../../kit/parts.json'
import { Code, Stage } from '../Stage'

type Props = { params: Promise<{ part: string }> }

export const dynamicParams = false
export const generateStaticParams = () => parts.map((p) => ({ part: p.name }))
const find = async ({ params }: Props) => { const { part } = await params; return parts.find((p) => p.name === part)! }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const part = await find(props)
  return { title: `${part.title}, an Orbital part`, description: part.what }
}

/** The code on this page is read from the file that is running above it, so the two cannot drift apart. */
const source = (name: string) => readFileSync(join(process.cwd(), 'app/docs/demos', `${name}.tsx`), 'utf8').replaceAll('../../../kit/', '@/components/orbital/').replaceAll('../../../content/', '@/content/').trimEnd()

export default async function Part(props: Props) {
  const part = await find(props)
  const { default: Demo } = await import(`../demos/${part.name}.tsx`)
  const next = parts[(parts.indexOf(part) + 1) % parts.length]!
  return (
    <>
      <header>
        <h1 className="orb-head">{part.title}</h1>
        <p className="orb-lead">{part.what}</p>
      </header>
      <section aria-labelledby="running">
        <h2 id="running" className="orb-hidden">The part, running</h2>
        {part.alone
          ? <iframe className="orb-demo-window" src={`/alone/${part.name}/`} title={`${part.title}, running in a window of its own`} loading="lazy" />
          : <Stage><Demo /></Stage>}
      </section>
      <section>
        <dl className="orb-now">
          <div><dt>Use it</dt><dd>{part.use}</dd></div>
          <div><dt>Leave it out</dt><dd>{part.avoid}</dd></div>
          <div><dt>For everyone</dt><dd>{part.access}</dd></div>
        </dl>
      </section>
      <section>
        <h2 className="orb-title">Add it to your project</h2>
        <Code short>{`npx shadcn@latest add {HOST}/r/${part.name}.json`}</Code>
        <p className="orb-note">The files are copied to components/orbital. Add <a href="/docs/#styles">the styles</a> once, before the first part.{part.art ? ` This part also needs these pictures in public/orbital/art: ${part.art.join(', ')}.` : ''}{part.film ? ` Copy its ${part.film.length > 1 ? 'films' : 'film'} from public/orbital/film: every file whose name starts with ${part.film.join(' or ')}.` : ''}</p>
      </section>
      <section id="code">
        <h2 className="orb-title">The code</h2>
        <Code>{source(part.name)}</Code>
        <p className="orb-note">Source of the part: <a href={`/r/${part.name}.json`}>kit/{part.entry}</a>. Next: <a href={`/docs/${next.name}/`}>{next.title.toLowerCase()}</a>.</p>
      </section>
    </>
  )
}
