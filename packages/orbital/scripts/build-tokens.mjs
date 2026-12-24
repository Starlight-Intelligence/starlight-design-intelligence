// tokens.json is the source. This writes the CSS, the Tailwind bridge and the Figma variables from it.
// node scripts/build-tokens.mjs          write
// node scripts/build-tokens.mjs --check  fail if the written files are out of date
import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const t = JSON.parse(readFileSync(new URL('kit/tokens.json', root), 'utf8'))
const entries = (o) => Object.entries(o).filter(([k]) => !k.startsWith('$'))
const families = { sans: 'var(--font-sans)', serif: 'var(--font-serif)' }

const fluid = ([min, max]) => {
  if (min === max) return `${min}rem`
  const slope = ((max - min) * 16) / (1440 - 360)
  const base = min - (slope * 360) / 16
  return `clamp(${min}rem, ${base.toFixed(4)}rem + ${(slope * 100).toFixed(3)}vw, ${max}rem)`
}

const expression = ([name, e]) => {
  const selector = name === 'meridian' ? `:root, [data-expression='meridian']` : `[data-expression='${name}']`
  const v = e.voice
  return `${selector} {
  color-scheme: ${e.scheme};
${entries(e.color).map(([k, c]) => `  --${k}: ${c};`).join('\n')}
  --display-family: ${families[v.family]};
  --display-weight: ${v.weight};
  --display-stretch: ${v.stretch};
  --display-tracking: ${v.tracking};
  --display-leading: ${v.leading};
  --display-scale: ${v.scale};
}`
}

const css = `/* Written by scripts/build-tokens.mjs from kit/tokens.json. Edit the JSON, not this file. */
:root {
  --light: ${t.light.$value}deg;
  --font-sans: var(--font-instrument-sans, 'Instrument Sans'), ui-sans-serif, system-ui, sans-serif;
  --font-serif: var(--font-instrument-serif, 'Instrument Serif'), ui-serif, Georgia, serif;
  --font-mono: var(--font-plex-mono, 'IBM Plex Mono'), ui-monospace, monospace;
${entries(t.type).map(([k, v]) => `  --text-${k}: ${fluid(v)};`).join('\n')}
${entries(t.space).map(([k, v]) => `  --space-${k}: ${v / 16}rem;`).join('\n')}
  --space-section: clamp(4.5rem, 3rem + 6.2vw, 8.5rem);
  --gutter: clamp(1.25rem, 5vw, 4.5rem);
  --measure: 77.5rem;
${entries(t.radius).map(([k, v]) => `  --radius-${k}: ${v}px;`).join('\n')}
${entries(t.time).map(([k, v]) => `  --time-${k}: ${v}ms;`).join('\n')}
${entries(t.ease).map(([k, v]) => `  --ease-${k}: ${v};`).join('\n')}
}
${entries(t.expression).map(expression).join('\n')}
`

const tailwind = `/* Written by scripts/build-tokens.mjs from kit/tokens.json.
   Optional. Import after tailwindcss to use Orbital names as utilities and to skin shadcn/ui parts. */
@theme inline {
${entries(t.expression.meridian.color).map(([k]) => `  --color-${k}: var(--${k});`).join('\n')}
}
:root, [data-expression] {
  --background: var(--ground);
  --foreground: var(--ink);
  --card: var(--raised);
  --card-foreground: var(--ink);
  --popover: var(--raised);
  --popover-foreground: var(--ink);
  --primary: var(--action);
  --primary-foreground: var(--action-ink);
  --secondary: var(--ground-alt);
  --secondary-foreground: var(--ink);
  --muted: var(--ground-alt);
  --muted-foreground: var(--ink-soft);
  --accent: var(--ground-alt);
  --accent-foreground: var(--ink);
  --destructive: var(--danger);
  --destructive-foreground: var(--danger-ink);
  --border: var(--line);
  --input: var(--edge);
  --ring: var(--pearl-text);
  --radius: var(--radius-cut);
}
`

const perMode = (pick) => Object.fromEntries(entries(t.expression).map(([mode, e]) => [mode, pick(e)]))
const figma = {
  $comment: 'Written by scripts/build-tokens.mjs. One Figma variable collection, one mode per expression.',
  collection: 'Orbital',
  modes: entries(t.expression).map(([k]) => k),
  variables: [
    ...Object.keys(t.expression.meridian.color).map((k) => ({ name: `color/${k}`, type: 'COLOR', css: `--${k}`, values: perMode((e) => e.color[k]) })),
    ...entries(t.space).map(([k, v]) => ({ name: `space/${k}`, type: 'FLOAT', css: `--space-${k}`, values: perMode(() => v) })),
    ...entries(t.radius).map(([k, v]) => ({ name: `radius/${k}`, type: 'FLOAT', css: `--radius-${k}`, values: perMode(() => v) })),
  ],
}

const files = { 'kit/styles/tokens.css': css, 'kit/styles/tailwind.css': tailwind, 'kit/figma-variables.json': JSON.stringify(figma, null, 2) + '\n' }
let stale = 0
for (const [file, body] of Object.entries(files)) {
  const url = new URL(file, root)
  if (process.argv.includes('--check')) {
    let now = ''
    try { now = readFileSync(url, 'utf8').replaceAll('\r\n', '\n') } catch {}
    if (now !== body) { console.error(`${file} is out of date. Run node scripts/build-tokens.mjs`); stale++ }
  } else writeFileSync(url, body)
}
process.exit(stale ? 1 : 0)
