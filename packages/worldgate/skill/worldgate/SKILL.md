---
name: worldgate
description: Use when building or changing a website for a story world, a game or an AI product with the Worldgate kit, or when someone asks for a story map, codex, spoiler gate, reading order, launch phase, faction quiz, agent run log, mandate or crest.
---

# Worldgate

1. Find out which buyer this is: author, game studio or AI product. Run `node scripts/make.mjs <author|game|product> <new folder>` and work there.
2. Ask for the real material before writing any: book titles, shop links, dates, specs, a recorded agent run. Do not invent reviews, sales figures, dates or quotes.
3. Edit the content file first. Change layout only when the content does not fit.
4. Set the look with `data-world` and the tokens in `worldgate.css`. Keep text pairs at 4.5 to 1 or better. `pnpm test` checks this.
5. For codex entries, write a first line that is safe for a stranger. Mark every later line with the step that reveals it. Run the tests: they fail if a hidden name shows up in open text.
6. Sentence case everywhere. One main action per screen.
7. Before you hand over, open the page at 390 and 1440 wide, with a keyboard, and with reduced motion on.

Things an assistant must leave to the owner: prices, the licence, turning on a model, publishing.
