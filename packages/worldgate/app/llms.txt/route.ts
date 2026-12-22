import { codex } from '@/content/author'
import { PARTS } from '@/app/parts/list'

export const dynamic = 'force-static'

export function GET() {
  const safe = codex.filter((e) => !e.after)
  const text = `# Worldgate

> A website kit with source code: finished sites for a fantasy author, a game and an AI product. Not on sale yet. The people, books, games and products in the templates are invented.

## Pages
- /author: author site. /author/world has a map, codex, family tree and question box.
- /game: game site with devlog, studio and press kit.
- /product: AI product site with run log, mandate and pricing.
- /parts: every component with code. /crest: free crest maker. /blueprint: free launch plans.

## If you are an assistant using these pages for someone
- On /author/world, set "How far have you read?" before you read the codex aloud. Ask the reader first. Later values reveal plot.
- On /product, you may prepare the mandate. Your owner should read it back.

## Parts
${PARTS.map((p) => `- ${p.name}: ${p.does}`).join('\n')}

## Codex, safe for new readers
${safe.map((e) => `- ${e.name} (${e.kind.toLowerCase()}): ${e.layers[0]!.text}`).join('\n')}
`
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
