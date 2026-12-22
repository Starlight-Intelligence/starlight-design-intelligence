# Worldgate

Three finished websites for people who make worlds: a fantasy author, a game and an AI product. Fourteen pages, fifteen parts, four looks, one crest maker and three launch plans.

Status: 0.1.0, not on sale. No licence, price or public launch has been approved, so the package says `UNLICENSED` and search engines are told to stay out.

## What it does that a block library does not

- **A spoiler gate.** Readers say how far they have read. The map, codex, family tree and answers stop there, and later chapters stay on the server until the reader asks for them.
- **A map from numbers.** Islands are drawn from a seed, so a world can be laid out without an illustrator.
- **Launch phases.** One setting, `game.phase`, changes the buttons, the road to launch and the sign-up.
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

```bash
node scripts/make.mjs author ../my-site   # or game, or product
```

That writes one site to its own folder: no other templates, no demo strip, its pages at the front of the address. Its README lists the pictures to replace with their sizes. Every change to this kit builds all three and follows every link.

Then put your words in `content/`, and the headlines that belong to one page in that page. Change the look in `kit/worldgate.css`: each world is one block of tokens, and the shadcn names are mapped, so shadcn parts follow.

A `<Signup>` without an `endpoint` is a demo and says so. Give it any address that takes a JSON post and answers 200. The README of an exported site has an example.

To add only the parts to a Next.js 16 project: `node scripts/registry.mjs && pnpm registry:build`, then `npx shadcn@latest add ./public/r/worldgate.json`.

## Settings

| Name | What it does |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The address used in shared links |
| `WORLDGATE_MODEL` | A Vercel AI Gateway model id. Turns on written answers in the question box. Add a rate limit first |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Opens the waiting list. Without them the form says it is closed |

## Limits

- The spoiler gate protects readers from accidents. Anyone can still say they have finished the series and read everything, so it is not a paywall.
- The crest maker gives the same mark to the same name. Check that a mark is free before you register it.
- UI SDK is in beta and may change.
- The art in `public/art` shows the templates at work. It belongs to Arcanea and is not licensed to buyers. See `public/art/PROVENANCE.md`.
