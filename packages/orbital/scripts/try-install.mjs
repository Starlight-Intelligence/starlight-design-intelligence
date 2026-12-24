// Installs every part into an empty project the way a buyer would, then type-checks and builds that project.
// usage: node scripts/try-install.mjs <empty folder>
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const kit = join(import.meta.dirname, '..')
const home = process.argv[2]
const { packageManager, dependencies: d, devDependencies: v } = JSON.parse(readFileSync(join(kit, 'package.json'), 'utf8'))
const parts = JSON.parse(readFileSync(join(kit, 'kit/parts.json'), 'utf8'))
const put = (path, text) => { const file = join(home, path); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, typeof text === 'string' ? text : JSON.stringify(text, null, 2)) }
const run = (...args) => { console.log(`\n> pnpm ${args.join(' ').slice(0, 160)}`); execFileSync('pnpm', args, { cwd: home, stdio: 'inherit' }) }

put('package.json', { name: 'empty-project', private: true, packageManager, dependencies: { next: d.next, react: d.react, 'react-dom': d['react-dom'] }, devDependencies: { typescript: v.typescript, '@types/node': v['@types/node'], '@types/react': v['@types/react'], '@types/react-dom': v['@types/react-dom'] } })
put('tsconfig.json', { compilerOptions: { target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], module: 'esnext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, noEmit: true, isolatedModules: true, resolveJsonModule: true, skipLibCheck: true, esModuleInterop: true, plugins: [{ name: 'next' }], paths: { '@/*': ['./*'] } }, include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'], exclude: ['node_modules'] })
put('components.json', { $schema: 'https://ui.shadcn.com/schema.json', style: 'new-york', rsc: true, tsx: true, tailwind: { config: '', css: 'app/globals.css', baseColor: 'neutral', cssVariables: true }, aliases: { components: '@/components', utils: '@/lib/utils' } })
put('app/globals.css', "@import '@ui-sdk/core/layer.css';\n@import '../components/orbital/styles/index.css';\n")
put('app/layout.tsx', `import './globals.css'
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-expression="porcelain"><body className="orb">{children}</body></html>
}
`)
put('app/page.tsx', `'use client'
import { useState } from 'react'
import { Desk } from '@/components/orbital/ax/Desk'
import { still } from '@/components/orbital/ax/scripted'
import { Orbit } from '@/components/orbital/identity/Orbit'
import { Masthead } from '@/components/orbital/site/Masthead'

export default function Page() {
  const [runtime] = useState(() => still([{ type: 'begin', question: 'Does it install?' }, { type: 'answer', text: 'It does.' }, { type: 'state', state: 'done' }], [], 5))
  return <><Masthead name="Empty" home="/" places={[]} action={{ href: '/', label: 'Home' }} /><main id="main"><Orbit state="done" /><Desk run={runtime.get()} runtime={runtime} /></main></>
}
`)

run('install')
run('dlx', 'shadcn@4.24.1', 'add', ...['styles', ...parts.map((p) => p.name)].map((n) => join(kit, `public/r/${n}.json`)), '--yes', '--overwrite')
run('exec', 'next', 'typegen')
run('exec', 'tsc', '--noEmit')
run('exec', 'next', 'build')
console.log(`\n${parts.length + 1} items installed, type-checked and built in an empty project`)
