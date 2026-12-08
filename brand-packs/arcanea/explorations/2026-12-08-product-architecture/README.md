# Arcanea product and brand architecture, 8 December 2026

Status: proposal for founder review. Nothing here approves an identity, an asset, a price, a deployment or a canon change. It extends the decided platform model in `Arcanea-Labs/arcanea-ai-app:docs/architecture/ARCANEA_WORLD_PLATFORM_2026-10-30.md` ("the world is the durable product") and does not replace it.

Evidence base: production captures of www.arcanea.ai taken through a browser scrape on 2026-12-08 (`captures/`), the `Arcanea-Labs/arcanea-ai-app` checkout at `9cb32729d88378e2c2840f83e1bbbebd7a1e3f68`, `frankxai/arcanea`, `frankxai/arcanea-academy`, Vercel and Figma read-only metadata, and this pack. The screen inventory is `portfolio/screen-atlases/arcanea.json`; the 72 interface briefs are `briefs/2026-12-08/arcanea.json`; the reference library is `references.json` and `references.md` here (70 records).

## Recovered state

- **Production is behind main.** www.arcanea.ai serves dpl_2JjCWzAb6q5KnTzUH6LWh1qKa8h2, built 2026-11-19 from branch agent/codex/academy-directors-study-release-20261120 (f6a9d745). Main is 9cb3272 (2026-12-07). About 50 merged PRs, including #799 materials, #805 World Seed, #811 CollectionView, #820 Open Worlds and #804 The Ascent, have never been built from main to production. Last production deploy from main: #716 on 2026-11-06. _Source: Vercel project prj_90OIWsAmfeswv8IG8WxqEAFefTOV, team team_q6LNT6rnFRlqlcjBJ2Wxz6PE._
- **No revenue path is live.** Billing is fail-closed: Polar requires ARCANEA_BILLING_ENABLED plus token, webhook and product ids; Stripe tiers are 'pre-stage (not for sale)'. Every shop edition is priceState proposed. Snapshot 2026-10-05: 28 profiles, 0 worlds, 0 creations, 1 subscriber (current counts unverified). _Source: apps/web/lib/billing/catalog.ts:256-273; lib/billing/stripe-gate.ts; docs/strategy/ARCANEA_REVENUE_ARCHITECTURE_2026-10-05.md._
- **The product decision on record.** 'The world is the durable product; a chat, model, avatar, editor or cloud account is one way to work with it.' Six workspace views: Overview, Atlas, Codex, Creations, Timeline, Activity. Character, companion and worker identities stay separate. Positioning on 2026-10-16: original universe and creator-owned platform, with Arcanea as the reference world. Entertainment-first versus creator-first is not locked. _Source: docs/architecture/ARCANEA_WORLD_PLATFORM_2026-10-30.md; planning-with-files/CURRENT_BACKLOG_2026-10-16_CREATOR_LAUNCH.md._
- **Much of the creator surface is a shell.** Real: chat, worlds/create to save to /worlds/[slug], studio/image and imagine, author studio, projects and docs, prompt books, voice, MCP, registry, auth, dashboard. Marketing shells: /studio hub, cinema-studio, music-studio, canvas. Simulated with setTimeout: studio/video, studio/audio. /games is linked from platform-studios.ts:106 and does not exist. _Source: lane-A inventory of apps/web/app (94 route dirs, 207 API route files, 23 permanent redirects)._
- **Consumer surfaces are large and static.** Books (22 works in draft, readable by chapter), lore, library, living-lore, gallery, records and constellation have no persistence or UGC. The production /worlds page opens behind a 3-step first-visit modal. /shop is the most finished editorial surface. _Source: Production capture 2026-12-08; lane-A inventory._
- **No approved visual canon masters.** Guardian visual audit is STAGING and forbids a definitive Ten-Guardian image. ROUND_01_VISUAL_ACCEPTANCE_MATRIX_2026-08-25 is 'prepared-not-authority; all media calls held' with no winning style. guardians/v4/manifest.json records size only. brand/README.md points at a MANIFEST.json that does not exist. VIS cast registry (PROPOSAL) lists 27 arcanea.* characters, 21 canon-locked. _Source: planning-with-files/arcanea-visual-authority/; apps/web/public/guardians/v4/manifest.json; visual-intelligence cast registry._
- **Model routing is split.** Chat routes through direct providers and OpenRouter (24 references; estate policy calls it migration debt). Only image and video use Vercel AI Gateway. _Source: app/api/ai/chat/route.ts:181-184; lib/gateway/catalog.ts; lib/imagine/generate.ts._
- **World data exists, partly.** Supabase: worlds (repo_url, hosting_tier, last_indexed_sha), world_characters, locations, factions, events (activity log), forks, collaborators, assets and asset_links (sha256, model, seed), lore (canon_level), books, chapters, drafts, project_doc_versions. Missing: magic system, artifact, story-time timeline, canon proposals and change sets. RLS: private worlds owner or collaborator only; unlisted readable by anyone; isolation untested. The character API inserts title, origin_class and personality, which the migration does not define. _Source: supabase/migrations; SCHEMA.md; lane-A inventory section 3._
- **The interchange contract exists.** @arcanea/world-sdk World Repo Standard 1.0.0 (manifest, provenance, license, hosting tier). GenCreator PR #418 exports private world productions to world.arcanea.json, tested against arcanea-ai-app@65b58292. _Source: packages/world-sdk/src/world-manifest.schema.json; frankxai/gencreator.ai#418._
- **Nav does not match the product centre.** Nav on main: Shop, Worlds, Explore, Install, Blog, Pricing. No Studio, Create or Books item. Main homepage pitches 'Build persistent world graphs with autonomous agents' with an 'AI lab' badge and an emerald accent, off the TASTE.md teal spine; 17 sections below the fold. _Source: components/navigation/navbar.tsx:33-176; apps/web/app/page.tsx._

## Named products

| Name | What exists | Recommendation |
|---|---|---|
| Arcanea Studio | Route /studio (hub is a marketing shell) and the Studio pricing tier | Keep as the creator product name and route |
| Arcanea Worlds | /worlds: Living Worlds gallery plus /worlds/create and /worlds/[slug] | Keep /worlds as the shared world gallery; do not make it a separate brand |
| Arcanea Engine | Strategy and org naming only; the real engine is @arcanea/world-sdk, the MCP server and the World Context Gateway | Use as the developer-facing name at /developers |
| Arcanea Labs | GitHub org Arcanea-Labs owns the production repo | Organizational identity only; never navigation |
| Aetherforge / Open Worlds | Static game proofs in public/showcase plus docs/aetherforge (#812, founder acceptance pending) | Consumer 'Play' destination once accepted |
| Atelier | Notion 'Starlight Atelier' review space; PR #767/#821 Genesis collector review | Internal review space, not a product |
| Records | Static music page /records | Consumer 'Listen' item; archive-repo question open |
| Living Library | Unwired package packages/os; /library is static | Keep /library as reading content |
| Nexus, Expeditions | Lore terms only (April docs) | Do not launch as products |
| Living Gallery, Emporium | Not found in any repo | Do not launch; /gallery and /shop already cover them |

## Three architectures

Scores run 1 to 5; engineering cost is inverted, so 5 is cheapest.

| Criterion | A Entertainment-first | B Creator-first | C Dual entrance |
|---|---|---|---|
| Audience clarity | 4 | 3 | 5 |
| SEO | 5 | 3 | 4 |
| Conversion | 2 | 4 | 4 |
| Recurring revenue | 2 | 5 | 4 |
| Engineering cost (5 = cheapest) | 4 | 3 | 3 |
| IP separation | 5 | 3 | 5 |
| Long-term brand equity | 4 | 3 | 5 |
| **Total** | 26 | 24 | 30 |

- **A · Entertainment-first.** Arcanea.ai is the universe; Studio is a link in the corner. For: Uses the most finished surfaces (books, lore, gallery, shop). Strong long-tail SEO from 22 works and codex pages. Against: No live consumer monetisation exists, and the only recurring plan (Creator) is creator-side. A reader-led home buries the one job with a revenue path.
- **B · Creator-first.** Arcanea.ai is a worldbuilding studio; the Arcanea universe is its flagship example. For: Matches the recorded decision (the world is the durable product) and the €19/€79 plans. Arcanea canon becomes proof that the workspace holds a big world. Against: The studio hub is still a shell and onboarding demands sign-in plus a Gemini key first. Leading with an unfinished product weakens trust; the universe reads as a demo.
- **C · Dual entrance.** One master brand, two equal doors: Explore Arcanea and Create your own. For: Each audience finds its door without reading the other's pitch. Consumer routes stay public and indexable; Studio stays private and noindex, which makes the IP boundary physical. Against: Two entrances must both be good. Needs a real /studio home and an /explore hub before launch, or one door leads to a shell.

## Recommendation

1. One master brand: Arcanea. Two doors at the top of the homepage: Explore (the universe) and Create (Studio). Creator-first in commercial activation, so pricing, onboarding and the paid path sit behind Create.
2. Studio is the product name and stays at /studio. Worlds stays the shared gallery at /worlds, holding Arcanea and public creator worlds, and is reached from both doors. Engine is the developer label at /developers. Labs is the organisation.
3. Agreement with the working recommendation is near-total. One correction: with 0 worlds and checkout closed, first revenue is likelier from the one-time Worldbuilder Production Edition than from a subscription. Sell the edition as the door into Creator.
4. Drop the 'compile', 'runtime' and 'AI lab' language from the hero; keep the restrained AI-lab look TASTE.md asks for. The brand pack copy rule applies: lore and jargon never hide the button, the price or the next step.
5. Do not finalise until the founder has compared batch 01's four screens generated in the same art direction.

## Product boundaries

| Owner | Owns | Boundary |
|---|---|---|
| Arcanea Worlds (Explore) | Original stories, codex, characters, games, music, gallery, editions, fan community | Public, indexable, Arcanea-owned IP only |
| Arcanea Studio (Create) | Workspaces, planning and writing, characters, visual development, publishing, games, world apps, collaboration, canon governance | Private by default, noindex, tenant-isolated |
| Arcanea Engine | Canon and continuity, entity graph, narrative structures, character behaviour, world rules, cross-format adaptation | Packages and APIs: world-sdk, MCP, World Context Gateway |
| Starlight Intelligence | Identity, orchestration, skills, runtime adapters, model routing, permissions, memory, execution receipts | Consumed, not rebuilt |
| GenCreator | Specialised media generation, creative production, DAM | Consumed through the World Repo Standard (#418) |

## URL map

No working URL is renamed. Proposed navigation: Explore · Create · Shop · Pricing, with Developers in the footer.

| Route | Today | Door | Proposal | Action |
|---|---|---|---|---|
| `/` | Creator pitch, 17 sections, emerald accent | Both | Two doors: Explore and Create | Change (homepage contract applies) |
| `/explore` | Nav label only (dropdown to /gallery) | Explore | Hub for stories, Guardians, realms, gallery, play, music | Add |
| `/books, /books/[bookId]/[chapterId]` | Live reader, 22 works | Explore | Keep; add resume and spoiler-safe character cards | Keep |
| `/lore, /lore/guardians/[name], /lore/godbeasts` | Live static codex | Explore | Keep; add 'Appears in' and 'Talk with' | Keep |
| `/library, /living-lore, /gallery/*` | Live static | Explore | Keep under Explore | Keep |
| `/showcase/aetherforge` | Static proof on main, not in production | Explore (Play) | Expose as Play once #812 is accepted | Founder gate |
| `/games` | Linked from platform-studios.ts:106, no route | Explore (Play) | Point the link at the accepted play surface | Fix broken link |
| `/worlds` | World gallery plus first-visit modal | Both | Shared gallery; remove the blocking modal | Keep URL |
| `/worlds/create` | Live, sign-in plus Gemini key required | Create | Seed screen states payer and data destination before sign-in | Keep URL |
| `/worlds/[slug]` | Live world page | Both | Public face of a world; read and fork | Keep URL |
| `/studio` | Marketing shell, auth-gated | Create | Real creator home: your worlds, decisions waiting, resume | Build |
| `/studio/worlds/[slug]/{overview,atlas,codex,creations,timeline,activity}` | Not built | Create | The six decided workspace views | Add (founder decision on path) |
| `/studio/author, /studio/author/[book]/[chapter]` | Real author studio | Create | Manuscript and corkboard inside the workspace | Keep |
| `/studio/image, /studio/vault/[id]` | Real (image), vault exists | Create | Visual creation with visual specs and sidecars | Keep |
| `/studio/video, /studio/audio, /cinema-studio, /music-studio, /canvas` | Shells or setTimeout simulations | Create | Remove from navigation until real; label as planned | Hide, keep URLs |
| `/forge/luminor` | LuminorSpec builder, JSON export | Create | Character intelligence package builder | Keep URL |
| `/chat, /chat/[luminorId]` | Live | Both | Character conversation; route chat through AI Gateway | Keep |
| `/shop, /shop/[slug], /shop/sample` | Live editorial, checkout closed | Explore | Editions and Worldbuilder kits | Keep |
| `/pricing` | Live, plans 'in preparation' | Create | Creator plan path; honest checkout state | Keep |
| `/mcp, /install, /developers, /developers/api` | Exist | Developers | Arcanea Engine: SDK, MCP, World Repo Standard | Keep; regroup under Developers |

## World model additions

Existing tables are reused; missing entities are added as typed entities or new tables under #283, never as a second database.

| Entity | Group | Exists | Home |
|---|---|---|---|
| World | Core | yes | worlds |
| Revision / change set | Core | no | new: world_revisions, change_sets |
| Era | Time | no | new |
| Timeline (story time) | Time | no | new; events is an activity log today |
| Event | Time | partial | world_events |
| Location | Place | yes | world_locations |
| Civilization | Place | no | typed entity |
| Faction | Society | yes | world_factions |
| Character | Society | yes | world_characters (schema drift) |
| Creature | Society | no | typed entity |
| Relationship | Graph | no | new; composite world FK (#283) |
| Artifact | Lore | no | typed entity |
| Rule / magic system | Lore | no | new; lore.canon_level exists |
| Plot / beat | Story | no | new |
| Scene | Story | partial | project_docs |
| Manuscript | Story | yes | books, chapters, drafts, project_doc_versions |
| Quest / mechanic | Play | no | Aetherforge cartridge (static) |
| Media asset | Evidence | yes | assets, asset_links (sha256, model, seed) |
| Publication / release | Evidence | partial | world-sdk release manifest |

### Canon states

| State | Meaning |
|---|---|
| Accepted | In canon at a revision; changes need an owner-approved change set |
| Proposed | Created by a person or agent; never shown as canon |
| Disputed | Conflicts with an accepted fact; awaiting a human ruling |
| Alternate | Belongs to a named branch or alternate timeline |
| Retcon | Replaced by a later decision; history kept with an impact report |
| Non-canon | Fan or remix creation; licence and attribution attached |

### Character intelligence package

| Part | Contains |
|---|---|
| `identity` | name, world, version, world revision pin |
| `canon` | accepted facts and source locators this character may know |
| `knowledge` | story-time bounded knows and does-not-know |
| `behaviour` | voice, motives, refusals, spoiler policy |
| `memory` | none, session, or consented long-term, with scope |
| `model` | AI Gateway route, budget, payer |
| `capabilities` | separate manifest; deny by default; never implied by fiction |
| `tests` | saved dialogue checks that must pass before deploy |
| `targets` | conversation, embed, game NPC, simulation, API, harness export |

## Commerce

| Audience | Offer | State |
|---|---|---|
| Consumers | Editions (Living Cosmos €29 proposed), books, collector sets, later a reader membership | Shop is built; checkout fail-closed; prices unapproved |
| Creators | Spark €0 with own keys; Creator €19 hosted continuity and one published world site; Studio €79 seats and API | Catalog in code; credit margin inconsistent (8,000 credits ≈ €80 cost vs €79) |
| Creators, one-time | Worldbuilder Production Edition €99, Studio License €299 (proposed) | Kit content and free sample exist; needs checkout |
| Developers | Hosted MCP write tools, API keys, skill packs, commercial licences | Local MCP exists; hosted auth unproven |

### First commercially viable product

1. Sell the Worldbuilder Production Edition (€99 proposed) first. The kit and the free World Starter exist; it needs only an approved price and an open checkout on the existing Polar rail.
2. Inside the edition, the buyer imports the kit into Studio, and the first-session journey (batch 03) saves revision 1 and exports. This is the #642 journey with a paid entry.
3. Open Creator €19 only after stage 1 of the release sequence passes: two synthetic tenants, denied cross-tenant reads, stale-revision conflict, export and reopen.
4. Resolve before any subscription: the credits-versus-BYOK ruling (TRUTH section 2, still with Frank), the three conflicting price sets, and the Studio credit margin.
5. No token mechanics and no new blockchain infrastructure. Sponsored placements, if any, are labelled at the point of display.

## Visual production batches

Each batch is four separate screens, not a collage. Statuses: live (observed in the 2026-11-19 production build), main (on main, not deployed), code (route in source, not captured), proposed (not built).

| Batch | Title | Family | Priority | Screens | Issue |
|---|---|---|---|---|---|
| 01 | Brand architecture alternatives | Architecture | P0 | ARC-01-A, ARC-01-B, ARC-01-C, ARC-01-D | Arcanea-Labs/arcanea-ai-app#276 (product programme; state unverified) |
| 02 | Consumer home and world discovery | Explore | P1 | ARC-02-A, ARC-02-B, ARC-02-C, ARC-02-D | Arcanea-Labs/arcanea-ai-app#280 (reader release; state unverified) |
| 03 | Personal creator onboarding | Create | P0 | ARC-03-A, ARC-03-B, ARC-03-C, ARC-03-D | Arcanea-Labs/arcanea-ai-app#642 (creator journey; state unverified) |
| 04 | Worldbuilding workspace | Create | P0 | ARC-04-A, ARC-04-B, ARC-04-C, ARC-04-D | Arcanea-Labs/arcanea-ai-app#283 and #517 (state unverified) |
| 05 | Narrative planning and manuscript writing | Create | P0 | ARC-05-A, ARC-05-B, ARC-05-C, ARC-05-D | Arcanea-Labs/arcanea-ai-app#642 (state unverified) |
| 06 | Character intelligence and relationships | Create | P1 | ARC-06-A, ARC-06-B, ARC-06-C, ARC-06-D | Arcanea-Labs/arcanea-ai-app#642 (state unverified) |
| 07 | Character-to-agent creation and deployment | Create | P1 | ARC-07-A, ARC-07-B, ARC-07-C, ARC-07-D | Arcanea-Labs/arcanea-ai-app#517 (state unverified) |
| 08 | Visual creation, output-first | Create | P1 | ARC-08-A, ARC-08-B, ARC-08-C, ARC-08-D | Arcanea-Labs/arcanea-ai-app PR #767 / #821 Atelier (state unverified) |
| 09 | Book and ebook publishing | Create | P2 | ARC-09-A, ARC-09-B, ARC-09-C, ARC-09-D | Arcanea-Labs/arcanea-ai-app#191 (owner-domain site; state unverified) |
| 10 | Game development and playable previews | Create | P2 | ARC-10-A, ARC-10-B, ARC-10-C, ARC-10-D | Arcanea-Labs/arcanea-ai-app#812; frankxai/arcanea#150 |
| 11 | World App Foundry | Create | P2 | ARC-11-A, ARC-11-B, ARC-11-C, ARC-11-D | Arcanea-Labs/arcanea-ai-app#517 (state unverified) |
| 12 | Canon, continuity and timeline intelligence | Engine | P1 | ARC-12-A, ARC-12-B, ARC-12-C, ARC-12-D | Arcanea-Labs/arcanea-ai-app#283 and #278 (state unverified) |
| 13 | Mobile reading and interactive stories | Explore | P1 | ARC-13-A, ARC-13-B, ARC-13-C, ARC-13-D | Arcanea-Labs/arcanea-ai-app#280 (state unverified) |
| 14 | Mobile conversation and capture | Explore | P2 | ARC-14-A, ARC-14-B, ARC-14-C, ARC-14-D | Arcanea-Labs/arcanea-ai-app PR #794 (chat retry; state unverified) |
| 15 | Consumer commerce and collector experiences | Commerce | P1 | ARC-15-A, ARC-15-B, ARC-15-C, ARC-15-D | Arcanea-Labs/arcanea-ai-app PR #721, #728 (state unverified) |
| 16 | Creator marketplace, skills and monetization | Commerce | P2 | ARC-16-A, ARC-16-B, ARC-16-C, ARC-16-D | Arcanea-Labs/arcanea-ai-app#529 (economics; state unverified) |
| 17 | Collaboration, permissions and private worlds | Create | P2 | ARC-17-A, ARC-17-B, ARC-17-C, ARC-17-D | Arcanea-Labs/arcanea-ai-app#642 + #283 (state unverified) |
| 18 | Cross-platform architecture and design-to-production | Engine | P1 | ARC-18-A, ARC-18-B, ARC-18-C, ARC-18-D | Arcanea-Labs/arcanea-ai-app#517 (state unverified) |

## Decisions for the founder

| Decision | Options and recommendation |
|---|---|
| Brand architecture | Choose A, B or C after viewing batch 01. Recommendation: C entrance, creator-first activation. |
| Workspace path | /studio/worlds/[slug]/{view} (private, noindex; recommended) or extend /worlds/[slug] as the platform doc says. |
| Production promotion | Production serves a 2026-11-19 preview-branch build. Decide whether to promote main, and when. |
| Reference art | No approved masters exist. Approve a reference set in the desk (Approve as reference), or keep all slots as placeholders. |
| First revenue | Open checkout for the Worldbuilder Production Edition at an approved price. |
| Credits versus BYOK | TRUTH section 2 is open. Pricing copy depends on it. |
| Open Worlds | Accept Aetherforge (#812) as the Play surface, or keep it private. |
| Image generation | The desk spends Vercel AI Gateway credits on the Arcanea team. Confirm the budget per batch. |

## Not verified

- GitHub REST refused Arcanea-Labs/arcanea-ai-app in this session. Open issues, labels and PR states for production are inferred from git refs and repository docs, and marked unverified.
- arcanea.ai is blocked by this container's network proxy; production was captured through Firecrawl's browser. Captures show the 2026-11-19 production build, not main.
- Authenticated experiences (/studio and signed-in worlds) were not inspected: there were no credentials, by design.
- Figma read as page lists only. No Arcanea-only screen file exists; seven related files carry unapproved supersession records.
- The Interface Atlas (starlight-command-center, apps/mission-control-edge/page/interface-atlas.json) has no Screen kind. Screen IDs here are proposed records for it.
- The GenCreator DAM accepts brand 'arcanea' but holds no Arcanea collection. VIS asset rows sit in gitignored data/, so approval rows could not be read.
- Refero had no Inworld creation UI, no Steam store or library screens, no Figma multiplayer and no WEBTOON viewer detail. Those references use official pages or are marked as gaps.
- Higgsfield is prohibited for Arcanea (brand pack DESIGN.md:98), so the desk generates through Vercel AI Gateway. That route takes text only, so reference art cannot be attached; artwork renders as labelled slots for Figma compositing.
