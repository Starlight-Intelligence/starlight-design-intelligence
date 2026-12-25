'use client'

import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio'
import { useState } from 'react'
import { Code } from './docs/Stage'

type Piece = { name: string; plain: string; title: string; needs: string[]; files: { path: string; lines: number }[] }
export type Choice = { id: string; need: string; shows: string; code: string; parts: Piece[] }

export function Picker({ choices }: { choices: Choice[] }) {
  const [job, setJob] = useState('decide')
  const [left, setLeft] = useState<string[]>([])
  const choice = choices.find((c) => c.id === job)!
  const taken = choice.parts.filter((p) => !left.includes(p.name))
  // Parts share files. Each one arrives once.
  const files = [...new Map(taken.flatMap((p) => p.files).map((f) => [f.path, f])).values()].sort((a, b) => a.path.localeCompare(b.path))
  const packages = [...new Set(taken.flatMap((p) => p.needs))]
  const lines = files.reduce((sum, f) => sum + f.lines, 0)
  return (
    <>
      <div data-at="before" className="orb-fit-ask" data-try="fit">
        <RadioGroup aria-label="What you need to do" value={job} onValueChange={(v) => { if (v) { setJob(v); setLeft([]) } }}>
          {choices.map((c) => <label key={c.id} className="orb-option"><Radio className="orb-radio" value={c.id}><RadioIndicator /></Radio><span>{c.need}</span></label>)}
        </RadioGroup>
      </div>
      <div data-at="after" className="orb-fit-get">
        <fieldset>
          <legend>Take only what you want</legend>
          {choice.parts.map((p) => (
            <label key={p.name} className="orb-tick">
              <Checkbox className="orb-check" checked={!left.includes(p.name)} onCheckedChange={(on) => setLeft((now) => (on === true ? now.filter((n) => n !== p.name) : [...now, p.name]))}><CheckboxIndicator aria-hidden="true" /></Checkbox>
              <span>{p.plain} <small>{p.title}. <a href={`/docs/${p.name}/`}>See it running</a></small></span>
            </label>
          ))}
        </fieldset>
        {taken.length
          ? (
            <>
              <Code short counts={`fit-${job}`}>{`npx shadcn@latest add ${['styles', ...taken.map((p) => p.name)].map((n) => `{HOST}/r/${n}.json`).join(' ')}`}</Code>
              <p className="orb-text" role="status">{files.length} files and {lines.toLocaleString('en-IE')} lines, copied into components/orbital, and the styles. {packages.length ? `It installs ${new Intl.ListFormat('en').format(packages.map((p) => p.replace(/@[^@]+$/, '')))}.` : 'It installs no package.'} No script of ours runs on your site.</p>
              <details className="orb-fit-files"><summary>Every file</summary><ul className="orb-files">{files.map((f) => <li key={f.path}><code>{f.path}</code><span>{f.lines} lines</span></li>)}</ul></details>
              <details className="orb-fit-files"><summary>The code that runs it: {choice.shows.toLowerCase()}</summary><Code>{choice.code}</Code></details>
            </>
          )
          : <p className="orb-text" role="status">Choose at least one part.</p>}
      </div>
    </>
  )
}
