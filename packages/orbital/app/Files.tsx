import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { source } from './docs/source'
import { Code } from './docs/Stage'

/** What a part is once it is yours. The files, their length and the code are read from the real ones while the page is built. */
export function Files() {
  const { files } = JSON.parse(readFileSync(join(process.cwd(), 'public/r/approval.json'), 'utf8')) as { files: { target: string; content: string }[] }
  return (
    <section id="code" className="orb-section orb-frame orb-own">
      <div data-at="before">
        <h2 className="orb-head">It arrives as files you own</h2>
        <p className="orb-lead">One command copies the approval into your project, with the rules it follows. No package of ours stays in between.</p>
        <ul className="orb-files">
          {files.map((f) => <li key={f.target}><code>{f.target.replace('~/components/', '')}</code><span>{f.content.trimEnd().split('\n').length} lines</span></li>)}
        </ul>
      </div>
      <div data-at="after">
        <Code short>{'npx shadcn@latest add {HOST}/r/approval.json'}</Code>
        <Code>{source('approval')}</Code>
        <p className="orb-note">This is the file behind the approval you can press above.</p>
      </div>
    </section>
  )
}
