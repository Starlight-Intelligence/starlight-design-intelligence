# Portfolio Design Toolchain Boundary

Status: canonical policy  
Original policy verification: 2026-08-10

Figma and Canva audit: 2026-09-30. Cloudflare media inventory: 2026-11-29.

Machine-readable companion: portfolio/design-toolchain.json

## Executive decision

There is one portfolio design authority, not one visual costume.

The Empire Registry in agentic-ops determines what a brand, domain, and repository are. Starlight Design Intelligence determines how approved brands should look, move, explain themselves, and pass quality gates. Each product repository owns its local implementation contract and must pin the applicable central brand pack.

Figma, Canva, Google Drive, a DAM, and Vercel are execution surfaces. None is allowed to become an unreviewed second authority.

## What each system owns

| System | Owns | Must not own |
| --- | --- | --- |
| Starlight Design Intelligence | Brand packs, portfolio contracts, quality gates, source-of-truth tool policy | App-specific deployed code or private media binaries |
| Agentic Ops | Brand/domain/repository/lifecycle registry and exclusions | Design tokens, components, or Figma source |
| Product repositories | Local code tokens, components, implementation contracts, release evidence | Portfolio-wide brand policy |
| v0 | Brand-scoped imports, composition studies and bounded source refinements | Product authority, automatic adoption or production promotion |
| Figma | Per-brand foundations, component design, key flows, design QA | Raw token authority or a cross-brand mega-library |
| Canva | Brand Kits, locked content templates, decks and campaign variants | Product UI or canonical tokens |
| Google Drive | Working originals, legal/rights evidence and human operating material | Runtime public delivery or product design authority |
| VIS | Asset identity, rights, provenance, derivative lineage and usage | Hosting or product release authority |
| Cloudflare DAM Worker and R2 | Private, public and archive media storage plus delivery of approved derivatives | Brand authority or deployment of Vercel apps |
| Vercel / Blob | Site delivery, product proof, app-owned uploads and exports | Portfolio-wide asset master library |

## Current evidence

- The central design authority, schemas, brand packs, evals, and portfolio contract mesh already exist in this repository.
- The existing FrankX workspace now has a validated one-mode foundation: four collections, 60 variables, 14 text styles, and five effect styles. Arcanea remains a separate unmodified overlay; generic vendor kits are references, not a system.
- Canva has an Arcanea Brand Kit and an organised content folder spine. It is a capable production layer but has not been established as a multi-brand product-design system.
- Google Drive contains the human Empire operating index and source/evidence material. It is the correct working-source layer, not the production delivery layer.
- The Cloudflare account routes `media.starlightintelligence.ai` to `starlight-dam`, bound to private, public and archive R2. The public bucket has no direct custom domain. VIS owns asset identity and rights. This follows the estate decision `architecture_media_fabric_v3`.
- Vercel is already an active portfolio runtime across multiple brand and product projects. Its role is delivery and release evidence, not cross-portfolio source-media authority.
- On November 29, Cloudflare Images reported zero hosted capacity and Stream returned no videos. A rights-approved asset still needs an end-to-end placement receipt before bulk migration or publication.

## Figma boundary

The [v0 workflow](v0-operating-workflow.md) uses the existing hashed brand handoff
and real product consumer. Its [dated inputs](v0-imports.json) preserve adoption
pins and unresolved owner/source conflicts. Review saved skill revisions and
installable starters before reuse. Keep private chat/project evidence outside
public Git. Figma participates when a named design flow needs it; access or quota
limits do not require replacing its existing brand files or making it a mandatory
step for every native product refinement.

The executable [source-pinned projection workflow](../playbooks/figma-portfolio-setup.md)
provides typed token compilation, additive native Figma construction, exact-font
preflight, component/source mappings and a narrow Vercel preview identity check.
Current native execution, publishing and product adoption require their own
receipts; the historical foundation evidence below does not establish today’s
account state or downstream enforcement.

Use a separate Figma visual system per active brand. Do not rename or merge the FrankX and Arcanea spaces into a global file.

The first Figma build is deliberately small. The historical FrankX bootstrap established foundations. The September 30 scoped audit found no local components on inspected pages and no usable overview specimen. It did not reverify source parity, font bytes, flow quality or library publication.

1. Commit a generated Figma projection and provenance record that can replace the one-time bootstrap.
2. Validate one actual desktop and one mobile flow.
3. Add one high-frequency component family only after the foundation proves out.
4. Map its code API and collect visual evidence before publishing it.
5. Treat Figma changes as projections of versioned sources, not primary token edits.

Retain the current single-mode Starter-plan foundation. Select a plan supporting shared libraries and multi-mode workflows before publishing or attempting cross-brand libraries.

## Content and media boundary

Canva begins after a brand pack is approved. It produces locked templates, decks, social variants, and campaign working exports. Google Drive keeps editable originals and rights material. VIS tracks which edition is eligible to publish and where it is used. Route shared derivatives through the Cloudflare DAM Worker. Product repos keep their existing app-owned asset paths. Use click-to-play video with a real poster and captions or transcript as appropriate.

A media asset moves through this path:

Keep the working original with its rights record. Approve the exact asset in VIS, render the required crops or edits, verify the derivative by hash and inspect the product placement on a preview. Record the live use after release.

## Agent workflow

1. Resolve the current Empire Registry commit and selected brand pack.
2. Identify the owning product repository and surface.
3. Change the source contract in a reviewed pull request.
4. Generate tool-specific projections rather than copying values by hand; the validated FrankX bootstrap is a transition state, not a second authority.
5. Validate actual desktop, mobile, reduced-motion, and asset-rights evidence.
6. Publish only after the appropriate human approval for brand identity, external assets, spend, or high-risk release actions.
7. Record the source commit, Figma reference where relevant, asset IDs, and release evidence.

## Portfolio packages and production team

| Delivery | Existing authority | Acceptance |
| --- | --- | --- |
| Brand foundations and shared interaction behavior | Brand packs here, product-owned semantic CSS and [Starlight Materials](../packages/materials/) | Pin the consumer to a reviewed manifest and verify its actual route. Arcanea uses its own design-system package. |
| Next starter and agent workspace kit | [Living Library](../examples/sis-living-library/) for source installation, plus its [Agent UI](../examples/sis-living-library/agent/) for transcripts, receipts, approvals and artifact renderers | Prove clean install, build, three viewports and recovery with fixtures. A paid source bundle also needs release rights, a maintained version and a real entitlement. |
| AI interaction | Vercel AI SDK UI for streamed application output. AG-UI for agent lifecycle, tools and shared state. Use the same typed artifact views. | Connect each to its own qualified endpoint. CopilotKit and A2UI remain optional and subject to the existing dependency hold. |
| Image and video editions | [Brand Image System](../brand-image-system/), VIS and the owning product | Deliver an original plus responsive crops or poster and captions. Inspect final bytes, check rights and record placement. |

Assign one product owner to choose the user task and approve the route. The
design lead applies the brand pack and chooses the typography, composition and
motion. The media producer prepares images, edits, captions and a provenance
sidecar. The frontend engineer implements the reusable source and the product
consumer on an isolated branch. An independent verifier exercises the real
interaction, manual recovery, reduced motion and visual evidence across phone,
tablet and desktop. Record those roles on the existing product issue or PR.

## Icons and external references

Lucide is the default product UI icon set. Phosphor is optional for editorial use after licensing and stylistic review. Company marks must use approved originals. Reference leading design systems for pattern learning, but do not copy distinctive identity, illustrations, proprietary assets, or publish a third-party kit as ours.

## Immediate execution order

1. Keep Starlight Design Intelligence as the only cross-brand design authority; do not create another canonical repository.
2. Reconcile each product's local design source with its selected central brand pack.
3. Turn the verified FrankX Figma bootstrap into a committed generated projection and Code Connect or equivalent code-mapping pipeline.
4. Verify an approved VIS asset through the existing Cloudflare media Worker and a product preview before migrating assets in bulk.
5. Enrol the current high-priority brands with the required fields in design-toolchain.json.
6. Scale Figma, Canva templates, and media delivery one brand and one real flow at a time.

## Non-negotiable rules

- No raw token is edited only in Figma, Canva, or CSS.
- No media asset is public without rights, provenance, approval, and usage metadata.
- No component matrix is built before a real product flow proves its need.
- No generic reference kit becomes an owned brand library.
- No new brand receives a full design system before its registry record and central brand pack are established.

## Experience and import companion

Use [the experience standard](experience-standard.md) and its
[machine-readable queue](experience-standard.json) for current scoped findings,
brand-specific jobs, reference mechanisms and acceptance evidence. Figma inspection
is quota-blocked; Code Connect needs a separate eligibility decision. Canva kit
contents, rights, fillable automation and export quality remain unverified.
Private kit relationships and tool identifiers must not enter public Git.

The read-only `export:brand` command packages committed sources and their hashes
for one brand. It does not publish libraries, rename kits, approve identity or
replace the product-owned semantic token projection.
