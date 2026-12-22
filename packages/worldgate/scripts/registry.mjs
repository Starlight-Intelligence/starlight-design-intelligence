// Builds registry.json from the kit folder, so a new part can never be left out of the install.
import { readdirSync, writeFileSync } from 'node:fs'
const files = readdirSync('kit', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/')).sort()
writeFileSync('registry.json', `${JSON.stringify({
  $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'worldgate', homepage: 'https://github.com/Starlight-Intelligence/starlight-design-intelligence/tree/main/packages/worldgate',
  items: [{
    name: 'worldgate', type: 'registry:block', title: 'Worldgate', description: 'Story maps, a codex that hides spoilers, press kits, agent run logs and a crest maker, in four looks.',
    dependencies: ['@ui-sdk/core@0.1.0-beta.24', '@ui-sdk/react@0.1.0-beta.24'],
    files: files.map((path) => ({ path, type: 'registry:file', target: `~/components/worldgate/${path.slice(4)}` })),
    docs: 'Needs Next.js 16 and React 19. Import components/worldgate/worldgate.css once, then put data-world="castle", "forest", "city" or "gate" on a wrapper. Load the fonts from app/fonts.ts in the template, or set --wg-display and --wg-body to your own.',
  }],
}, null, 2)}\n`)
console.log(`${files.length} files`)
