# Worldgate

Three finished websites for people who make worlds: a fantasy author, a game and an AI product. Fourteen pages, fifteen parts, four looks, one crest maker and three launch plans.

Status: 0.1.0, not on sale. No licence, price or public launch has been approved, so the package says `UNLICENSED` and search engines are told to stay out.

## What it does that a block library does not

- **A spoiler gate.** Readers say how far they have read. The map, codex, family tree and answers stop there.
- **A map from numbers.** Islands are drawn from a seed, so a world can be laid out without an illustrator.
- **Launch phases.** One setting moves a game site from announcement to demo to launch.
- **A mandate.** Buyers of an AI product set what it may do alone, and the page reads it back in plain words.
- **Pages a visitor's own AI can use,** through [Vercel UI SDK](https://ui-sdk.dev) (beta, pinned).
- **Launch plans** that say what to offer, which page does which job, and what to do in which week.

## Run it

```bash
pnpm install
pnpm dev
```

`pnpm test` checks the content, the spoiler rules and the contrast of every look. `pnpm test:e2e` opens every page on a desktop and a phone.

## Make it yours

1. Pick a site: `app/author`, `app/game` or `app/product`.
2. Replace its file in `content/`. Everything on the pages comes from there.
3. Change the look in `kit/worldgate.css`. Each world is one block of tokens. The shadcn names are mapped, so shadcn parts follow.
4. Delete the other two sites and the demo strip in `app/ui/shell.tsx`.

To add only the parts to a Next.js 16 project: `node scripts/registry.mjs && pnpm registry:build`, then `npx shadcn@latest add ./public/r/worldgate.json`.

## Settings

| Name | What it does |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The address used in shared links |
| `WORLDGATE_MODEL` | A Vercel AI Gateway model id. Turns on written answers in the question box. Add a rate limit first |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Opens the waiting list. Without them the form says it is closed |

## Limits

- The spoiler gate is a courtesy, not a lock. Hidden text is in the page data. The question box does filter on the server.
- The crest maker gives the same mark to the same name. Check that a mark is free before you register it.
- UI SDK is in beta and may change.
- The art in `public/art` shows the templates at work. It belongs to Arcanea and is not licensed to buyers. See `public/art/PROVENANCE.md`.
