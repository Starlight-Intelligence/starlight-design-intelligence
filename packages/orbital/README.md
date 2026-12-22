# Orbital

The design kit for companies run with agents. One visual language in three voices, an agent layer in which every yes is tied to exact words, and five finished sites to start from.

By Starlight Intelligence. Not on sale yet, and not licensed for use yet. See [docs/COMMERCIAL.md](docs/COMMERCIAL.md).

## See it

| Address | What it is | Voice |
|---|---|---|
| `/` | The page about the kit. Choose a voice and the whole page changes | all three |
| `/company/` | Caldane, a sample company: home, product, pricing, about, contact | Midnight, Porcelain |
| `/workspace/` | The desk that people and agents share | Midnight |
| `/private/` | A private office for one family | Porcelain |
| `/founder/` | One person, one letter | First light |
| `/docs/` | Every part running, with the code that made it | all three |

```
cd packages/orbital
pnpm install --ignore-workspace
pnpm dev
```

`pnpm build` writes a plain folder to `out/`. Any static host can serve it.

## Use it in your own project

```
npx shadcn@latest add <address of the site>/r/styles.json
npx shadcn@latest add <address of the site>/r/desk.json
```

Then import `components/orbital/styles/index.css` once and set `data-expression="meridian"`, `"porcelain"` or `"first-light"` on any element. The docs at `/docs/` take it from there. Coding agents start at `/llms.txt`.

An automated check installs every part into an empty project, type-checks it and builds it: [scripts/try-install.mjs](scripts/try-install.mjs).

## What is where

| Folder | What it holds |
|---|---|
| `kit/tokens.json` | The one source of colour, type, space and time. `pnpm tokens` writes the CSS, the Tailwind names and the Figma variables |
| `kit/identity` | The orbit, a status instrument, and the pass of light |
| `kit/ax` | The agent layer: contract, runtime, run head, steps, findings, approval, receipt, recovery, letter, memory |
| `kit/adapters` | From the Vercel AI SDK to the contract |
| `kit/site`, `kit/ui` | Page compositions and controls |
| `kit/parts.json` | One entry per part: what it is, when to use it, when to leave it out. `pnpm registry` writes `/r` and `/llms.txt` |
| `content` | Every word of the samples, apart from the code |
| `art` | The Blender scenes behind the glass, and the settings they were rendered with |
| `app` | The sites. `Signature`, `Voices` and `store.css` belong to Starlight's own page and are not part of the kit |

## Rules that hold everywhere

1. An approval names a fingerprint of the exact content. If the content changes, it asks again. Your server has to make the same check before it acts.
2. An agent's own "done" is never shown as checked. Use `standing()`, which knows the difference.
3. After a dropped connection, say what is unknown and look it up before trying again.
4. Glass only where something passes behind it. Colour only where somebody works or waits.
5. The four-pointed star is Starlight's signature. It does not go out with the kit, and neither do the glass star pictures.

## Checks

`pnpm test` covers contrast in all three voices, the arithmetic of the sample case, the run contract and the AI SDK adapter. `pnpm e2e` drives the built site in Chromium at desktop, tablet and phone size, with motion turned down, and by keyboard. The workflow [orbital.yml](../../.github/workflows/orbital.yml) runs all of it, measures speed with Lighthouse, and does the empty-project install.

What a machine cannot judge is written down in [docs/REVIEW.md](docs/REVIEW.md).

## More

- [docs/DESIGN.md](docs/DESIGN.md): the language, and how to add to it without breaking it
- [docs/ASSETS.md](docs/ASSETS.md): every picture and mark, where it came from and where it may go
- [docs/HANDOFF-WEBSITE.md](docs/HANDOFF-WEBSITE.md): for the session that builds starlightintelligence.ai
- [docs/STATE.md](docs/STATE.md): what is done, what is not, and how to pick it up
- [docs/research](docs/research): the market and agent-experience evidence behind the choices
