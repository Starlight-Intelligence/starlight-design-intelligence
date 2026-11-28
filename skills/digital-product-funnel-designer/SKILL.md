---
name: digital-product-funnel-designer
description: Use when designing, writing, packaging, or auditing digital products, skill packs, templates, lead magnets, diagnostic quizzes, pricing ladders, and conversion funnels using Refero MCP style/screen/flow research and Starlight editorial gates.
---

# Digital Product & Funnel Designer

Use this skill for product work that includes an offer, sample, purchase decision, or qualification journey.

## Required Companion Sources

1. `playbooks/refero-funnel-atlas.md` for the seven funnel patterns, six brand-world visual directions and reference screens for individual product tasks. Scope the reference to the job the user is doing.
2. For a product covered by `playbooks/lead-magnets-and-products-design/INDEX.md`, consult its volume for applicable tokens, media and deliverables.
3. Use the owning brand’s copy authority. FrankX products also use `brand-packs/frankx/COPY.md` and `scripts/check-frankx-voice.mjs`.
4. Live `refero` MCP tools (`refero_search_styles`, `refero_get_style`, `refero_search_screens`, `refero_get_screen`, `refero_search_flows`, `refero_get_flow`) whenever designing a new surface or variant.

## Six-Step Execution Protocol

### 1. Lock the Brand World & Funnel Archetype First
- Resolve the owning `brand-packs/<brand>/DESIGN.md` contract first; Refero references inform layout, flow, and interaction mechanics and never override an approved brand pack.
- Never average multiple visual references into a warm-cream or purple-gradient middle.
- For a journey covered by one of the six existing visual families, use its primary structural reference from `playbooks/refero-funnel-atlas.md` (`Linear Changelog` for Agentic Income, `Warp` for FrankX Flagship, `GenCreator Territory B` `#fbf9f5`/`#221f1b`/`#c8322a` paired with `Craftwork` light-desk structure for GenCreator surfaces, `Elektron` for Vibe OS, `Sequel` for Literary/Chronicles, `19-86` or `Krea` for Starlight Substrate). For another product, recover its own visual authority and choose a task-specific reference.
- Borrow at most two bounded interaction details (such as `Cycle` two-pane preview `618b2107`, `Polaroid` 4-step fit-check `Flow 9471`, `Amie` split tier selector `548f5d54`, or `Contra` savings readout `4d16a81a`).

### 2. Enforce "Inspect Before You Buy" Transparency
- Place a representative deliverable by the purchase decision. A software pack can expose an inspectable manifest and working excerpt. A book can open its sample chapter, an audio edition can play an excerpt, and an interactive product can open a real saved result.
- Never hide a digital product behind a generic 3D book box and five vague bullet points.

### 3. Build Value-First Lead Magnets With Contextual Bridges
- Show an email field when the visitor chooses delivery by email or consents to follow-up. Keep public samples directly accessible. Collect a diagnostic answer only when it affects the result.
- Deliver immediate on-screen value on completion (computed Week-1 checklist, local config audit table, or instant `.zip` download) and link to a paid edition when it is available and relevant to that result.

### 4. Choose the medium that demonstrates the product
- Use the owning brand’s approved media and a representative artifact. Render diagrams or interface labels as accessible text and use product-specific photography, audio or motion where the demonstration depends on it.
- Verify the source, usage rights and legibility of the media at its intended sizes.

### 5. Pass the Mechanical & Human Editorial Gates
- Use the casing, vocabulary and accessible control labels specified by the owning brand.
- Run `node scripts/check-frankx-voice.mjs` on FrankX-branded copy: zero em-dashes, zero earnings promises, zero unattributed forecasts, zero contrast formulas, and zero hype verbs.
- State material eligibility, dependencies or exclusions at the price decision when they affect a buyer.

### 6. Respect Doctrine 0 (Fail Closed on Money)
- Stage the relevant changes on an isolated branch. Reuse the product’s existing payment, analytics and delivery infrastructure when a real offer uses it.
- Never flip `for sale` checkout switches live, alter live pricing, or trigger external email sends without named human approval.

## Output Checklist

Return:
1. Selected Brand World + Refero Reference Lock (Style UUID, Screen/Flow IDs, explicit rejects).
2. The expected interaction and the evidence used to verify it. Include an event payload only when the product implements that event.
3. A working sample of the actual product, with a manifest when the purchase delivers files.
4. Copy sized for the product and viewport, with the actual offer and conditions visible at the decision. Run the owning brand’s editorial checks.
5. Responsive, keyboard and reduced-motion verification, together with any applicable kernel and brand checks.
