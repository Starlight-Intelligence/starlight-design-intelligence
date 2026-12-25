# Orbital

The interface kit for AI agents that ask first. Approvals, sources, costs and errors, already designed and tested, with five finished sites around them. All of it in React code you own.

By Starlight Intelligence. Not on sale yet, and not licensed for use yet. See [docs/COMMERCIAL.md](docs/COMMERCIAL.md).

## See it

| Address | What it is | Look |
|---|---|---|
| `/` | The page about the kit. You pass through a ring of glass into a working product | all three |
| `/company/` | Caldane, a sample company: home, product, pricing, about, contact | Midnight, Porcelain |
| `/workspace/` | The app that people and agents share | Midnight |
| `/private/` | A private office for one family, told as one day of light | Porcelain |
| `/founder/` | One person, and a letter that answers questions | First light |
| `/docs/` | Every part running, with the code that made it | all three |

```
cd packages/orbital
pnpm install --ignore-workspace
pnpm dev
```

`pnpm build` writes a plain folder to `out/`. Any static host can serve it.

## Make it yours

`/docs/yours/` has twelve questions that turn the sample company into a real one, and a prompt that lets a coding agent ask them. The questions live in `kit/blueprint.json`. Agents that read skills can use [skills/orbital](skills/orbital/SKILL.md).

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
| `kit/ax` | The agent layer: contract, runtime, plan, question, run head, steps, findings, approval, receipt, permissions, handoff, recovery, letter, memory |
| `kit/launch` | Sign-up list, counts without cookies, a test between two versions, and their server half. Off until they get an address: [docs/LAUNCH.md](docs/LAUNCH.md) |
| `kit/adapters` | From the Vercel AI SDK to the contract |
| `kit/site`, `kit/ui` | Page compositions, film stages and controls |
| `kit/jobs.json` | What people need to do, in their words. Each part names the job it is for |
| `kit/parts.json` | One entry per part: its plain name, what it is, when to use it, when to leave it out. `pnpm registry` writes `/r` and `/llms.txt` |
| `content` | Every word of the samples, apart from the code |
| `art` | The Blender scenes behind the pictures and films, and the settings they were rendered with |
| `public/orbital/film` | The films, each with a record of how it was made |
| `app` | The sites. The files directly in `app` belong to Starlight's own page about the kit and are not part of it |

## Rules that hold everywhere

1. An approval names a fingerprint of the exact content. If the content changes, it asks again. Your server has to make the same check before it acts.
2. An agent's own "done" is never shown as checked. Use `standing()`, which knows the difference.
3. After a dropped connection, say what is unknown and look it up before trying again.
4. Glass only where something passes behind it. Colour only where somebody works or waits. One film a page, with a button that stops it.
5. The four-pointed star is Starlight's signature. It does not go out with the kit, and neither do the glass star pictures.

6. Whatever is not clearly allowed is asked. `may()` runs on your server, right before acting.

## Checks

`pnpm test` covers contrast in all three looks, the arithmetic of the sample case, the run contract and the AI SDK adapter. `pnpm e2e` drives the built site in Chromium at desktop, tablet and phone size, with motion turned down, and by keyboard. The workflow [orbital.yml](../../.github/workflows/orbital.yml) runs all of it, measures speed with Lighthouse, and does the empty-project install.

What a machine cannot judge is written down in [docs/REVIEW.md](docs/REVIEW.md).

## More

- [docs/DESIGN.md](docs/DESIGN.md): the language, and how to add to it without breaking it
- [docs/REFERENCES.md](docs/REFERENCES.md): the sites we studied, and where each decision comes from
- [docs/ASSETS.md](docs/ASSETS.md): every picture and mark, where it came from and where it may go
- [docs/FIGMA.md](docs/FIGMA.md): the same parts in Figma, and what Figma cannot show
- [docs/HANDOFF-WEBSITE.md](docs/HANDOFF-WEBSITE.md): for the session that builds starlightintelligence.ai
- [docs/STATE.md](docs/STATE.md): what is done, what is not, and how to pick it up
- [docs/research](docs/research): the market and agent-experience evidence behind the choices
