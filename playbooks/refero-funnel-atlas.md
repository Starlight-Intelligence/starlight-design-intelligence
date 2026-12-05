# Refero Digital Product & Funnel Inspiration Atlas

> **Owner:** `frankx-product-revenue-team` · **Status:** Canonical Playbook · **Method:** `refero-design` (`Styles → Screens → Flows → Reference Lock`)
> **Doctrine Gate:** Agents may stage the product’s approved checkout and demand events where the journey includes them. Flipping any product live for payment (`for sale`), changing prices, or executing external sends remains human-gated under Doctrine 0.

---

## 1. Questions to check on a product journey

1. Does the first screen use the brand’s approved type, materials and assets consistently?
2. Can the visitor inspect what the offer delivers before committing? A file tree can answer this for software, while a chapter or playable excerpt can answer it for a book or recording.
3. Does the visitor receive the promised result? Ask about a stack, goal or delivery preference only when the answer changes the outcome or enables requested delivery.
4. Which claims have an identifiable source and which outcomes still need measurement?

The seven patterns below describe observed reference flows. Use a pattern when it supports the product’s actual transaction. Measure the result against that product’s own funnel before making a conversion claim.

---

## 2. The Seven Conversion Funnel Archetypes

### Archetype 1: The 4-Step Diagnostic Fit-Check & Stack Matcher

- **Primary Refero Flows:**
  - **Polaroid Recommendation Quiz** (`Flow 9471`, 11 screens, `https://refero.design/flows/9471`): 4-step card questionnaire (`1/4` to `4/4`), disabled-until-valid confirm gate, brief synthesis state, ranked product match with percentage fit and direct action.
  - **Fit Quiz & Recommendation** (`Flow 7663`, 12 screens, `https://refero.design/flows/7663`): Sequential single-choice questions leading to an email gate that reveals the tailored specification alongside matched products.
  - **Brilliant Personalized Onboarding** (`Flow 4345`, 36 screens, `https://refero.design/flows/4345`): Goal -> current comfort level -> specific topic focus -> tailored path preview before trial commitment.
- **Primary Refero Screen:**
  - **Contra Project Rate & Savings Calculator** (`Screen 4d16a81a-e401-4c6a-b0a4-641da98d5f24`, `https://refero.design/pages/4d16a81a-e401-4c6a-b0a4-641da98d5f24`): Framed dark console displaying two concrete quantified deltas (`TIME SAVED` + `TOOL SPEND SAVED`), breakdown tabs, and inline email capture directly below the computed output.
- **Conversion Mechanics:**
  1. **Step 1 (Current Stack):** Which harness or tool runs daily? (`Claude Code`, `Cursor / Windsurf`, `Codex / OpenCode / Grok`, `Obsidian / Notion only`).
  2. **Step 2 (14-Day Build Target):** What concrete artifact ships in the next 14 days? (`Digital skill pack`, `Content + SEO engine`, `Music / media catalog`, `Client audit / internal automation`).
  3. **Step 3 (Bottleneck):** Where does work stall right now? (`No repeatable offer spec`, `Generic copy and visuals`, `Manual glue across tools`, `Compliance / claims risk`).
  4. **Step 4 (Price / Commitment Band):** Preferred starting lane (`Free starter kit`, `Focused single pack under USD 50`, `Complete blueprint under USD 100`, `Full multi-agent team harness`).
  5. **Output Desk:** Immediate deterministic Week-1 checklist + downloadable free Starter Kit + a relevant pack with the matching answers shown in plain language + `DemandSignal` event logged with explicit band intent.
- **Drop-Off Killers:** Never exceed 4 questions before showing value. Keep keyboard `1-4` shortcuts and `Enter` progression active. Make the diagnostic and its advertised sample immediately usable. Request an email when the buyer selects email delivery or follow-up.

---

### Archetype 2: The Two-Pane "Inspect Before You Buy" Pack Workbench

- **Primary Refero Screens & Flows:**
  - **Cycle Template Selection Workbench** (`Screen 618b2107-26a0-40e1-9e7a-9f7689a441f5`, `https://refero.design/pages/618b2107-26a0-40e1-9e7a-9f7689a441f5`): Left-hand structured file/template index with active selection state; right-hand full-height live document preview; sticky primary action in the rail.
  - **Select and Preview Template** (`Flow 1694`, 3 screens, `https://refero.design/flows/1694`): Category filter -> live content inspection -> primary use/acquire CTA.
  - **Teal Template Library** (`Screen fc705008-7230-4c75-be2d-766d1a4c678c`): Filterable left column paired with real specimen output on the right.
- **Primary Visual Containers:**
  - **Warp** (`Style 40a9c295-7a6f-48b3-ae15-2c4d171cf8fb`) + **Convex** (`Style d500b995-352a-4a4f-8016-cb00cdb6eb17`): Dark charcoal workbench (`#121212` / `#141414`), 1px `#2f2f2f` dividers, syntax colors (`#948ae3`, `#fc618d`, `#7bd88f`) strictly locked inside the code/markdown preview pane.
- **Conversion Mechanics:**
  - For a software or source-code pack, expose its real directory tree (`00-README.md`, `SKILL.md`, `schemas/*.json`, `scripts/*.mjs`, `checklists/*.md`), exact file count, total uncompressed kilobytes, and SHA-256 package digest.
  - Clicking any file in the left tree renders an authentic 25-to-40 line excerpt on the right, with a blurred lower fold and an honest footer note (`Showing lines 1-32 of 218 in 01-offer-architecture.md`).
- **What a buyer can verify:** Open a representative file and check whether its contents match the promised deliverable. Measure sample engagement and completed purchases separately.

---

### Archetype 3: The Physical-Specimen Vault & Guide Bridge

- **Primary Refero Screens:**
  - **Mural Workshop Guide Capture** (`Screen aca74dc4-a712-4a87-97af-03ea1c180446`, `https://refero.design/pages/aca74dc4-a712-4a87-97af-03ea1c180446`): Asymmetric two-column hero: tangible editorial specimen + table of contents on the left; compact capture form + time-to-read metadata on the right.
  - **Kit Onboarding Progress Bridge** (`Screen 45675e20-7cd5-4089-b1f1-ea15c5a880e3`): Post-signup immediate 3-step activation checklist instead of a blank thank-you screen.
- **Conversion Mechanics:**
  1. **Left 7 Columns:** Vector technical plate showing exact chapter/folder structure, word count, file formats (`.md`, `.json`, `.canvas`), and a real annotated page excerpt.
  2. **Right 5 Columns:** Literal headline naming the artifact, 3 concrete use cases, single email input, sentence-case primary button (`Send the starter vault`), and zero-spam note (`Direct .zip link + 1 setup note. Unsubscribe in one click.`).
  3. **Post-Submit Bridge (`/delivery/<slug>`):** Instant download button at the top of the screen, 3-command quickstart in the middle, and a quiet, relevant single-pack bridge at the bottom (`Want the automated linter and 14 production templates? Inspect the Claims Guard Pack ->`).

---

### Archetype 4: The Live In-Browser Telemetry / Config Micro-Audit

- **Primary Refero Flows & Screens:**
  - **Teal Analysis Walkthrough** (`Flow 2718`, 5 screens, `https://refero.design/flows/2718`): Deterministic score readout + specific line-item recommendations + left-side editable input.
  - **Zendesk ROI & Diagnostic Split** (`Screen 29ece5fd-5151-408a-993b-827dbeff0f19`): Input controls on left, live computed diagnostic readout + primary badge on right.
- **Best Portfolio Fit:** `MCP Doctor Diagnostic`, `Claims Guard Copy Linter Preview`, `Prompt Architecture Grader`.
- **Conversion Mechanics:**
  - Visitor pastes a sanitized `mcp_config.json` snippet, landing headline, or Suno prompt into a client-side deterministic evaluator (zero server storage required for raw input).
  - Evaluator outputs an instant pass/warn/fail table (for example: plaintext API key exposure, missing stdio fallback, em-dash overuse, vague CTA verb).
  - Free tier gives the immediate fix; paid tier (`Claims Guard Pack` or `System Architect Starter Kit`) ships the full repo pre-commit hook, CI workflow, and 30-rule pack.

---

### Archetype 5: The Studio Edition & Playable Specimen Desk

- **Primary Refero Screens, Flows & Styles:**
  - **Ableton Push Shop Page** (`Screen c293f913-7c99-4c41-8d92-2c6d9f0f12e7`, `https://refero.design/pages/c293f913-7c99-4c41-8d92-2c6d9f0f12e7`): Minimalist left specification narrative paired with side-by-side edition columns, expandable technical specs, and system requirements.
  - **ElevenMusic Pro Upgrade** (`Flow 12577`, 5 screens, `https://refero.design/flows/12577`): Studio context -> clear capability delta -> frictionless upgrade -> unlocked studio state.
  - **Elektron** (`Style 362d9644-ce48-40af-8c2a-35753ec54b5e`) + **Suno** (`Style 9844e7bf-4bff-48e6-8efc-e45002ce5226`).
- **Best Portfolio Fit:** `5 Suno Prompts`, `Vibe OS Pack`, `Suno Prompt Library`, `Visual Creation Loop`, `Aurora UI Kit`.
- **Conversion Mechanics:**
  - Show 3 real prompt-to-output pairs (exact prompt string + tempo/key/tag breakdown + resulting waveform/stem structure or live component render) above the fold before asking for a cent.

---

### Archetype 6: The Collector Monograph & Numbered Cohort Queue

- **Primary Refero Screens & Styles:**
  - **MSCHF Archive & Edition Spec** (`Screen 08e68e02-10b0-4480-a973-8fea780f8d05`, `https://refero.design/pages/08e68e02-10b0-4480-a973-8fea780f8d05`): Archival catalog numbering, physical specification callouts, and private drop access modal.
  - **Robinhood Numbered Waitlist** (`Screen 4d77351f-c53a-4983-9b7a-d3910dbe90e9`, `https://refero.design/pages/4d77351f-c53a-4983-9b7a-d3910dbe90e9`): High-contrast dark canvas with unmistakable queue confirmation and priority-share mechanic.
  - **Sequel** (`Style 50c47480-9451-420b-a372-eb42eda75e56`) + **OHZI Interactive Studio** (`Style 7524da9c-904a-458a-9d46-999772061d83`).
- **Best Portfolio Fit:** `Creation Chronicles`, `Dedicated World-Building Seed Pack`, `The Golden Age of Intelligence`, `Trinity AI Operator Suite`.
- **Conversion Mechanics:**
  - Never display a generic `"Coming Soon: Join Waitlist"` dead button. Frame upcoming flagship releases as **Edition 01 Dossiers** with an explicit syllabus/manifest table, target release window or readiness stage, price band transparency, and an intent-tagged reservation (`Reserve Edition 01 notice`) that records `DemandSignal` band willingness.

---

### Archetype 7: The Self-Serve Bundle & Ladder Economics Desk

- **Primary Refero Screens & Flows:**
  - **Amie Two-Column Tier Selector** (`Screen 548f5d54-3aea-42fd-8a84-a174139b1b97`, `https://refero.design/pages/548f5d54-3aea-42fd-8a84-a174139b1b97`): Left interactive tier radio cards (`Single Pack`, `Bundle`, `Full Team`) updating the right-hand included-deliverables list and exact dollar savings in real time.
  - **JetBrains Space Dark Pricing** (`Screen 19b2e4ee-e366-403e-bb2d-4ba5e48147b6`): Dark technical comparison table grouped by operator job rather than marketing fluff.
  - **Post-Checkout Activation** (`Flow 9923`, 4 screens, `https://refero.design/flows/9923`): Immediate return from checkout to an updated workspace/delivery state with download button, receipt verification, and first-run command.
- **Best Portfolio Fit:** `ABOS Pack Bundle`, `Income Architecture Blueprint`, `Agent Team Pro`, `Agentic Creator OS`.

---

## 3. The Six Non-Averaged Brand-World Reference Locks

Resolve the owning `brand-packs/<brand>/DESIGN.md` contract first; Refero references stay subordinate to approved brand tokens, typography, and color roles. Per `refero-design`, **never average multiple style references into a lukewarm middle**. Every product surface locks to **one primary foundation** and borrows at most **two bounded component details** while preserving strict token roles.

| Brand World | Primary Refero Style (UUID) | Canvas & Surface Hex Lock | Typography Lock | Role-Locked Accent | Borrowed Details (Max 2) | Explicit Anti-Slop Rejects |
|---|---|---|---|---|---|---|
| **1. Agentic Income** (`agenticincome.ai`) | **Linear Changelog** (`11d3e58a-87d7-4a9a-bbf5-720f4fd3ffc6`) | Canvas `#08090a`, Surface `#141516`, Elevated `#1c1c1f`, Line `#34343a`, Text `#f7f8f8` / `#d0d6e0` / `#8a8f98` | `Inter` (500 headlines, `-0.02em`) + `JetBrains Mono` (receipts, SHA-256, prices) | `#3ecf8e` (from **Supabase** `28aeb534`) strictly for verified receipts, pass badges & primary CTA | 1. **Supabase** (`28aeb534`) emerald verification role<br>2. **Convex** (`d500b995`) code-pane syntax (`#948ae3`, `#fc618d`, `#7bd88f`) | No purple/indigo SaaS glow, no passive-income claims, no emoji bullets, no `border-left: 4px` stripes |
| **2. FrankX Flagship** (`frankx.ai/products`) | **Warp** (`40a9c295-7a6f-48b3-ae15-2c4d171cf8fb`) | Void `#121212` / `#0a0a0b`, Obsidian `#090909`, Charcoal `#1e1e1d`, Iron `#353534`, Warm White `#faf9f6`, Ash `#868684` | `Inter` + `JetBrains Mono` (licensed display compatibility per `frankx/DESIGN.md`) | `#10b981` primary technical CTA; `#f59e0b` reserved for Soul/editorial notes | 1. **Eraser** (`66b9ff99`) diagram-as-evidence plates<br>2. **Amie** (`548f5d54`) interactive tier + deliverables split | No ALL-CAPS badges, no em-dashes in copy, no generic `"Join Waitlist"` buttons, no stock laptop mockups |
| **3. GenCreator Publishing** (`brand-packs/gencreator` Territory B) | **Craftwork** (`6d71e1ea-d306-4a0b-b9ab-64454cfac0cd`) *(structural light desk, subordinate to `gencreator/DESIGN.md`)* | Light paper `#fbf9f5` and ink `#221f1b` (>=90% of composition), restrained hairline grid | `Instrument Serif` (releases & editorial display) + `Instrument Sans` (reading, controls & evidence); mono reserved for source IDs, hashes & timestamps | Spot red `#c8322a` once per object to register edition, source, state, or signature (never sole semantic carrier) | 1. **Cycle** (`618b2107`) two-pane template preview<br>2. **Mural** (`aca74dc4`) 7:5 specimen hero | Never override Territory B paper/ink with dark neon lime consoles; no pastel rainbow blobs; sentence case only |
| **4. Vibe OS & Sonic** (`Suno Library`, `Vibe OS Pack`) | **Elektron** (`362d9644-ce48-40af-8c2a-35753ec54b5e`) | Absolute Zero `#000000`, Panel `#151515`, Graphite `#222222`, Input `#333337`, Text `#eeeef2` | Grotesk display + monospace parameter strip (`BPM`, `KEY`, `LUFS`, `MODEL`) | `#ffcc00` Amber LED for active parameter state; `#fd429c` (**Suno** `9844e7bf`) only on primary play/acquire pill | 1. **Suno** (`9844e7bf`) warm `#f7f4ef` lyric/prompt cards<br>2. **Ableton** (`c293f913`) edition comparison table | No cheesy cartoon headphones, no fake animated EQ bars unconnected to real audio metadata |
| **5. Literary & Worlds** (`Creation Chronicles`, `Soulbook`, `World-Building`) | **Sequel** (`50c47480-9451-420b-a372-eb42eda75e56`) | Midnight Void `#000000`, Steel `#202020`, Whisper `#ffffff`, Slate Dust CTA `#f5f5f0`, Mist `#c0c0c0` | Light-weight literary serif (`Newsreader` / `Instrument Serif` weight 400-500) + `Inter` UI | Monochrome `#f5f5f0` solid pill CTA; optional `#d4af37` archival seal (1% surface budget) | 1. **OHZI** (`7524da9c`) `#111111` specimen framing<br>2. **MSCHF** (`08e68e02`) edition dossier & numbering | Never leak fictional world lore terms into FrankX surfaces; no medieval fantasy clipart or heavy gold bevels |
| **6. Starlight Substrate** (`Field Guide`, `MCP Doctor`, `Atlas`) | **19-86** (`7a8c99db-5ce7-4fa4-b491-8f1fcac18991`) *(light monograph)* or **Krea** (`3a63b3fa-dc79-4dc3-935e-3f8f4ab447a7`) *(dark console)* | Light: `#ffffff` canvas, `#000000` 1px rules & text, `#595959` muted (`7.0:1` WCAG AAA)<br>Dark: `#000000` / `#171717` / `#ffffff` | Light-weight 400 tabular display numerals + `Inter` + `JetBrains Mono` | Strictly achromatic (`#000000` on `#ffffff` or `#ffffff` on `#000000`) | 1. **19-86** (`7a8c99db`) full-width 1px tabular index<br>2. **Teal** (`Flow 2718`) diagnostic score breakdown | Zero gradients, zero drop shadows on light monograph, zero marketing superlatives |

---

### Reference screens for individual product tasks

These screens refine a single interaction within the owning brand’s established visual direction. Use the linked reference for that task. The product owner retains the typography, assets, tone and current release decision. A reference screenshot establishes design provenance. Count acquisition, activation or sales only from an observed customer event.

| Product task | Reference | Interaction to test |
| --- | --- | --- |
| Starlight Intelligence | [Linear](https://refero.design/pages/1a493a2c-7d09-4143-b0dd-745781ea7991) | When the source cannot open, show the failed retrieval alongside the result. |
| GenCreator | [Runway](https://refero.design/pages/84ff3cca-5f7b-4ef7-9a67-a921e5934a21) | A prompt, a tool run and the resulting editable asset must survive reopening the same project. |
| FrankX | [Stripe](https://refero.design/pages/e79de296-bea7-49b7-bfa4-6ccd76259386) | Count a qualified offer click only after the reader reaches a relevant sample or demonstration. |
| Starlight Technology | [Apple](https://refero.design/pages/8417a985-889a-48bc-85e7-a0e054c5ef11) | Each changed hardware option changes the attributable bill of materials or a visible compatibility explanation. |
| Reality Architect | [Open](https://refero.design/pages/246153d3-4f1f-420e-ace9-ddf0006e0bc3) | Reopen the saved practice and inspect the entry and time. Avoid invented streaks. |
| Starlight Academy | [Promova](https://refero.design/pages/8c5289da-77a6-474f-b7eb-e0bcec60163e) | Resume the assigned exercise with the recorded answer or clearly labeled unsaved state. |
| Agentic Income | [Vercel](https://refero.design/pages/73675061-8485-4c1d-854d-d3061ce2e334) | Paid or earned status requires a trusted receipt. Forecasts must identify their assumptions. |
| Arcanea | [SAVEE](https://refero.design/pages/5251d485-36ba-4e65-88d8-792639963ed3) | The bookplate opens its owning folio. A cropped cover keeps the identifying silhouette and edition visible. |
| Vibeclubs | [Volkshotel](https://refero.design/pages/9c005302-f20f-4f60-af83-734627e3960a) | The session page resolves to the registration or listening destination and keeps date, timezone and availability visible. |
| Anime Legends | [Runway](https://refero.design/pages/2b9edcb0-0f5a-4487-8525-7930d74c7cec) | Selecting an episode opens the indexed work with its credits and medium preserved. |
| Rial / Aurevia Energy | [Tesla](https://refero.design/pages/bfa2ba01-47ee-4337-9884-9c7bb73762fa) | The selected inquiry reaches the appropriate owner, with origin and consent retained. |
| AI Architect Academy | [Skillshare](https://refero.design/pages/205cc4a3-ae6d-422b-b6d0-a62b618a905c) | The learner can reopen the exact artifact and its assessment after returning. |
| Ocean Intelligence | [Windy](https://refero.design/pages/7a58d565-1e99-489f-837b-889d070ed98e) | Changing the site or dataset updates the headline, timestamp and legend together. A missing observation stays visibly unavailable. |
| Blue Life Commons | [Microsoft Project SPARROW](https://refero.design/pages/5177cdc0-666d-4eb2-aabc-90f5f3debf3b) | Opening the specimen preserves its identifier, its source and the photograph credit on phone and desktop. |

## 4. Craft and measurement at the point of decision

1. **Navigation and action labels.** Follow the owning brand’s editorial rules. Keep actions distinguishable at narrow widths and under keyboard navigation.
2. **Decision hierarchy.** Give the visitor a clear next action where a decision is required. Keep navigation, secondary actions and exploration available where they serve the actual journey.
3. **Show the actual deliverable.** Use a source excerpt for software, a readable spread for a publication, a playable clip for audio or a manipulable object for a spatial product. Caption what is included. Keep labels and prices selectable and accessible.
4. **Motion.** Use the product’s motion tokens for interactions it actually supports. Verify that reduced-motion users can reach the same result.
5. **Commercial evidence.** Reuse the product’s approved events for real decisions. An existing `DemandSignal` event can qualify interest when that product collects it. Record only fields the event uses and respect the product’s consent policy. Confirm payment from a trusted transaction receipt.
