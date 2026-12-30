# Living design audit: live pages, capabilities, first fix (8 December 2026)

Scope: the production pages this session could reach, read against the FrankX and SIS brand packs, `taste.md`, the anti-slop checklist and the editorial gate. It follows the [November brand estate audit](brand-estate-audit-2026-11.md), which reached the same verdict for logos: the doctrine is ahead of the shipped surfaces. This audit approves nothing. Findings are inputs for each brand's decision owner.

Evidence: [1440 px first viewports](../docs/evidence/living-design-audit-2026-12/) and [per-page metrics](../docs/evidence/living-design-audit-2026-12/metrics.json) from [capture.cjs](../docs/evidence/living-design-audit-2026-12/capture.cjs) (Playwright, 375 / 768 / 1440, network idle plus 1.5 s).

## Coverage

| Reached | Not reached, and why |
|---|---|
| frankx.ai: `/`, `/blog`, `/products`, `/ai-architecture`, `/music`, `/prompt-library` | agenticincome.ai, gencreator.ai, arcanea.ai, arcanea.academy, animelegends.ai: the session's egress proxy refused each host (HTTP 403). These need the same capture from an environment that allows them. |
| starlightintelligence.ai: `/`, `/platform`, `/start` | |

No page returned an error status. None scrolled horizontally at 375, 768 or 1440.

## Findings

Classes follow the brief: aesthetic, editorial, interaction, functional. Only findings checked by eye on the capture or verified in the DOM are listed.

| Page | Class | Finding | Severity |
|---|---|---|---|
| frankx.ai/music | Functional | The hero's only control sent visitors to Suno; nothing played on the page, though the site player holds 61 tracks with verified owned streams | High, **fixed in draft [frankx.ai-vercel-website#1454](https://github.com/frankxai/frankx.ai-vercel-website/pull/1454)** |
| frankx.ai/music | Editorial | Internal production language on a public page: "swarm-owned media pipelines", "platform-ready sales paths"; below the hero, "Swarm pods" with "outputs per week" | High. Hero fixed; lower sections open |
| frankx.ai/music | Aesthetic | Gradient text H1, a 15%-opacity decorative character image, an empty glass card | Medium, fixed |
| frankx.ai/music | Interaction | Three near-equal hero CTAs, two of them tools rather than music; 15 icon-only Suno links below the hero have no accessible name | Medium. CTAs fixed; links open |
| frankx.ai/ai-architecture and starlightintelligence.ai | Editorial | Both H1s use the same formula: "Your next idea. Built as a system." and "Your next idea has company." Two brands, one sentence shape, which fails the name-swap test across the estate | Medium. Needs an owner call on which brand keeps it |
| frankx.ai/products | Editorial | "Write the Book Your Soul Came Here to Write" as a flagship card title conflicts with the FrankX "no guru authority" rule | Medium |
| frankx.ai/products | Aesthetic | Gradient text on the H1's second line. Card thumbnails are rendered UI mockups with 6 to 8 px text that cannot be read at display size | Medium |
| frankx.ai/blog | Functional | 302 images, 290 without `width`/`height` attributes; 596 elements with `backdrop-filter`. Both are layout-shift and paint-cost risks on a page that grows | Medium. Needs a measured Lighthouse run before any claim about scores |
| frankx.ai (site-wide) | Aesthetic | `backdrop-filter` on 57 elements of the homepage. `taste.md` refuses glass without imagery underneath | Low until counted per section |
| starlightintelligence.ai | Aesthetic | The strongest art direction captured: a named cast with a clear job each, serif accent, honest "Preview" and "Concept artwork" labels, a pausable film. It is the reference for character-led pages | Pass |

The homepage (`/`) was captured but not scored: it is a protected surface under `HOMEPAGE-PRESERVATION-CONTRACT.md`.

## Capabilities the brief asks for, and who already owns them

The brief asks for skills for creative direction, visual intelligence, character development, editorial intelligence, motion engineering, experience architecture and independent evaluation. Each one exists in this repository. No new skill, agent or pack is proposed; agentic-ops guardrail 8.5 also forbids new machinery before a paid receipt.

| Requested | Existing owner |
|---|---|
| Creative direction | `skills/visual-research-and-direction` (exactly three directions), `skills/taste-studio`, `skills/design-orchestrator` (routing) |
| Visual intelligence | `skills/infogenius`, `brand-image-system/`, `evals/generated-asset-quality-gate.md`; asset provenance in the `visual-intelligence` repository |
| Character development | `skills/design-character-lineage`, `skills/review-character-continuity`, `skills/bind-character-runtime`, `playbooks/character-canon-retrieval.md` |
| Editorial intelligence | `skills/editorial-articulation`, `skills/design-editorial-experience`, `evals/editorial-articulation-gate.md`, each brand's `COPY.md` |
| Motion engineering | `skills/motion-and-interaction`, `evals/motion-purpose-gate.md`; per-site `gpu-surface` and `motion-system` |
| Experience architecture | `skills/design-companion-journey`, `skills/conversion-clarity`, `playbooks/design-decision.md` |
| Independent evaluation | `skills/outside-judge`, `skills/review-living-design`, `evals/frontier-experience-review.md`, `evals/web-release-gate.md` |
| Anti-slop | `skills/anti-slop-frontend`, `evals/anti-slop-checklist.md` |

The gap is execution, not capability. The `/music` page had every one of these available and still shipped gradient text and internal vocabulary, because nothing ran them against the live page.

## Model benchmark

`benchmarks/infogenius/` already benchmarks deterministic SVG renders against a rubric (8 of 10 briefs rendered, none independently reviewed). A generated-image comparison across GPT Image, Gemini (Nano Banana) and a specialist model on identical briefs was **not run**: it spends provider credits, and spend is a human-gated action in this repository's contract. The ready path when approved: reuse `benchmarks/infogenius/briefs.json` (briefs 1, 5, 6), score with `benchmarks/infogenius/RUBRIC.md` and `evals/generated-asset-quality-gate.md` (26/30 plus hard gates), one reviewer from a provider other than the maker, cost recorded per render.

## Ownership across harnesses

One writer per branch and repository, per the estate contract. This session's claims:

| Scope | Harness | Branch |
|---|---|---|
| frankx.ai `/music` hero | Claude | `ccr-3fa255e5-jabvzc` |
| This audit | Claude | `ccr-3fa255e5-jabvzc` |

Open slices that another harness can take without overlap: the `/music` lower sections (copy and unlabelled links), the shared H1 formula (needs an owner decision first), `/products` card titles and thumbnails, `/blog` image dimensions with a measured performance baseline, and a capture of the five unreachable sites.

## Next actions, ranked by value per minute

1. Frank: listen to the three proposed `/music` hero tracks on the Vercel preview and confirm or swap them. Blob-hosted playback could not be verified in this sandbox.
2. Decide which brand keeps "Your next idea …" and rewrite the other H1.
3. `/music` lower sections: remove the swarm and production vocabulary; label the icon-only links.
4. Capture agenticincome.ai and gencreator.ai (both tier A or B) from an environment that can reach them, then score them against the same classes.
5. Approve or decline the generated-image benchmark spend.
