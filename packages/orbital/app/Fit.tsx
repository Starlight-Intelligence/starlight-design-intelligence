import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import jobs from '../kit/jobs.json'
import parts from '../kit/parts.json'
import { source } from './docs/source'
import { Picker, type Choice } from './Picker'

type Item = { files: { target: string; content: string }[]; dependencies: string[] }
const item = (name: string) => JSON.parse(readFileSync(join(process.cwd(), `public/r/${name}.json`), 'utf8')) as Item
/** The part whose running example says the most about a job. */
const SHOWS: Record<string, string> = { start: 'plan', show: 'run-head', decide: 'approval', trust: 'findings', recover: 'halted' }

/** What it takes to use the kit in a product that already exists. Every file, length and package is read from what gets installed. */
export function Fit() {
  const choices: Choice[] = jobs.filter((j) => SHOWS[j.id]).map((j) => ({
    id: j.id,
    need: j.need,
    code: source(SHOWS[j.id]!),
    shows: parts.find((p) => p.name === SHOWS[j.id])!.title,
    parts: parts.filter((p) => 'job' in p && p.job === j.id && !['runtime', 'ai-sdk'].includes(p.name)).map((p) => {
      const { files, dependencies } = item(p.name)
      return { name: p.name, plain: p.plain, title: p.title, needs: dependencies, files: files.map((f) => ({ path: f.target.replace('~/components/', ''), lines: f.content.trimEnd().split('\n').length })) }
    }),
  }))
  return (
    <section id="fit" className="orb-section orb-frame orb-own" data-reach="fit">
      <h2 className="orb-head" data-at="wide">Use it in the product you already have</h2>
      <p className="orb-lead orb-under">Pick what you need to do. You see exactly what arrives, before you add anything.</p>
      <Picker choices={choices} />
    </section>
  )
}
