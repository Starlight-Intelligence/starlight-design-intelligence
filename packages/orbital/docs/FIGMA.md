# Orbital in Figma

By Claude Opus 5.6, 22 December 2026. The code is the source. Figma shows it and lets you compose with it.

**Where:** [the Starlight brand studio file, page "BUILD · 21 Orbital design kit"](https://www.figma.com/design/m2wi20fAoCgFOKGXkJJGAm?node-id=319-110). It is one new page in the file that already holds the Starlight brand, its icons and its agent application kit. Nothing that was there was changed.

## What you can edit there

| In Figma | Variants and properties | In code |
|---|---|---|
| Orbital / Orbit | 10 states | `kit/identity/Orbit.tsx`, `state` |
| Orbital / Button | 4 tones, 2 sizes, label | `kit/ui/Button.tsx`, `tone` and `size` |
| Orbital / Step | 5 states, title, note | `kit/ax/Steps.tsx`, `Step.state` |
| Orbital / Finding | 4 kinds of support and one opened, claim | `kit/ax/Findings.tsx`, `Claim.support` |
| Orbital / Approval | ready, and changed after the check. Action, why, if not, undo | `kit/ax/Approval.tsx` |
| Orbital / Letter | text, versions, marked changes | `kit/ax/Letter.tsx` |

The board "One kit, three looks" is built from instances of these parts. To put a frame in another look, select it and change the mode of the collection "Orbital".

The board "Five sites, as pictures" holds ten screenshots of the running pages, desktop and phone. They show where the parts end up. They are pictures, so nothing in them can be edited.

## Names

One name, three spellings. `kit/tokens.json` writes the other two, so they cannot drift apart:

| Token | Figma variable | CSS |
|---|---|---|
| `ground` | `color/ground` | `var(--ground)` |
| `pearl-text` | `color/pearl-text` | `var(--pearl-text)` |
| space 4 | `space/4` | `var(--space-4)` |
| cut radius | `radius/cut` | `var(--radius-cut)` |

There are 20 colours, 9 spaces and 3 radii in the collection "Orbital". Its modes are Midnight Meridian, Porcelain Eclipse and First Light. In code those are `data-expression="meridian"`, `"porcelain"` and `"first-light"`. Every variable carries its CSS name, so Figma's developer view shows the right one. `kit/figma-variables.json` is the full list, written by `node scripts/build-tokens.mjs`.

## What Figma cannot show

- **The narrow headline of Porcelain Eclipse.** The code sets Instrument Sans at 76 percent of its width. Figma has only the normal width, so headlines look wider there. Judge them in the browser.
- **Anything that moves.** The ring you pass through, the light across the desk, the pearl on its way round.
- **Glass.** The decision sheet is solid in Figma and see-through in the browser, where work really passes behind it.
- **The receipt, the masthead and the film stages** are in code only.

## When a token changes

1. Change `kit/tokens.json` and run `node scripts/build-tokens.mjs`.
2. Give a coding agent with the Figma connector `kit/figma-variables.json` and this page, and ask it to update the collection "Orbital" by name.
3. Look at the board in all three looks.
