# Arcanea Brand Design System & Cinematic Guidelines

> Shared guidance for Arcanea world content and creator surfaces.
> Read [SOURCE_AUTHORITY.md](SOURCE_AUTHORITY.md) before applying this pack.

## Authority and surface

The owning product is `Arcanea-Labs/arcanea-ai-app`. Its pinned main `79f3fb25`
names `AGENTS.md`, `TASTE.md`, `DESIGN.md` and the product token package as visual
sources. Those documents contain unresolved conflicts. The shared pack records
the agreed roles and remaining gaps; it grants no new identity or release approval.

- Creator-tool chrome follows the product's restrained interface contract. Keep
  mythic characters, worlds and lore in the work the creator makes.
- World and lore compositions follow the selected canonical subject and its
  actual references. A cinematic scene does not dictate application chrome.
- Resolve current product tokens and desktop/mobile specimens before adoption.
  The product's background references differ and need owner reconciliation.

---

## 1 · Mood & Aesthetic Principle
- **Core Thesis:** Arcanea is a creative operating system for world-building. Generating visitable, persistent, ownable universes with history, character rosters, custom music, and visual canon.
- **Mood:** Dark cinematic premium. Epic, soulful, wondrous, and sovereign. Think Denis Villeneuve, refined mythic fantasy, and Refik Anadol data-poetry.

---

## 2 · Color roles

The product's `TASTE.md` and `packages/design-system/src/tokens.ts` agree on
teal, blue and gold. Aquamarine is an additional declared package token.
These are source references, not a new runtime palette. Resolve actual application
tokens and acceptance before a new placement:

```yaml
colors:
  atlanteanTeal: "#00bcd4"
  cosmicBlue: "#0d47a1"
  arcaneanGold: "#ffd700"
```

Additional source token: package `brand.aquamarine` is `#7fffd4`. It remains a
reference outside the agreed palette block; no new placement is approved here.

Background remains unresolved: `TASTE.md` names `#09090b`, the package's
`cosmic.void` is `#0b0e14`, and the older cinematic `DESIGN.md` names `#05070f`.
Preserve existing product behavior until the owner reconciles the references.
Realm and character colors remain governed by locked canon and the selected scene.

---

## 3 · Typography
- Display and interface body: Geist, following the owning product's declared roles.
- Editorial accent: Instrument Serif; code and data: Geist Mono.
- Use sentence case in interface labels and headings. Preserve existing identity
  artwork until its own approval; interface casing does not redraw a wordmark.
- Select sizes from real copy, hierarchy and mobile specimens. Record exact font
  files, rights, weights, fallbacks and computed-font proof before a new production
  use. These family references establish no font distribution or embedding rights.

For product icons, the owning `TASTE.md` specifies Phosphor duotone and SVG brand
references for third-party tools. Before a new adoption, record the exact package
and version, upstream license/file and artifact hash. Verify the exported SVG,
optical size, stroke/weight, accessible label and actual states; keep the required
public-action approval record. No package version, rights or rendered icon was
verified here. Emoji and Unicode glyphs do not substitute for interface icons.

---

## 4 · Depth, Elevation, and Atmosphere
- World imagery may use spatial layers and subject-specific lighting when they
  make the selected world readable. Inspect the exported result and small crops.
- Creator-tool controls use the owning token system, clear hierarchy, keyboard
  focus and explicit working/error/recovery states.
- Reject generated filler, ornamental chrome and lighting required to read text.

---

## 5 · Motion Signature
- Read `MOTION.md` with the owning product's current motion contract. Name the
  task improved by each transition; repeated creator actions must remain quick.
- Cinematic world reveals need a static/reduced-motion equivalent, interruption
  recovery and measured performance. Long entrances are not an interface default.
- Lore animations must preserve navigation, focus and legible final states.

---

## 6 · Existing identity and media execution

The product currently imports `apps/web/assets/brand/arcanea-mark.jpg`. It is a
composed crystalline mark/wordmark application. The two public SVGs have different
symbol geometry, and the wordmark uses live system text. Their existence supplies
no approved vector family or small-size/export proof. Preserve the current product
asset; follow the source audit before reconstruction or new placement approval.
The assets have distinct constructions; neither SVG supersedes or validates the
other or the product-selected raster. The owner must reconcile the intended family.

Higgsfield tools and skills are prohibited by Frank's current instruction. Older
source paths and generation records remain historical evidence. Do not execute
their pipelines or fabricate missing provenance.

For new authorized visual work, select an available native image, Nano Banana or
Veo pipeline only after current model/cost and machine admission checks. Preserve
locked canon, use existing approved assets where appropriate, and write the exact
prompt/model/provider/seed/session sidecar beside each new image plus both required
ledgers. Verify the exported artifact and required independent/human approval.
No generator, asset, production font or new identity was approved by this correction.

## The material budget is countable

Arcanea's restraint was a sentence: one gold accent, few glass surfaces. It is now
`materialBudget()` and `MaterialBudget` in `@starlight/materials`
(`packages/materials/src/budget`, PR #143), with the cockpit's numbers as the default ceiling:
**three glass surfaces, one metal accent**.

- `materialBudget({ glass, metal })` returns the used count against the allowed count and a named
  violation when one is exceeded (`glass 4 > 3`, `metal 2 > 1`);
- negative and fractional counts are floored to zero, because a half surface is not a surface;
- a surface may declare its own limits, and the default is the strictest measured example in the
  estate rather than an invented average.

The component renders the two rows and is `role="status"`, so a violation is announced when a control
changes it. It belongs in a review or a lab, not on a public marketing page: it is an instrument for the
maker. Where a cinematic page needs more glass than the ceiling allows, that is a decision to record in
this pack, not a number to quietly exceed.
