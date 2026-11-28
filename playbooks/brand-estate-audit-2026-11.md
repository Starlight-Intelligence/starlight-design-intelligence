# Brand estate audit: logos, packs and materials (26 November 2026)

Scope: every logo, wordmark, icon and favicon committed across the estate's checked-out repositories, read against the brand packs here and the `logo-system` skill. Evidence: [contact sheet](../docs/evidence/brand-estate-audit-2026-11/logo-contact-sheet.png) (16, 32 and 128px on dark and light, plus a one-colour threshold), produced by [build-contact-sheet.mjs](../docs/evidence/brand-estate-audit-2026-11/build-contact-sheet.mjs). Byte duplicates were found with MD5 hashes.

This is a design audit. It is not trademark clearance, and it approves nothing. The findings are inputs for the owning brand's decision owner.

## Verdict

The doctrine is ahead of the assets. `logo-system`, the generated-asset gate and the brand packs already define a professional practice: vector masters, 16px proof, one-colour proof, lockup families, and 3D as an application only. Most shipped marks fail at least one of those automatic-failure rules. The work now is to execute the existing standard, not to write a new one.

## Findings by brand

| Brand | What ships | Fails | Severity |
|---|---|---|---|
| FrankX | `logo-mark.png` (160 KB) and `logo-full.png` (332 KB). The `-v2` files are byte-identical to the originals. No SVG master exists in the site repo. The mark is an F with a sparkle, set on a baked-in navy tile | Raster-only master (automatic failure). The sparkle is the category's default AI glyph and owns no memory. The tile and glow are needed for recognition. Duplicate "v2" files suggest a version history that does not exist | Critical: the flagship personal brand has no vector identity |
| Starlight (SIS) | The four-point star appears in four different treatments: SIS site (lavender, with an orbit), `.ai` (gold, with a companion dot), Foundry (purple tile), network (green tile). Product Studios uses a skeuomorphic 3D document icon. Communities uses a generic node graph | The `.ai` gold star with the companion dot is the pack's recovered master (`brand-packs/sis/DESIGN.md`). The other three drift from it in colour and geometry. The four-point star also sits in the same visual territory as the most common AI-product glyphs, so the companion dot and its exact geometry carry all of the distinctiveness and must not be dropped | High: one mark, four implementations |
| Arcanea | The app ships a gold gradient A and a separate wordmark that uses a different, purple A with live system text. The OSS repo ships a 588 KB PNG serif-caps wordmark. The pack already notes that the two SVGs disagree and that the product imports a JPG | The gradient A disappears in one-colour. There are three identities across two repos. The wordmark relies on live text | High (the pack already records the conflict, and it is still unresolved) |
| GenCreator | The `brand/logo-system/masters/` folder with README, construction, lockups, do-not and exports docs is the best-run identity in the estate. But the masters favicon is a teal square glyph that does not match the gold G monogram, and `public/brand/gencreator-mark.svg` is a third, blue G-arrow mark | The favicon breaks family coherence. The legacy mark is still public and can be picked up by agents | Medium: the right structure, with leaks |
| Agentic Income | `icon.svg` is an A with an arrow. The brand files are `logo-monogram-3d.jpg` and `logo-lockup-3d.jpg`, both crystal renders | The 3D render is filed as the logo (gate: "rendered or 3D versions are applications") | Medium |
| Agentic Passive Income | A generic checkmark icon, plus a byte-identical copy of Agentic Income's 3D monogram | Brand collision: two brands share one mark. The checkmark owns nothing | High (identity collision) |
| Anime Legends | A full SVG set (horizontal, stacked, icon, mono black and white, wordmark) | The icon's fine concentric geometry turns to noise at 16 and 32px. The horizontal lockup is unreadable below about 200px | Medium: complete family, needs a small-size variant |
| Reality Architect | An arch glyph | Works at every size and in one-colour. Holds up as a model | Pass, pending a lockup family |
| Ocean IS | An 828 KB PNG circular badge | Raster only, illegible small, badge text cannot scale | High for the repo, low priority for the estate |
| FrankX Palace, Blue Life Commons, Claude Skills Library, AI Architect Academy | Placeholder-grade app icons (dot, generic card stack, text-only) | No ownable silhouette | Low until each surface has a launch decision |

## Cross-estate patterns

1. **No single authority for each brand's mark.** Only GenCreator has a `masters/` folder. Elsewhere the "logo" is whatever a site's `public/` or `app/icon.svg` holds, so every new agent session can fork it.
2. **Effects carry recognition.** FrankX (glow tile), Arcanea (gold gradient) and Agentic Income (crystal) collapse in one-colour proof. Glass, chrome and 3D need a flat master underneath.
3. **Sparkles and four-point stars.** FrankX and Starlight both lean on the category's most common AI glyph. Starlight's recovered mark is a founder decision and stays. FrankX's sparkle has no such standing and should not survive a FrankX redraw.
4. **Doctrine contradictions.**
   - `frankx.ai-vercel-website/design.md` makes "premium rounded liquid UI" the default for partner portals. `brand-packs/frankx/DESIGN.md` bans floating glass panels on editorial surfaces. Both can hold only if surface mode decides, so the site's design.md should cite `SURFACE_MODES.md` explicitly.
   - `brand-image-system/runtime/dam/ASSET_MANAGEMENT_SYSTEM.md` recommends R2, MinIO and self-hosted Immich. The estate registry holds R2 ("use Vercel Blob") and records Google Drive as evidence storage. The registry wins. This change corrects the DAM document.
5. **Duplicate and phantom versions.** The FrankX `-v2` files, the shared Agentic monogram and GenCreator's copies of its masters in `public/` all lack a manifest that ties each copy to its master.

## Priority queue

| # | Action | Owner decision needed |
|---|---|---|
| 1 | FrankX: inventory the historical marks (logo-system "Best-of-Brand recovery"), then rebuild a vector master without the sparkle, with three directions | Frank selects the direction |
| 2 | Starlight: make the `.ai` star with companion dot the single master. Re-point SIS site, Foundry and network icons to it. Keep the orbit-star as the named protocol variant (see "Orbital glass" in [brand-asset-operations.md](brand-asset-operations.md)) | None for re-pointing (the pack already decides). Any change to the variant needs review |
| 3 | Agentic Passive Income: stop shipping Agentic Income's monogram. Decide whether it becomes a sub-brand lockup of Agentic Income or gets its own mark | Brand architecture call |
| 4 | Arcanea: resolve the A (one geometry), produce a flat one-colour master, and outline the wordmark. The cinematic crystal A becomes an application | Frank, through `/lock-decision` if canon is touched |
| 5 | GenCreator: bring the favicon into the G family, and retire `public/brand/gencreator-mark.svg` behind a manifest | GenCreator owner |
| 6 | Anime Legends: draw a 16 and 32px simplified icon | None |
| 7 | Every brand: adopt the `identity/logo/` contract and a `brand-manifest.json` ([brand-asset-operations.md](brand-asset-operations.md)) | None |

No asset was changed by this audit. Repointing site icons happens in each owning repository, one branch per brand.

## Deployed placements checked on 28 November 2026

The original priority queue above is the 26 November record. Subsequent browser and source checks change several implementation decisions. Each link below goes to the repository that owns the placement.

| Surface | Observation and disposition | Implementation or decision |
|---|---|---|
| Institutional star | Retain the companion-star. Seven SIS, Foundry and Network placements have proposed exports from the owning geometry. Retain the earlier protocol variant in its archive. The companion dot is weak at 16 CSS pixels. | [SIS and Foundry](https://github.com/Starlight-Intelligence/Starlight-Intelligence-System/pull/648), [Network parity](https://github.com/Starlight-Intelligence/starlight-network/pull/9), [Network build check](https://github.com/Starlight-Intelligence/starlight-network/pull/10). Changing the optical cut requires review. |
| FrankX | The cyan F and faceted animal both have production consumers. The workshop served an empty favicon and its clean URL failed to load its worksheet script. Seven separately inspected editorial pages declared unavailable social artwork. Retain both brand sources pending selection. | [Workshop](https://github.com/frankxai/frankx.ai-vercel-website/pull/1363), [social metadata](https://github.com/frankxai/frankx.ai-vercel-website/pull/1364). Frank selects a master and scope. |
| Agentic, Agentic Passive and Disruptive Passive Income | The same crystal bytes appear in three repositories. The legacy Disruptive deployment uses them in its navigation. Its custom domain is served by a different project. Remove the hub's publisher logo from the Passive spoke and use its existing checkpoint for its install tiles. | [Passive spoke](https://github.com/frankxai/agenticpassiveincome/pull/82). Separate mark versus sub-brand lockup remains a brand architecture decision. |
| Arcanea | The crystal and teal install artwork are distinct existing placements. The manifest advertised a missing 512px PNG on 362 sampled routes. Restore the export from the existing 192px tile. Preserve historical directions as references. | [Install tile and regression](https://github.com/Arcanea-Labs/arcanea-ai-app/pull/793), [editable four-placement comparison](https://www.figma.com/design/oRqlKKNwWyaNwUqdAGSymq?node-id=88-13). Master and wordmark selection require a separate named decision. |
| GenCreator | The blue G still has a JSON-LD consumer. The gold G remains a candidate. Preserve both while the owner resolves brand scope, then migrate each consumer explicitly. | [Historical decision record](https://github.com/frankxai/agentic-ops/pull/641). [Field Notes](https://github.com/frankxai/gencreator.ai/pull/394) is an independent product change. |
| Anime Legends | Existing 16px and 32px owning cuts were available. Use these for the proposed browser exports. The 16px seal remains dense. Preserve the simpler optical study for a human comparison. | [Optical proof and export PR](https://github.com/Arcanea-Labs/AnimeLegends/pull/89). Full application preview requires the hosting integration to access the transferred private repository. |

The repository pass indexed 5,285 asset and metadata records across 62 repositories and 70 revisions. The runtime pass found 22,203 placements across eligible public documents, including declared icons, manifest entries and social artwork. Of those placements, 10,394 matched a blob in the observed serving revision. The two passes count different things. The remaining placements include generated endpoints, transformed or inlined assets and unresolved sources. Approved geometry, rights and named approvers each require independent evidence.

The [merged Living Library](https://github.com/Starlight-Intelligence/starlight-design-intelligence/pull/97) already has an [Orbital Glass specimen](https://github.com/Starlight-Intelligence/starlight-design-intelligence/pull/121). [Reduced-transparency relief](https://github.com/Starlight-Intelligence/starlight-design-intelligence/pull/135) extends that specimen. The owning PR records the distinct MaterialReview image gate and the candidate's own verification.

The three recovered creative boards are indexed in their [editable source comparison](https://www.figma.com/design/mzTTdVtBZ6LNSS2Q1Hy8Nu?node-id=33-540). Noble Machines, Living Glasshouse and Prismatic Tide remain creative references. Release and master decisions are tracked under [design authority reconciliation](https://github.com/frankxai/agentic-ops/issues/550).

### Optical, runtime and enforcement proofs

- The [editable material application comparison](https://www.figma.com/design/oRqlKKNwWyaNwUqdAGSymq?node-id=92-13) pairs the physical 64 mm lens with actual Chromium captures of the normal and solid relief treatments. The captured studio environment is [Greg Zaal's CC0 Studio Small 03](https://polyhaven.com/a/studio_small_03). The colour master SHA-256 is `a808c62c147e7e9fdeb6af4404e4f3d90884340c9bd6aea641763d2c5e108c23`. The rendered PNG SHA-256 is `33b43b8f992ccd56f6a9d9d93cfa5e4e882a3b77ec7415bc4231c71f5caca66e`. The lens remains a private application study.
- [Passive Income chapter contrast](https://github.com/frankxai/agenticpassiveincome/pull/83) moves the four large chapter numbers from 1.65:1 to 4.32:1 on mobile and desktop. [FrankX Atlas diagram recovery](https://github.com/frankxai/frankx.ai-vercel-website/pull/1365) repairs two SVGs that returned HTTP 200 but failed the article's native image decode.
- The existing [Arcanea Storyteller change](https://github.com/Arcanea-Labs/arcanea-ai-app/pull/794) was independently exercised at 390px and 1440px. The observed denied-provider and retry states preserve the selected character, original user turn and attachment. No authenticated success was used as evidence.
- The existing [kernel transfer migration](https://github.com/Starlight-Intelligence/starlight-design-intelligence/pull/134) covers Arcanea's repository owner change. [Network's build preflight](https://github.com/Starlight-Intelligence/starlight-network/pull/10) covers three identity exports and two tamper cases. Branch settings and adoption by every downstream repository remain unverified.

The per-source disposition table resolves all 5,285 records to 5,252 retain, 28 refine, three replace and two archive. Of the retain decisions, 4,463 preserve source pending assessment and 724 recommend retaining a byte-matched public placement while visual and rights review remain open. Three records contained a named approver. These counts do not confer new publishing permissions.

### Publisher, editorial and adoption follow-through

An independent structured-data pass re-fetched 2,530 unique requested URLs. It parsed 4,269 JSON-LD blocks and found logo declarations or references on 1,450 URLs. GenCreator's blue G appeared on 178 and the Passive Income hub JPEG on 17. FrankX used a 1200 × 630 workspace share card as a publisher logo on 289. That publisher treatment awaits its own identity decision. Two other logo URLs returned HTTP 404.

| Observed placement | Owning follow-through |
|---|---|
| FrankX catalogue declared missing hero files for 22 articles | [Match the article's own covers and restore keyboard access](https://github.com/frankxai/frankx.ai-vercel-website/pull/1366) |
| Two missing teaching diagrams had their complete sequence in the article | [Original mobile-readable vector illustrations](https://github.com/frankxai/frankx.ai-vercel-website/pull/1367) |
| FrankX Shorts VideoObject and RSS used an unavailable logo | [Remove the missing optional image from Shorts](https://github.com/frankxai/frankx.ai-vercel-website/pull/1368) |
| Arcanea's engineering article used an unavailable publisher and social image | [Keep the publisher identity and restore the article-specific social card](https://github.com/Arcanea-Labs/arcanea-ai-app/pull/796) |
| Academy static documentation pointed to the wrong GitHub Pages owner | [Restore the owning artwork for 22 documents and correct learner links](https://github.com/frankxai/ai-architect-academy/pull/123) |
| Arcanea transferred repositories while its validator still referred to the former caller | [Downstream contract migration](https://github.com/Arcanea-Labs/arcanea-ai-app/pull/795). The GitHub Actions design workflow was manually disabled at inspection. |

The [Arcanea state storyboard](https://www.figma.com/design/SOKZn0OuBdsS2fJXa585LU?node-id=110-100) contains actual reduced-motion screenshots of pending, provider denial, retry and the sign-in route. The [editable Starlight optical source](https://drive.google.com/file/d/1iVQO64Yq0-G7HO4yXRAUQY0d23oFHbqf/view) is filed in the Creative Vault's agent outputs. Its ZIP SHA-256 is `0ead9a31ef5450423c2770dd26e983a56d6394704a48920404c8e8762b89bbb1`. These are review artifacts.
