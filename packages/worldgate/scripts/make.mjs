// Writes one finished site to its own folder, with nothing of the other two in it.
// node scripts/make.mjs author ../my-site
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const [site, target] = process.argv.slice(2)
if (!['author', 'game', 'product'].includes(site) || !target) {
  console.error('Use: node scripts/make.mjs author|game|product <new folder>')
  process.exit(1)
}
const out = path.resolve(target)
if (existsSync(out) && readdirSync(out).length) {
  console.error(`${out} already has files in it. Choose a new folder.`)
  process.exit(1)
}
const put = (file, text) => { mkdirSync(path.dirname(path.join(out, file)), { recursive: true }); writeFileSync(path.join(out, file), text) }
const read = (file) => readFileSync(path.join(root, file), 'utf8')
const copy = (from, to = from) => cpSync(path.join(root, from), path.join(out, to), { recursive: true })

copy('kit')
for (const f of ['.gitignore', 'next.config.ts', 'tsconfig.json', 'pnpm-lock.yaml', 'app/fonts.ts', 'app/globals.css', 'app/ui/json-ld.tsx', 'app/ui/nav-links.tsx', 'app/ui/shell.tsx', `content/${site}.ts`]) copy(f)
copy(`app/${site}`, 'app/(site)')
if (site === 'author') { copy('app/api/ask'); copy('app/api/world') }

// The site moves to the front of its own address, and the demo strip goes.
const files = (dir) => readdirSync(path.join(out, dir), { recursive: true }).map((f) => path.join(dir, String(f))).filter((f) => statSync(path.join(out, f)).isFile())
const links = new RegExp(`(["'\`(])/${site}(?=([/?#"'\`)]))`, 'g')
for (const f of [...files('app'), ...files('content')].filter((x) => /\.tsx?$/.test(x))) {
  const text = readFileSync(path.join(out, f), 'utf8')
    .replace(/\s*\{\/\* demo strip \*\/\}[\s\S]*?\{\/\* end demo strip \*\/\}/, '')
    .replace(links, (_, quote, next) => (next === '/' ? quote : `${quote}/`))
    .replace('const LIVE = false', 'const LIVE = Boolean(process.env.NEXT_PUBLIC_SITE_URL)')
    .replace(/\/\/ The products here are invented.*\n/, '// Nothing is offered to search engines until you set your address.\n')
  writeFileSync(path.join(out, f), text)
}

const pkg = JSON.parse(read('package.json'))
put('package.json', `${JSON.stringify({ ...pkg, name: `my-${site}-site`, description: undefined, scripts: { dev: 'next dev', build: 'next build', start: 'next start', typecheck: 'tsc --noEmit' } }, null, 2)}\n`)
put('app/layout.tsx', `import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { fontVars } from './fonts'
import './globals.css'

const site = process.env.NEXT_PUBLIC_SITE_URL
export const metadata: Metadata = {
  metadataBase: new URL(site ?? 'http://localhost:3000'),
  // Search engines stay out until you set your address.
  robots: site ? undefined : { index: false, follow: false },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={fontVars}><body>{children}</body></html>
}
`)
put('app/not-found.tsx', `import Link from 'next/link'

export default function NotFound() {
  return <main data-world="${{ author: 'castle', game: 'forest', product: 'city' }[site]}" style={{ minHeight: '100dvh' }}><div className="wrap section stack"><h1>This page is not here</h1><p className="lede">The address may be old, or mistyped.</p><Link className="wg-button" href="/">Go to the front page</Link></div></main>
}
`)

// Only the pictures this site uses, listed by the size you need when you replace them.
const used = [...new Set([...files('app'), ...files('content')].filter((x) => /\.tsx?$/.test(x)).flatMap((f) => readFileSync(path.join(out, f), 'utf8').match(/\/art\/[\w-]+\.webp/g) ?? []))].sort()
const size = (file) => {
  const b = readFileSync(file)
  // Lossy WebP keeps its width and height in the first frame header.
  return b.toString('ascii', 12, 16) === 'VP8 ' ? `${b.readUInt16LE(26) & 0x3fff} by ${b.readUInt16LE(28) & 0x3fff}` : 'see file'
}
for (const a of used) copy(`public${a}`)
put('README.md', `# My ${site} site

1. \`pnpm install\`, then \`pnpm dev\`.
2. Put your own words in \`content/${site}.ts\`. Headlines that belong to one page are in that page, under \`app/(site)\`.
3. Replace every picture below. They are demo art and are not licensed to you. Keep the file name and the shape.
4. Give each \`<Signup>\` an \`endpoint\`: an address that takes a JSON post and answers 200. Until then each form says it is a demo. There is an example for Resend below.
5. Set \`NEXT_PUBLIC_SITE_URL\` when you go live. Search engines are kept out until you do.

| Picture | Pixels |
|---|---|
${used.map((a) => `| \`public${a}\` | ${size(path.join(root, 'public', a))} |`).join('\n')}

## A sign-up that sends to Resend

Save this as \`app/api/letter/route.ts\`, set \`RESEND_API_KEY\` and \`RESEND_AUDIENCE_ID\`, and put \`endpoint="/api/letter"\` on the form. Try it with your own address first.

\`\`\`ts
export async function POST(req: Request) {
  const { email, consent } = await req.json()
  if (!consent || typeof email !== 'string' || !/^\\S+@\\S+\\.\\S+$/.test(email)) return new Response(null, { status: 400 })
  const res = await fetch(\`https://api.resend.com/audiences/\${process.env.RESEND_AUDIENCE_ID}/contacts\`, {
    method: 'POST',
    headers: { Authorization: \`Bearer \${process.env.RESEND_API_KEY}\`, 'content-type': 'application/json' },
    body: JSON.stringify({ email, unsubscribed: false }),
  })
  return new Response(null, { status: res.ok ? 200 : 502 })
}
\`\`\`
`)
console.log(`${site} site written to ${out}: ${files('app').length} app files, ${used.length} pictures to replace`)
