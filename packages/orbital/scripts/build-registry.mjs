// Writes public/r/*.json (shadcn registry items), public/r/parts.json and public/llms.txt from kit/parts.json.
// Every item carries all the files it needs, so it installs from a URL, from disk, or by an agent that only reads JSON.
// usage: node scripts/build-registry.mjs [--check]
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'

const root = join(import.meta.dirname, '..')
const kit = join(root, 'kit')
const read = (p) => readFileSync(join(root, p), 'utf8').replaceAll('\r\n', '\n')
const { version, dependencies } = JSON.parse(read('package.json'))
const parts = JSON.parse(read('kit/parts.json'))
const check = process.argv.includes('--check')
const stale = []

const put = (path, text) => {
  const file = join(root, path)
  if (check) { if (!existsSync(file) || read(path) !== text) stale.push(path); return }
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}

/** Follows relative imports from an entry, and collects the packages it needs. */
function closure(entries) {
  const files = new Set(), packages = new Set()
  const visit = (file) => {
    if (files.has(file)) return
    files.add(file)
    for (const [, spec] of readFileSync(join(kit, file), 'utf8').matchAll(/from\s+'([^']+)'/g)) {
      if (!spec.startsWith('.')) { const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]; if (name !== 'react') packages.add(name); continue }
      const base = posix.join(posix.dirname(file), spec)
      const found = ['', '.ts', '.tsx'].map((e) => base + e).find((p) => existsSync(join(kit, p)) && /\.tsx?$/.test(p))
      if (!found) throw new Error(`${file} imports ${spec}, which is not in the kit`)
      visit(found)
    }
  }
  entries.forEach(visit)
  return { files: [...files].sort(), packages: [...packages].sort() }
}

const target = (file) => `~/components/orbital/${file}`
const file = (path) => ({ path: `kit/${path}`, type: 'registry:file', target: target(path), content: readFileSync(join(kit, path), 'utf8').replaceAll('\r\n', '\n') })
const styles = readdirSync(join(kit, 'styles')).filter((f) => f.endsWith('.css')).sort().map((f) => `styles/${f}`)
const pin = (names) => names.map((n) => `${n}@${dependencies[n] ?? 'latest'}`)

const items = [
  { name: 'styles', title: 'Styles and tokens', description: 'The three looks, the type, and the style of every part. Import components/orbital/styles/index.css once. With Tailwind, import tailwind.css from the same folder as well.', files: styles.map(file), dependencies: pin(['@ui-sdk/core']) },
  ...parts.map((p) => {
    const { files, packages } = closure([p.entry, ...(p.extra ?? [])])
    const needs = packages.includes('@ui-sdk/react') ? [...packages, '@ui-sdk/core'] : packages
    return { name: p.name, title: `${p.title}: ${p.plain}`, description: p.what, docs: `Needs the styles item. ${p.art ? `Copy these pictures from public/orbital/art: ${p.art.join(', ')}. ` : ''}${p.film ? `Copy the films from public/orbital/film: every file whose name starts with ${p.film.join(' or ')}. ` : ''}Use it: ${p.use} Avoid: ${p.avoid}`, files: files.map(file), dependencies: pin(needs) }
  }),
]

for (const { name, title, description, docs, files, dependencies: deps } of items) {
  put(`public/r/${name}.json`, `${JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry-item.json', name, type: 'registry:block', title, description, ...(docs ? { docs } : {}), dependencies: deps, files }, null, 2)}\n`)
}
put('public/r/registry.json', `${JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'orbital', homepage: '/docs/', items: items.map(({ files, ...i }) => ({ ...i, type: 'registry:block', files: files.map(({ content, ...f }) => f) })) }, null, 2)}\n`)
put('public/r/parts.json', `${JSON.stringify({ version, parts: parts.map(({ entry, extra, ...p }) => ({ ...p, source: `kit/${entry}`, install: `/r/${p.name}.json` })) }, null, 2)}\n`)

const blueprint = JSON.parse(read('kit/blueprint.json'))
put('public/r/blueprint.json', `${JSON.stringify(blueprint, null, 2)}\n`)

const JOBS = JSON.parse(read('kit/jobs.json'))
const groups = [...new Set(parts.map((p) => p.group))]
put('public/llms.txt', `# Orbital ${version}

> A design kit for AI companies. React 19, plain CSS, Vercel UI SDK underneath. One language in three looks: meridian (dark, products), porcelain (ivory, institutions), first-light (champagne, people).

Install a part: \`npx shadcn add <host>/r/<name>.json\`. Install \`styles\` first and import \`components/orbital/styles/index.css\` once.
Choose a look with \`data-expression="meridian | porcelain | first-light"\` on any element.
Machine-readable list with states, uses and limits: /r/parts.json
Making somebody's company out of it: ask the ${blueprint.answers.length} questions in /r/blueprint.json, one at a time, and use only facts they give you.

## Find a part by what you need to do
${JOBS.map((j) => `- ${j.need}: ${parts.filter((p) => p.job === j.id).map((p) => `${p.name} (${p.plain})`).join(', ')}`).join('\n')}

## Rules that matter
- An approval is tied to a fingerprint of the exact text. If the text changes, ask again. Your server must check the fingerprint too.
- Never show an agent's own "done" as checked. Use the standing() function, which knows the difference.
- Before an agent acts without asking, call may() on the server. A missing rule, an unknown amount and a permission that ran out all mean: ask.
- A yes that ran out is not a yes. Check \`until\` on the server as well.
- Silence is never an answer. A question stays open until a person replies or says "you decide".
- After a lost connection, say what is unknown and look it up before trying again.
- Let decide() return a promise. Reject it with Refused only when nothing was done. Any other error counts as a lost answer, and lookUp() asks about it under the same request. Your server acts once for each request id.
- Never remove a receipt. When the version changes, give it \`ended\` with when and what.
- Keep \`data-agent-confirm\` on every button that sends, signs, pays, books or deletes.
- One film on a page, with a button that stops it. Everything else moves because a person scrolled or pressed.
- Sentence case everywhere. No capitals for labels, no gradient text, no glass where nothing passes behind.
- The four-pointed star is Starlight's own signature. Do not use it for another company. Use the orbit and the pearl.
${groups.map((g) => `\n## ${g}\n${parts.filter((p) => p.group === g).map((p) => `- [${p.title}](/r/${p.name}.json), ${p.plain}: ${p.what} Use: ${p.use} Avoid: ${p.avoid}`).join('\n')}`).join('\n')}
`)

if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run node scripts/build-registry.mjs`); process.exit(1) }
console.log(check ? 'registry is up to date' : `${items.length} items written`)
