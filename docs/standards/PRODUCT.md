# Product standard: starlight-design-intelligence

Who it serves: designers and agents who build FrankX, Starlight and Arcanea pages, and people reusing the open kernel.
What a reader gets first: the brand pack or skill for their task, ready to apply.
What this repo must never do: publish private strategy, unlicensed assets or an unapproved brand line.

## Targets

Each row is a number, the command that measures it and where the number comes from.

| Target | Number | Measured by |
|---|---|---|
| Living library JavaScript, gzip | 150,000 B max | `npm run build && npm run check:budgets` |
| Living library CSS, gzip | 25,000 B max | `npm run build && npm run check:budgets` |
| Living library fonts | 600,000 B max | `npm run build && npm run check:budgets` |

Run the commands inside `examples/sis-living-library`. The limits are the ones already asserted in its `scripts/check-budgets.mjs`. They cover build size, not field speed.

## Done means

A change is done when `.claude/skills/verify` passes, every target holds, and a stranger can follow the acceptance criteria in the PR.
