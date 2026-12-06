# Estate alignment index

Generated 2026-12-06T04:06:22.151Z from five sources. This is an index, not an authority.

## State

| Measure | Count |
| --- | --- |
| Brands resolved | 22 |
| Brands with a brand pack | 12 |
| Brands with a design-system row | 13 |
| Brand packs on disk | 12 |
| Design-system rows | 13 |
| Live properties | 27 |
| Products | 29 |
| Repos in ecosystem | 182 |
| Findings | 31 (2 blocker, 22 major, 7 minor) |

## Findings, worst first

| Severity | Kind | Subject | Detail | Fix |
| --- | --- | --- | --- | --- |
| blocker | registry-says-missing-but-pack-exists | Anime Legends | design system design_anime_legends reports pack_status "local_brand_docs_require_central_reconciliation" with pack_id null, but brand-packs/ contains animelegends | set pack_id to animelegends and re-check adoption_status |
| blocker | registry-says-missing-but-pack-exists | agentic-income | design system design_agentic_income reports pack_status "missing" with pack_id null, but brand-packs/ contains agentic-income | set pack_id to agentic-income and re-check adoption_status |
| major | brand-alias-proposed | Starlight | merged into "Starlight Intelligence". Evidence: 6 live properties (starlightintelligence.org, starlight.technology, starlight.you, starlightintelligence.academy, starlight.domains, starlightintelligence.ai) sit under the short label; design_starlight_intelligence owns pack sis and all six are Starlight domains. | confirm or reject in factory/align/aliases.json |
| major | brand-alias-proposed | Income | merged into "Agentic Income". Evidence: 4 properties (agenticincome.ai, go.agenticincome.ai, agenticpassiveincome.com, disruptivepassiveincome.com); design_agentic_income is the only design system for that family and brand-packs/agentic-income exists. | confirm or reject in factory/align/aliases.json |
| major | brand-alias-proposed | AI-Architect | merged into "AI Architect Academy". Evidence: ecosystem brand label with no live property of its own; design_ai_architect_academy owns pack ai-coe and aiarchitectacademy.com is already filed under FrankX. | confirm or reject in factory/align/aliases.json |
| major | live-surface-not-adopted | FrankX | audit_required while frankx.ai, aiarchitectacademy.com is live | run the adoption audit, then record the verdict |
| major | live-surface-not-adopted | Arcanea | audit_required while arcanea.ai, arcanea.dev, arcanean.org, arcanealabs.com, arcanea.academy, akamoto.io is live | run the adoption audit, then record the verdict |
| major | live-surface-not-adopted | GenCreator | audit_required while gencreator.ai, gencreator.community is live | run the adoption audit, then record the verdict |
| major | live-surface-not-adopted | RealityArchitect | audit_required while realityarchitect.ai is live | run the adoption audit, then record the verdict |
| major | live-surface-not-adopted | Anime Legends | blocked_until_pack_is_centralized while animelegends.ai is live | run the adoption audit, then record the verdict |
| major | live-surface-not-adopted | Blue Life Commons | blocked_until_pack_exists while bluelifecommons.org is live | run the adoption audit, then record the verdict |
| major | live-surface-not-adopted | Starlight Intelligence | audit_required while starlightintelligence.org, starlight.technology, starlight.you, starlightintelligence.academy, starlight.domains, starlightintelligence.ai is live | run the adoption audit, then record the verdict |
| major | live-surface-not-adopted | agentic-income | blocked_until_pack_exists while agenticincome.ai, go.agenticincome.ai, agenticpassiveincome.com, disruptivepassiveincome.com is live | run the adoption audit, then record the verdict |
| major | live-surface-without-design-system | Tooling | 1 live property and no design system row | add a design system row, or record why the surface has no brand system |
| major | live-surface-without-design-system | Mind Intelligence | 1 live property and no design system row | add a design system row, or record why the surface has no brand system |
| major | pack-without-design-system-row | starlight-technology | brand-packs/starlight-technology exists with no design_systems.yaml item | add a design system row so adoption can be tracked |
| major | pack-without-design-system-row | rial-energy | brand-packs/rial-energy exists with no design_systems.yaml item | add a design system row so adoption can be tracked |
| major | pack-without-design-system-row | sacred-visions | brand-packs/sacred-visions exists with no design_systems.yaml item | add a design system row so adoption can be tracked |
| major | property-without-repo | arcanea.dev | no repo binding in properties.graph.json | bind the domain to its repo, or record that it is externally served |
| major | property-without-repo | arcanean.org | no repo binding in properties.graph.json | bind the domain to its repo, or record that it is externally served |
| major | property-without-repo | arcanealabs.com | no repo binding in properties.graph.json | bind the domain to its repo, or record that it is externally served |
| major | property-without-repo | arcanea.academy | no repo binding in properties.graph.json | bind the domain to its repo, or record that it is externally served |
| major | property-without-repo | starlightintelligence.org | no repo binding in properties.graph.json | bind the domain to its repo, or record that it is externally served |
| major | registry-outside-repo | C:/Users/frank/.starlight/audits/software-factory-20261016/registry/design_systems.yaml | the design-system registry lives outside every repository, inside a dated audit snapshot, so nothing reviews it and nothing versions it | move it to an owning repo path and freeze the snapshot; that is the root cause of the pack_id drift below |
| minor | product-surface-not-a-live-property | books-arcanea-legends | surface "frankx.ai + KDP" has no row in properties.graph.json | link the product to a live surface or mark it unlaunched |
| minor | product-surface-not-a-live-property | reality-check-investigator-pack | surface "realitydiffusion.ai" has no row in properties.graph.json | link the product to a live surface or mark it unlaunched |
| minor | product-surface-not-a-live-property | claude-skills-eval-pack | surface "github.com/frankxai/claude-skills-library" has no row in properties.graph.json | link the product to a live surface or mark it unlaunched |
| minor | product-surface-not-a-live-property | starlight-mcp-catalog | surface "https://starlight-mcp-catalog.frankxai.workers.dev" has no row in properties.graph.json | link the product to a live surface or mark it unlaunched |
| minor | product-surface-not-a-live-property | tokenpass | surface "starlight-tokenpass-store.frankxai.workers.dev" has no row in properties.graph.json | link the product to a live surface or mark it unlaunched |
| minor | provider-brand-not-canonical | cecilia.chat | brand value "[OPEN]" is not a usable brand label (from properties) | replace it with the canonical brand label so the surface can join a design system |
| minor | provider-brand-not-canonical | anaceciliacancino.com | brand value "[OPEN] - not a Starlight brand. Personal site for a named individual." is not a usable brand label (from properties) | replace it with the canonical brand label so the surface can join a design system |

## Brands

| Brand | Pack | Design system | Adoption | Live URLs | Products |
| --- | --- | --- | --- | --- | --- |
| agentic-income | agentic-income | design_agentic_income | blocked_until_pack_exists | agenticincome.ai, go.agenticincome.ai, agenticpassiveincome.com, disruptivepassiveincome.com | 2 |
| ai-architect-academy | ai-coe | design_ai_architect_academy | audit_required | — | — |
| ana-cecilia-cancino | — | design_ana_cecilia_cancino | blocked_until_owner_approved | — | — |
| Anime Legends | animelegends | design_anime_legends | blocked_until_pack_is_centralized | animelegends.ai | — |
| Arcanea | arcanea | design_arcanea | audit_required | arcanea.ai, arcanea.dev, arcanean.org, arcanealabs.com, arcanea.academy, akamoto.io | 5 |
| Blue Life Commons | — | design_blue_life_commons | blocked_until_pack_exists | bluelifecommons.org | — |
| cecilia | — | design_cecilia | blocked_until_owner_approved | — | — |
| Domain Intelligence | — | — | — | — | — |
| FrankX | frankx | design_frankx | audit_required | frankx.ai, aiarchitectacademy.com | 3 |
| GenCreator | gencreator | design_gencreator | audit_required | gencreator.ai, gencreator.community | 3 |
| Mind Intelligence | — | — | — | oceanintelligence.app | — |
| ocean-intelligence | — | design_ocean_intelligence | blocked_until_pack_exists | — | — |
| Property Intelligence | — | — | — | — | — |
| RealityArchitect | reality-architect | design_reality_architect | audit_required | realityarchitect.ai | 1 |
| RealityDiffusion | — | — | — | — | 1 |
| rial-energy | rial-energy | — | — | — | — |
| Rova Resort | — | — | — | — | — |
| sacred-visions | sacred-visions | — | — | — | — |
| Starlight Intelligence | sis | design_starlight_intelligence | audit_required | starlightintelligence.org, starlight.technology, starlight.you, starlightintelligence.academy, starlight.domains, starlightintelligence.ai | 13 |
| starlight-technology | starlight-technology | — | — | — | — |
| Tooling | — | — | — | vibeclubs.ai | — |
| Vibeclubs | vibeclubs | design_vibe_clubs | audit_required | — | 1 |

## Tech, per served repo

| Stack | Repos |
| --- | --- |
| 16.4.3 / react 18.3.1 / tw 3.4.17 | frankx.ai-vercel-website |
| 16.2.6 / react ? / tw 3.4.9 | arcanea-ai-app |
| 16.4.5 / react 19.3.1 / tw 4.3.4 | gencreator.ai |
| 16.0.0 / react 19.0.0 / tw 4.1.0 | realityarchitect, agenticincome, agenticpassiveincome |
| package.json unreadable | animelegends |
| 16.2.9 / react 19.2.4 / tw 4 | go-agenticincome |
| no-next / react ? / tw ? | vibeclubs, ai-architect-academy, dpi |
| 16.2.10 / react 19.2.7 / tw ? | ocean-intelligence, starlight-technology, gencreator-community |
| 16.3.0 / react 19.2.8 / tw ? | starlight-you, starlight-domains |
| 16.4.3 / react 19.3.1 / tw ? | starlight-intelligence-academy |
| 16.2.10 / react 19.2.7 / tw 4.3.2 | blue-life-commons |
| 15.5.18 / react 19.2.6 / tw 3.4.15 | Ana |
| 16.4.2 / react 19.3.1 / tw 4.1.0 | starlightintelligence.ai |
| 16.3.4 / react 19.2.8 / tw 4.3.3 | akamoto |
