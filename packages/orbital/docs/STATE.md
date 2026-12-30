# Where Orbital stands

By Claude Opus 5.6, 22 December 2026, updated 30 December 2026. Start here if you pick this up.

## Where things are

| What | Where |
|---|---|
| Code | `Starlight-Intelligence/starlight-design-intelligence`, branch `agent/claude/orbital-kit`, folder `packages/orbital` |
| Pull request | [#185](https://github.com/Starlight-Intelligence/starlight-design-intelligence/pull/185), a draft on purpose |
| Checks | `.github/workflows/orbital.yml`: build, install into an empty project, browser tests, speed. The other four `orbital-*.yml` make pictures and films and run only when their own script changes |
| Launch films | Made by `orbital-clips.yml` as `clip-launch-wide` and `clip-launch-tall`, and kept there for 14 days. They are too large for this repository |
| Figma | [One page in the brand studio file](FIGMA.md) |
| What to sell | [COMMERCIAL.md](COMMERCIAL.md), a proposal |
| What reviewers said | [REVIEW.md](REVIEW.md) |
| For the website | [HANDOFF-WEBSITE.md](HANDOFF-WEBSITE.md) |

## Decisions that hold

1. The Starlight signature is not redrawn. Frank chose single-ribbon Orbital Glass on 2 December 2026, and the pinned vectors are used byte for byte.
2. Two orbits mean two independent parties: the one who did the work and the one who checked it.
3. File names and pixels of the boards disagree. `Orbital Glass - Porcelain Eclipse.png` shows champagne paper, which the brief calls First light. Pictures are assigned by what they show, and the source files keep their names.
4. No registered-trademark sign. One board shows it, and no registration is on record.
5. One sample company, shown end to end. Midnight is for the product, Porcelain for the institution, First light for the person.
6. Colour means that something is running, chosen or waiting for a person.
7. Glass only where something passes behind it.
8. Approvals and receipts use the field names of `packages/agent-ready/kit/core`, so the two kits can meet. The yes follows two of its rules as well: a script cannot press it, and nobody can press it in the first half second. A held key and a double press count once. `decide` may return a promise: `Refused` means nothing was done, any other error means nobody knows, and `lookUp` asks under the same request before anything is tried again.
9. No checkout, and no form that keeps anything by itself. The list, the counts and the test of two first lines stay off until the site that hosts the page gives them an address. See [LAUNCH.md](LAUNCH.md).
10. Every part has two names: ours, and the one people search for. The page and `llms.txt` show both.
11. New examples come from this kit's own release, with its real open points, after Frank turned down made-up brands on 24 December 2026. The first screen uses something that happened in this repository: the sign-off on pull request 183 that ended when the next version came. Its facts are in `content/signoff.ts`, each with a link. The five older sites still use Caldane. Changing that is open.
12. The approval is the first screen, and the ring comes after it. The version is the first eight signs of the fingerprint of what was read, and it has the same name on the sheet, the receipt and the head of the run. `Receipt.fingerprint` is something else: it covers the receipt with its times, as in `packages/agent-ready`. So the receipt works the version out from its own `intent`.
13. A yes counts again when the exact words come back, because it is the same version again. The receipt is never removed.

## Waiting for Frank

1. Which part is free, and where the paid files live. Until then the pull request stays a draft, because merging puts everything on `main` of a public repository.
2. One licence text for all kits, and the two prices.
3. Whether the sample names stay. They are made up, and nobody has cleared them.
4. Where the preview may live, if other people should see it.

## Things that cost time, so you do not repeat them

- **A blur below layer 0 disappears.** Chrome leaves out `backdrop-filter` on a layer with a negative `z-index`. `e2e/journeys/glass.spec.ts` watches it.
- **The small test browser rounds letter widths.** Pictures come from the whole one, set in `playwright.config.ts`.
- **A late video can become the main picture of a page** and ruin its speed score. The still under it has to be a few pixels larger.
- **Smooth walls show steps** when a film is packed tightly. A grain recipe in `scripts/pack_films.mjs` hides them at the same size. The AV1 library on Ubuntu 24.04 crashes on it, so the script falls back there, and the day films were packed on a newer one.
- **Films are measured in frames, not seconds.** `film.ts` reads them while they arrive and decodes only the few around the current one.
- **A finished stream is not finished work.** The AI SDK says `ready` after a drop, after a stop and after a failed call. `kit/adapters` keeps them apart.
- **A comment that says `@codex review` on the pull request** gets a code review within ten minutes. Its first round found nine real faults.
- **A gate that is not the first thing on a page behaves differently.** It wakes only when it comes near the window, the browser held on to its empty room when the work behind it grew, and a focus on its button could open the ring and hide that button. Give it `later`. `store.spec.ts` and `keys.spec.ts` watch all three.
- **`key={request.id}` on an approval forgets that an answer is still out.** Leave the key away, as `Desk` does. The workspace site still has one, which is safe there because its runtime answers at once.
- **This machine is short of memory.** Everything heavy ran on GitHub's free runners for public repositories.
