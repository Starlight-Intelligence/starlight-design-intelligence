# The Orbital language

By Claude Opus 5.6, 22 December 2026, from the six Orbital Glass boards Frank approved.

## The idea

A star, a path around it, and a pearl on the path. In the pictures that is a sculpture. In the product it is a sentence: somebody asked for something, somebody is working on it, and at one point on the way round it needs a person.

So the orbit is an instrument. The far half of the path runs behind the centre, and that is work nobody has to watch. The near half crosses in front, and that is the part that belongs to you. When someone who did not do the work has checked it, a second orbit appears. The double-orbit boards mean exactly that.

## Three looks

| | Midnight Meridian | Porcelain Eclipse | First Light |
|---|---|---|---|
| Speaks for | A product, work in progress | An institution, a private room | One person |
| Ground | `#04070e` | `#efede7` | `#ecdacb` |
| Type | Instrument Sans, slightly narrow | Instrument Sans, condensed | Instrument Serif |
| Light | From behind, through cobalt | Across a white wall | Low, through clear glass |
| Never | Neon, star fields, HUD lines | Gold trim, marble, monograms | Cream with terracotta |

Sizes, spacing and layout are shared. A page may change its look at a section, when the speaker or the subject changes. In code a look is an expression, set with `data-expression`.

## Eight rules

1. **One light.** Every edge, shadow and tilt follows 23.5 degrees.
2. **Glass only where something passes behind it.** Text on glass still reaches 4.5 to 1 with white paper behind it.
3. **Colour means somebody is working or waiting.** The pearl is reserved for running, chosen and waiting.
4. **The near side belongs to a person.** Approvals come to the front. Nothing else does.
5. **Nothing floats.** Columns hang on one line, forty parts from the left. Lists are ruled. Cards are the exception.
6. **One film a page.** A page may open with a film, and a person can stop it. After that, things move because somebody scrolled or pressed something.
7. **Containers are cut, controls are round.** Three pixels against a full radius.
8. **Say what is not known.** Not found, unconfirmed, out of date and over the limit have their own words and are drawn as carefully as success.

## Film

The films come from the same Blender scenes as the pictures, so glass, light and angle always match. There are two kinds.

- **A loop** plays while somebody looks at it: the pearl going round, sun through a lens. A still is there first and stays there for people who asked for less motion or less data. It always has a button that stops it.
- **A scroll film** moves with the hand: through the ring, or through one day of light. The frames load after the page has arrived. If they are late the page works without them.

A film has to show something words would need a paragraph for. The way through the ring shows that something real lies behind the beauty. The day shows calm. A film that only looks good is left out.

## What it avoids

Capitals for labels, small headings above headings, one coloured word in a headline, numbers on things that have no order, arrows after links, identical rounded cards, gradient text, everything fading upwards, a glow with no source. A page that needs one of these has a content problem.

## Writing

Sentence case. Short words. A button says what happens and keeps that name everywhere. Errors say what is safe first. Never a testimonial, a customer logo or a number that nobody can check.

## Adding a part

1. Give it one job, and a sentence for when to leave it out. That goes in `kit/parts.json`.
2. Use the names in `kit/tokens.json`. No new colours in a component.
3. Draw its bad day first: empty, waiting, failed, unknown.
4. Add a demo in `app/docs/demos`. The tests then run it in all three looks.
5. Run `pnpm registry`.

## What was looked at and set aside

- **`agent/claude/orbital-glass-system`** (9 December 2026, never proposed for merging) is an earlier console system on the same boards. Its gold accents, star field, italic accent words and numbered headings are at odds with the boards and with rule list above, so its look was not reused. Its best ideas were: a check that fails on a known bad example, contrast measured in tests, and the rule that every movement has to name its job. The branch was left as it is.
- **Vercel's original AI Elements** ends in November 2026 by its own notice. The kit stands on the UI SDK for behaviour and draws its own agent parts.
- **WebGL everywhere.** The glass is rendered once in Blender and shipped as pictures and film. One small shader adds a pass of light on Starlight's own star, and is skipped when motion is turned down or WebGL is missing.
- **A star in 3D.** We modelled the four-pointed star and set it beside the approved picture. It did not match, so the approved picture stays.

What we learned from other sites, and where each decision comes from, is in [REFERENCES.md](REFERENCES.md).
