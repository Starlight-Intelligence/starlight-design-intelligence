# Arcanea product-reference library (lane C)

Generated 2026-12-08. 70 records. Machine-readable copy: `/tmp/claude-0/s/324558373229/scratchpad/lane-c-references.json`.

Method: Refero MCP first (screens, flows, sites), then Firecrawl search restricted to official domains for products Refero lacked. Every record cites the exact URL a tool returned. Nothing here was inferred from memory; where only a URL or a docs excerpt was returned, the limitations field says so.

Evidence mix: refero_screen 5, refero_flow 37, official_page 15, official_docs 13.

## Counts by surface

| Surface | Records |
|---|---|
| brand-home | 3 |
| worlds-discovery | 4 |
| reader | 4 |
| character-chat | 3 |
| onboarding | 4 |
| world-workspace | 4 |
| narrative-planning | 4 |
| manuscript | 3 |
| character-intelligence | 5 |
| character-to-agent | 4 |
| visual-creation | 7 |
| publishing | 3 |
| game-dev | 3 |
| app-foundry | 4 |
| canon-timeline | 4 |
| commerce | 3 |
| marketplace | 4 |
| collaboration | 4 |

## Coverage gaps

- Inworld: no character-creation UI page returned; only API docs (TTS steering) recorded.
- Kindle: not searched separately; Apple Books and ElevenReader cover reader settings.
- Steam store page and player profile screens: only Steamworks asset docs recorded.
- Figma multiplayer and spatial canvas: only the variants help article recorded.
- Replit and v0 chat-to-app screens: only deployment/publish docs recorded; Lovable and Mocha Refero flows cover the chat-plus-preview loop.

## Brand home (`brand-home`)

### LC-001 Runway: Gen-4 landing page
- Source: https://refero.design/pages/1744d58a-0845-4c5f-aa07-f753820cbfae (refero_screen, screen 1744d58a-0845-4c5f-aa07-f753820cbfae)
- Pattern: Model launch page led by full-bleed generated media; copy sits under the media and explains the capability through the output
- Why it fits: Arcanea's home can lead with finished world artifacts (a page, a character, a map) instead of feature lists, so the first read is the work itself.
- Limitations: Runway's dark cinematic look and film-reel framing are its brand signature; do not copy layout rhythm or type. Arcanea media must be original and rights-cleared.

### LC-002 Higgsfield: Generate / Cinema Studio 4.0
- Source: https://higgsfield.ai/generate (official_page)
- Pattern: Output-first creation entry: capability is presented through example results, with 30+ camera movement presets and 50+ color palettes selectable per scene
- Why it fits: Shows how to sell a creation platform by showing what a preset produces before asking for a prompt; fits Arcanea's 'see a world, then make one' entry.
- Limitations: Preset counts and camera names are Higgsfield product facts, not Arcanea claims. Avoid the dense effect-wall feel on a brand home; keep one artifact per viewport.

### LC-003 Lovable: Start Project Prompt
- Source: https://refero.design/flows/12303 (refero_flow, screen abe1d673-a41f-4932-9f10-c153bd4486f1)
- Pattern: Homepage hero is a working prompt box; template inspiration cards below the prompt seed the first request
- Why it fits: A live 'describe your world' input on the home page turns the brand surface into the first step of the product loop.
- Limitations: Lovable's gradient hero is recognisable; do not reuse it. A prompt box on the home page must state what happens next and what it costs.


## Worlds discovery (`worlds-discovery`)

### LC-004 Runway: Runway Studios page
- Source: https://refero.design/pages/f0f23a03-ef0c-4129-99f0-68314e6f32b6 (refero_screen, screen f0f23a03-ef0c-4129-99f0-68314e6f32b6)
- Pattern: Left category list plus horizontal carousels of films per category
- Why it fits: Category rail plus per-genre carousels maps directly to browsing worlds by element, genre or academy without a search box.
- Limitations: Carousels hide items past the fold; pair with a full grid view. Do not copy Runway's film-festival framing.

### LC-005 Sora: Vertical video feed
- Source: https://refero.design/pages/4ae79803-c52d-4d32-b9aa-be9ce50accec (refero_screen, screen 4ae79803-c52d-4d32-b9aa-be9ce50accec)
- Pattern: Full-screen vertical feed of generated videos with a remix action on each item
- Why it fits: Remix on a discovery card lets a reader become a creator in one step: fork a world scene into their own workspace.
- Limitations: Infinite feeds reward attention over depth; Arcanea should cap sessions and show provenance and remix lineage on every card.

### LC-006 Apple Books: Chart Category Browse
- Source: https://refero.design/flows/11943 (refero_flow)
- Pattern: Paid/Free ranking toggle with genre filter over a ranked list
- Why it fits: Simple ranked charts by genre give the library a legible 'what people are reading' view for published Arcanea stories.
- Limitations: Rankings need anti-gaming rules and honest counts; do not show charts before there is real readership data.

### LC-007 Xbox: Catalog filters with empty state
- Source: https://refero.design/flows/7692 (refero_flow)
- Pattern: Faceted catalog filters with an explicit empty state when no results match
- Why it fits: Facets (element, rating, length, status) plus a useful empty state suit a growing catalogue of worlds and games.
- Limitations: Xbox green and tile system are brand marks; borrow only the facet and empty-state behaviour.


## Reader (`reader`)

### LC-008 Apple Books: Customize Reading Appearance
- Source: https://refero.design/flows/11928 (refero_flow)
- Pattern: 20-step flow: theme presets (Paper, Calm), font choice, bold toggle, layout, justification and page-transition settings in one sheet
- Why it fits: Shows the full depth of reader comfort settings Arcanea's reader needs, grouped in a single sheet that previews live on the page.
- Limitations: Theme names belong to Apple; Arcanea themes should use its own token names. Do not copy iOS sheet chrome on web.

### LC-009 Apple Books: Ebook Reading and Chapter Navigation
- Source: https://refero.design/flows/11921 (refero_flow)
- Pattern: Contents panel opens over the page; tapping a chapter jumps the reader there
- Why it fits: Chapter jump from a contents panel is the baseline for long Arcanea books and multi-part sagas.
- Limitations: Platform-native gestures differ on web; provide keyboard and visible controls.

### LC-010 ElevenReader: Reader Customization
- Source: https://refero.design/flows/8962 (refero_flow)
- Pattern: Combined listening and text settings: voice playback alongside text display options
- Why it fits: Arcanea texts can be read or heard; one settings surface for both modes keeps the reader simple.
- Limitations: Synthetic narration of Arcanea characters requires voice rights and labelling; do not imply a human narrator.

### LC-011 WEBTOON: CANVAS episode viewer
- Source: https://m.webtoons.com/en/challenge/vertical-scroll-example/vertical-scroll-example/viewer?title_no=572304&episode_no=1 (official_page)
- Pattern: Series list page links to a per-episode vertical-scroll viewer (title_no + episode_no URL structure)
- Why it fits: Episode-addressable vertical scroll is the right shape for illustrated Arcanea chapters on mobile.
- Limitations: Only the page title and URL structure were returned; no viewer UI detail was verified. The example series is a third-party self-published work, not a design reference to copy.


## Character chat (`character-chat`)

### LC-012 Character.AI: Creator Guide: Greeting and Voice
- Source: https://support.character.ai/hc/en-us/articles/50609011294235-4-Greeting-and-Voice-%EF%BC%90-%E3%83%8E (official_docs)
- Pattern: Creator sets a character's opening greeting and voice, which frame the first turn of every conversation
- Why it fits: The greeting is the character's first impression; Arcanea's character chat should let creators author it and preview it before publishing.
- Limitations: Character.AI's teen-safety and companionship issues are a caution: Arcanea needs clear age gating, AI disclosure and no romantic-companion defaults.

### LC-013 WURRD: AI practice chat that generates a story
- Source: https://refero.design/flows/7862 (refero_flow)
- Pattern: Chat session whose output is assembled into a short story at the end
- Why it fits: Turning a conversation with a character into a saved story artifact links character chat to the manuscript surface.
- Limitations: Generated story must be marked as draft and attributed; the user should own and edit it.

### LC-014 WhatsApp: Meta AI voice chat setup
- Source: https://refero.design/flows/12673 (refero_flow)
- Pattern: Voice-chat setup inside an existing messaging thread before the first spoken turn
- Why it fits: Voice conversations with Arcanea characters need an explicit setup step (voice, consent, mic) before audio starts.
- Limitations: Do not imitate WhatsApp chrome or Meta AI branding.


## Onboarding (`onboarding`)

### LC-015 Brilliant: Personalized learning onboarding
- Source: https://refero.design/flows/4345 (refero_flow)
- Pattern: Sequential questions (goals, focus, topics, comfort level) end in recommended learning paths and a dashboard
- Why it fits: Arcanea's 'choose your path' (reader, writer, worldbuilder, game maker) can follow the same goal-to-recommendation sequence.
- Limitations: Keep it short; every question must change what the user sees. Do not borrow Brilliant's illustration style.

### LC-016 Duolingo: Course setup
- Source: https://refero.design/flows/11808 (refero_flow)
- Pattern: Course choice, motivation, proficiency, then a path dashboard
- Why it fits: A visible path after onboarding suits Arcanea's academy progression without inventing ranks the user has not earned.
- Limitations: Duolingo's mascot and streak mechanics are its identity and a known pressure pattern; avoid both.

### LC-017 Make: Onboarding questionnaire
- Source: https://refero.design/flows/10956 (refero_flow)
- Pattern: Short questionnaire whose answers configure a personalized dashboard
- Why it fits: Shows the payoff of onboarding as a configured workspace rather than a tour.
- Limitations: B2B tone; Arcanea copy should stay creator-first.

### LC-018 Replo: Setup wizard: brand styles and templates
- Source: https://refero.design/flows/2051 (refero_flow)
- Pattern: Wizard captures brand styles, then offers templates pre-styled with them
- Why it fits: A world-style step (palette, type, element) that immediately restyles starter templates makes onboarding feel productive.
- Limitations: Starter templates must be original Arcanea content, not scraped styles.


## World workspace (`world-workspace`)

### LC-019 World Anvil: Homepage feature overview
- Source: https://www.worldanvil.com/ (official_page)
- Pattern: One workspace combining wiki articles, interactive maps, timelines, a campaign manager, Manuscripts and a TODO list
- Why it fits: Confirms the module set a serious worldbuilder expects in one place; Arcanea's world workspace should cover the same entity types.
- Limitations: World Anvil's dense, template-heavy UI is a known learning-curve cost; take the module scope, not the screen density or visuals.

### LC-020 Campfire: Write: modules
- Source: https://www.campfirewriting.com/write (official_page)
- Pattern: 18 interconnected modules (characters, locations, timeline, flowcharts and more) that cross-link inside one project
- Why it fits: Module-per-entity-type with cross-links is a clean information model for Arcanea worlds.
- Limitations: 18 modules is a lot of navigation; Arcanea should start with fewer entity types and grow.

### LC-021 Memotron: Nodes rail with search
- Source: https://refero.design/flows/8339 (refero_flow)
- Pattern: Left rail lists all nodes with search; selecting a node focuses it in the main view
- Why it fits: A searchable entity rail beside the canvas keeps large worlds navigable.
- Limitations: Generic productivity look; Arcanea needs its own visual identity.

### LC-022 Figma: Create and use variants
- Source: https://help.figma.com/hc/en-us/articles/360056440594-Create-and-use-variants (official_docs)
- Pattern: Component sets group variants; instances on the canvas switch variant through property values in the panel
- Why it fits: Entity templates with properties (a character type with variants per age or faction) can work like component sets and instances.
- Limitations: Docs page, not a screen. Figma's multiplayer and canvas visuals were not verified here; borrow the instance-property model only.


## Narrative planning (`narrative-planning`)

### LC-023 Plottr: Features
- Source: https://plottr.com/features/ (official_page)
- Pattern: Drag-and-drop visual timeline of plotlines, story bibles with tags, series planning and automated outlines
- Why it fits: Plotline rows against chapter columns is the planning grid Arcanea's narrative surface needs.
- Limitations: Automated outline claims are Plottr's; do not repeat them. Its timeline styling is plain and should not be copied as-is.

### LC-024 Plottr: Series bible: Series View
- Source: https://plottr.com/series-bible-hacks/ (official_page)
- Pattern: Series View where plotlines are renamed to books and shown as parallel columns
- Why it fits: Arcanea sagas span books; a series view that plans across volumes fits multi-book worlds.
- Limitations: Workaround-style feature (renaming plotlines); Arcanea should model books as first-class objects.

### LC-025 Scrivener: Corkboard
- Source: https://www.literatureandlatte.com/blog/organize-your-scrivener-project-with-the-corkboard (official_page)
- Pattern: Index-card corkboard of scenes that can be rearranged to restructure the manuscript
- Why it fits: Cards that reorder the real manuscript keep planning and writing in sync.
- Limitations: Skeuomorphic corkboard texture is dated; keep the behaviour, not the look.

### LC-026 Miro: Idea to Solution Mapping
- Source: https://refero.design/flows/108 (refero_flow)
- Pattern: Sticky notes connected with arrows, each connector with style controls
- Why it fits: Free-form causal mapping helps writers plan plot causality before committing to a timeline.
- Limitations: Miro's yellow-sticky visual language is familiar; style connectors with Arcanea tokens.


## Manuscript (`manuscript`)

### LC-027 Scrivener: Binder, Corkboard and Outliner
- Source: https://www.literatureandlatte.com/blog/integrating-scriveners-binder-corkboard-and-outliner (official_page)
- Pattern: Left binder tree stays linked to corkboard and outliner views; the Inspector Synopsis appears in all three; outliner adds metadata columns
- Why it fits: One document tree with three synchronized views (tree, cards, table) and a shared synopsis is the strongest manuscript model found.
- Limitations: Scrivener's density suits experts; Arcanea should default to fewer panels and reveal the outliner on demand.

### LC-028 Sudowrite: Story Bible
- Source: https://docs.sudowrite.com/using-sudowrite/1ow1qkGqof9rtcyGnrWUBS/what-is-story-bible/jmWepHcQdJetNrE991fjJC (official_docs)
- Pattern: Story Bible holds characters, world and outline that the AI references when drafting
- Why it fits: AI drafting grounded in a project bible is exactly how Arcanea's writing assistant should use canon.
- Limitations: Generated prose must stay labelled as draft; Arcanea must show which canon entries the AI used.

### LC-029 Hashnode: Article Title Assistant
- Source: https://refero.design/flows/3922 (refero_flow)
- Pattern: Split editor with an AI sidebar showing suggestion cards beside the draft
- Why it fits: A side panel keeps AI suggestions next to, not inside, the author's text until accepted.
- Limitations: Blog-tool styling; generic.


## Character intelligence (`character-intelligence`)

### LC-030 Character.AI: Creator Guide: Character Definition
- Source: https://support.character.ai/hc/en-us/articles/50609183646875-5-Character-Definition (official_docs)
- Pattern: Long-form definition field describing how the character thinks and speaks, used to steer replies
- Why it fits: Arcanea character sheets should separate lore facts from a behaviour definition that drives dialogue.
- Limitations: Free-text definitions are hard to audit; Arcanea should add structured fields and canon links.

### LC-031 Campfire: Relationships tutorial
- Source: https://campfirewriting.com/learn/relationships-tutorial (official_page)
- Pattern: Relationship web where each card is a Characters Module profile, a named color key acts as the legend, and connected characters auto-link
- Why it fits: A relationship web tied to real character records is the right view for Arcanea factions, houses and families.
- Limitations: Color-only legends fail accessibility; add labels and patterns.

### LC-032 Memotron: Relations management
- Source: https://refero.design/flows/8334 (refero_flow)
- Pattern: Create a named relation tag between two nodes
- Why it fits: Typed relations (mentor, rival, sworn to) make the character graph queryable.
- Limitations: Generic UI.

### LC-033 PlayStation: Character bio modal
- Source: https://refero.design/screens/63a9fea8-3f1e-41b0-9660-1d168078947d (refero_screen, screen 63a9fea8-3f1e-41b0-9660-1d168078947d)
- Pattern: Character bio modal with two portraits and biography text
- Why it fits: A compact public character card for readers, separate from the creator's full sheet.
- Limitations: The example character is third-party IP; reference the layout only.

### LC-034 ChatGPT: Persona Customization
- Source: https://refero.design/flows/7037 (refero_flow)
- Pattern: Name, role, personality preset, trait chips, context field and capability toggles
- Why it fits: Trait chips plus capability toggles are a usable structure for configuring how an Arcanea character behaves.
- Limitations: Do not copy OpenAI UI chrome; Arcanea capability toggles must map to real permissions.


## Character to agent (`character-to-agent`)

### LC-035 n8n: Chatbot Agent Setup
- Source: https://refero.design/flows/9509 (refero_flow)
- Pattern: AI Agent node on a workflow canvas: assign model, surface configuration warnings, then run a test
- Why it fits: Turning a character into an agent needs visible model assignment, warnings and a test run before deploy.
- Limitations: Node-graph complexity is high for creators; hide it behind a simple form with an advanced canvas view.

### LC-036 Raycast: Create and use AI preset
- Source: https://refero.design/flows/10188 (refero_flow)
- Pattern: Preset form (instructions, creativity, model, extensions), then a chat that uses the preset
- Why it fits: Instructions plus tool access plus a test chat is the minimum viable character-agent builder.
- Limitations: Extension access maps to real permissions; Arcanea must show what an agent can do before it runs.

### LC-037 Grok: Personalized Voice Settings
- Source: https://refero.design/flows/6082 (refero_flow)
- Pattern: Create a persona with three fields, choose a voice and set speaking speed
- Why it fits: A short persona plus voice setup suits giving an Arcanea character a spoken agent presence.
- Limitations: Voice cloning of real people is out of scope; voices must be licensed or synthetic and labelled.

### LC-038 Inworld: TTS Steering
- Source: https://docs.inworld.ai/tts/capabilities/steering (official_docs)
- Pattern: API request carries reasoningContext (scene description) and previousRequests so the voice performance fits the moment
- Why it fits: Passing scene context to the voice layer is how an Arcanea character agent can stay in tone across a conversation.
- Limitations: API docs only; no Inworld character-creation UI was returned. Do not claim Inworld behaviour beyond this endpoint.


## Visual creation (`visual-creation`)

### LC-039 Midjourney: Modifying Your Creations
- Source: https://docs.midjourney.com/hc/en-us/articles/33329329805581-Modifying-Your-Creations (official_docs)
- Pattern: Per-image Vary (Subtle) and Vary (Strong) actions to iterate from a chosen result
- Why it fits: Two clear iteration strengths are easy to learn and fit concept art for Arcanea locations and characters.
- Limitations: Midjourney output terms and style lineage need checking per asset; never prompt named living artists.

### LC-040 Midjourney: Getting Started: Organize page
- Source: https://docs.midjourney.com/hc/en-us/articles/33329261836941-Getting-Started-Guide (official_docs)
- Pattern: Organize page for sorting and filtering past generations
- Why it fits: Generation history needs an organizing view so world art becomes a library, not a stream.
- Limitations: Docs description only; screen layout not verified.

### LC-041 Leonardo: Generated Image Review and Reuse
- Source: https://refero.design/flows/12891 (refero_flow)
- Pattern: Results gallery, preview, action menu and regenerate from a chosen image
- Why it fits: Review then reuse (as reference, as variation) keeps visual work iterative.
- Limitations: Leonardo's model names and presets are product-specific.

### LC-042 Melius: Generate and Review Images
- Source: https://refero.design/flows/14084 (refero_flow)
- Pattern: Select multiple models and an aspect ratio, compare results side by side, open a detail view
- Why it fits: Side-by-side model comparison lets creators pick the best render for canon art.
- Limitations: Comparing many models multiplies cost; show the price before running.

### LC-043 Canva: Magic Media Image Generator
- Source: https://refero.design/flows/8045 (refero_flow)
- Pattern: Style and layout choices, prompt, results grid, 'more like this' variations, insert to canvas
- Why it fits: Generation that lands directly on a layout canvas suits book covers and world posters.
- Limitations: Canva's brand and template library are its own; insert into Arcanea's own canvas.

### LC-044 Higgsfield: Cinema Studio 4.0 announcement
- Source: https://higgsfield.ai/blog/cinema-studio-4-0 (official_page)
- Pattern: Four camera types (Modern, DV Camcorder, 35mm, 8mm) as named looks applied to a scene
- Why it fits: Named camera looks give cinematic control without technical jargon; fits Arcanea trailers and scene clips.
- Limitations: Camera type names are Higgsfield's; define Arcanea's own looks.

### LC-045 Variant: Multi-artifact mobile concept generation
- Source: https://refero.design/flows/11475 (refero_flow)
- Pattern: Add references, the assistant extracts themes, placeholders turn into artboards on a canvas
- Why it fits: Placeholder artboards that fill in as generation completes show progress spatially on a canvas.
- Limitations: Product-design focus; adapt for world art boards.


## Publishing (`publishing`)

### LC-046 Reedsy: Reedsy Studio: Format a book
- Source: https://reedsy.com/studio/format-a-book/ (official_page)
- Pattern: Typeset to designed themes, customize trim size and appearance, export EPUB and print-ready PDF for print-on-demand
- Why it fits: Theme plus trim size plus two export targets is the complete publishing path Arcanea authors need.
- Limitations: Reedsy theme fonts (e.g. Lato and Merriweather) are their choice; Arcanea themes follow its own type system.

### LC-047 Atticus: Preview Your Formatted Book
- Source: https://www.atticus.io/preview-your-formatted-book/ (official_page)
- Pattern: Previewer beside the writing editor, then Export to PDF and Export to ePub buttons under the previewer; PDF render reports when ready
- Why it fits: Preview inside the editor with export directly beneath it keeps formatting honest before publication.
- Limitations: Atticus screenshots are dated WordPress-hosted images; take the flow, not the visuals.

### LC-048 WEBTOON: CANVAS series list
- Source: https://m.webtoons.com/en/canvas/vertical-scroll-example/list?title_no=572304 (official_page)
- Pattern: Self-published series page listing episodes under one title
- Why it fits: A series page with numbered episodes is how serialized Arcanea stories should publish.
- Limitations: Only title and URL structure verified; third-party example series.


## Game dev (`game-dev`)

### LC-049 Unreal Engine: Unreal Editor Interface
- Source: https://dev.epicgames.com/documentation/unreal-engine/unreal-editor-interface (official_docs)
- Pattern: Level Viewport center, Outliner (hierarchical tree of level content) top-right, Details panel below it showing properties of the selected Actor
- Why it fits: Viewport plus outliner plus contextual details is the proven scene-editor layout for Arcanea's game and scene builder.
- Limitations: Full engine density is too much for creators; reduce to a few panels. Unreal UI and icons are Epic's.

### LC-050 Godot: Inspector Dock
- Source: https://docs.godotengine.org/en/stable/tutorials/editor/inspector_dock.html (official_docs)
- Pattern: Inspector edits the node selected in the Scene Tree dock; resources can be dragged in from the FileSystem dock
- Why it fits: Drag from asset browser into an inspector slot is a direct way to attach Arcanea assets (art, audio, characters) to scene objects.
- Limitations: Docs page; exact dock layout not captured.

### LC-051 Unity: Hierarchy window
- Source: https://docs.unity3d.com/6000.2/Documentation/Manual/Hierarchy.html (official_docs)
- Pattern: Hierarchy window creates and organizes GameObjects and their visibility; several scenes can be open at once
- Why it fits: Multiple open scenes in one hierarchy suits worlds with many locations edited together.
- Limitations: Docs page; Unity UI not to be copied.


## App foundry (`app-foundry`)

### LC-052 Lovable: Create Landing Page
- Source: https://refero.design/flows/12307 (refero_flow, screen 1a86e848-bc25-4155-9c9f-ac49af845b38)
- Pattern: Prompt with voice, attachments and image annotation, then build mode workspace: chat left, working status and source review, generated live preview
- Why it fits: Chat plus visible build status plus live preview is the core loop for generating world apps.
- Limitations: Lovable's purple-gradient brand is distinctive; do not copy. Show cost and failure states honestly.

### LC-053 Mocha: Create Photo Gallery with AI
- Source: https://refero.design/flows/11607 (refero_flow)
- Pattern: Prompt modal with model, visibility and template; builder shows files being read and features mid-build; finished preview; app appears on dashboard
- Why it fits: Narrated build progress (reading files, adding features) builds trust during long generations.
- Limitations: Progress narration must reflect real steps, never fake activity.

### LC-054 v0: Deployments
- Source: https://v0.app/docs/deployments (official_docs)
- Pattern: Working branches get preview deployments for review; publishing updates the production deployment
- Why it fits: Preview-then-publish separates experimenting with a world app from making it public.
- Limitations: Docs only; screen not verified. Arcanea must keep publish human-approved.

### LC-055 Replit: Publish your app
- Source: https://docs.replit.com/build/publish-your-app (official_docs)
- Pattern: Development Preview for building and testing; Publishing packages the app, checks the release and routes a domain; published project shows production status and live URL
- Why it fits: Explicit preview vs production states and a post-publish status view are what Arcanea's App Foundry needs.
- Limitations: Docs page; Replit pricing and infra are not Arcanea's.


## Canon timeline (`canon-timeline`)

### LC-056 World Anvil: Worldbuilding software overview
- Source: https://www.worldanvil.com/worldbuilding-software (official_page)
- Pattern: Timelines in list, span and Chronicles views, family trees, and Manuscripts cross-referencing world articles
- Why it fits: Multiple timeline views over the same events (list, spans, narrative chronicle) fit Arcanea's canon history.
- Limitations: Feature claims are World Anvil's marketing copy; screens not verified.

### LC-057 Campfire: Timeline tutorial
- Source: https://campfirewriting.com/learn/timeline-tutorial (official_page)
- Pattern: Plot-structure templates, a sticky-note canvas plus a Gantt chart, with acts as sections
- Why it fits: Switching between a loose canvas and a Gantt view lets writers start messy and end precise.
- Limitations: Gantt for story time can mislead when chronology is non-linear; support fuzzy dates.

### LC-058 Linear: Project Timeline Zoom
- Source: https://refero.design/flows/6676 (refero_flow)
- Pattern: Timeline zoom from year to month
- Why it fits: Zoom levels let one canon timeline cover ages and days without separate pages.
- Limitations: Linear's minimal style is widely copied; keep Arcanea's own tokens.

### LC-059 Wrike: Gantt timescale zoom
- Source: https://refero.design/flows/1516 (refero_flow)
- Pattern: Gantt chart with timescale zoom and dependency links between items
- Why it fits: Dependencies (event B requires event A) help catch canon contradictions.
- Limitations: Project-management density; simplify.


## Commerce (`commerce`)

### LC-060 PlayStation: Game Purchase and Confirmation
- Source: https://refero.design/flows/7765 (refero_flow)
- Pattern: Product detail page with a right-side purchase panel, then confirmation
- Why it fits: A persistent purchase panel beside rich product media fits buying Arcanea books, games and packs.
- Limitations: PlayStation blue and store chrome are brand marks; no dark patterns around price.

### LC-061 Lovable: Plans and credits management
- Source: https://refero.design/flows/12301 (refero_flow)
- Pattern: Plan overview, Stripe checkout, updated plan status after return
- Why it fits: Credits and plan status in one place, with external checkout, is a clear model for creator tiers.
- Limitations: Credit systems can obscure real cost; show prices in currency and what a credit buys.

### LC-062 Steam: Graphical Assets overview
- Source: https://partner.steamgames.com/doc/store/assets (official_docs)
- Pattern: Store page built from fixed-size capsules (header 920x430, small, main, vertical) plus library capsule and library hero assets
- Why it fits: A fixed capsule system gives every Arcanea game or book a consistent store and library presence from one asset kit.
- Limitations: Steam's sizes are Steam's; define Arcanea's own asset spec. Docs page, not a store screen.


## Marketplace (`marketplace`)

### LC-063 Fourthwall: Product details editor
- Source: https://refero.design/flows/7288 (refero_flow)
- Pattern: Mockups, AI-written description, price with earnings shown, publish or hidden visibility
- Why it fits: Showing creator earnings next to price and a hidden/published toggle suits Arcanea marketplace listings.
- Limitations: AI descriptions must be editable and reviewed; never auto-publish.

### LC-064 The Leap: AI-generated Challenge product
- Source: https://refero.design/flows/4556 (refero_flow)
- Pattern: Generated product with Build, Setup and Market tabs, visibility control, and a publish celebration
- Why it fits: Tabs that split building, configuring and marketing a listing keep a creator product manageable.
- Limitations: Celebration moments should be restrained; no income promises.

### LC-065 Replo: Template marketplace picker
- Source: https://refero.design/flows/2092 (refero_flow)
- Pattern: Marketplace template picker for starting a page from a template
- Why it fits: A template marketplace is how Arcanea creators could share world templates and starter kits.
- Limitations: Licensing for shared templates must be explicit per item.

### LC-066 Contra: Creator profile
- Source: https://refero.design/pages/3e5081c7-5022-44bd-9c87-b4c9718e74fc (refero_screen, screen 3e5081c7-5022-44bd-9c87-b4c9718e74fc)
- Pattern: Creator profile with portfolio carousel and tabs
- Why it fits: A creator profile that leads with portfolio work suits Arcanea creators selling worlds and services.
- Limitations: Contra's visual style is its own.


## Collaboration (`collaboration`)

### LC-067 Lovable: Design Preview Comments
- Source: https://refero.design/flows/12338 (refero_flow)
- Pattern: Inline comment pins on the preview plus a comments sidebar
- Why it fits: Pinned comments on a world page or app preview let co-creators review in context.
- Limitations: Generic pattern; style with Arcanea tokens.

### LC-068 Rork: Invite Collaborators
- Source: https://refero.design/flows/12169 (refero_flow)
- Pattern: Invite by email plus a shareable link
- Why it fits: Two invite paths cover both known collaborators and open review.
- Limitations: Share links need permission levels and expiry.

### LC-069 Synthesia: Scene Feedback Comment
- Source: https://refero.design/flows/13747 (refero_flow)
- Pattern: Comment pinned to a location on a specific scene
- Why it fits: Scene-anchored feedback suits storyboards and Arcanea scene clips.
- Limitations: Video-product chrome; adapt.

### LC-070 Dropbox: Video Comment Review
- Source: https://refero.design/flows/13040 (refero_flow)
- Pattern: Timestamped comment with an @mention
- Why it fits: Timestamp plus mention is the right review unit for audio dramas and trailers.
- Limitations: Dropbox brand blue; avoid.

## 8 cross-cutting patterns Arcanea should adopt

1. **One entity, several synchronized views.** Scrivener's binder, corkboard and outliner share one document tree and one synopsis (LC-027); World Anvil shows the same events as list, span and Chronicles timelines. Arcanea characters, places and events should each be one record shown as card, table, graph or timeline, never copies.
2. **AI grounded in the project's own canon, with the sources shown.** Sudowrite's Story Bible feeds its drafting; Character.AI's definition steers replies; Inworld passes scene context to the voice layer. Arcanea's assistant should draft from the world's canon and list which entries it used.
3. **Suggestions beside the text, applied on accept.** Hashnode's AI sidebar and ChatGPT's suggestion popover keep generated text out of the manuscript until the author chooses it.
4. **Show the output before asking for input.** Runway Gen-4 and Higgsfield's Cinema Studio lead with results and presets; Lovable's home prompt sits over template inspiration. Arcanea's home and creation entry points should open on a real world artifact.
5. **Iterate from a chosen result.** Midjourney Vary subtle/strong, Leonardo regenerate and reuse, Canva 'more like this', Melius side-by-side comparison. Every generated asset should offer vary, compare and reuse as reference.
6. **Narrated build progress, then preview, then a separate publish step.** Lovable and Mocha show build status and a live preview; v0 and Replit separate preview deployments from production. Arcanea's App Foundry and publishing should never conflate a draft with a public release.
7. **Typed relationships drawn from real records.** Campfire's relationship web links real character profiles with a legend; Memotron creates named relation tags. Arcanea's character graph should store relation types, not just lines.
8. **Feedback anchored to the thing being reviewed.** Lovable preview pins, Synthesia scene comments, Dropbox timestamped comments. Collaboration on pages, scenes and audio should attach comments to a location or a time.

## 6 patterns to avoid

1. **Wall-of-modules density on first use.** World Anvil and Campfire expose many modules at once (Campfire lists 18). Start Arcanea with a few entity types and reveal the rest.
2. **Infinite feeds as the main discovery surface.** Sora's vertical feed with remix is useful as one entry, but an endless feed rewards attention over reading depth. Pair any feed with charts, categories and a calm library.
3. **Engagement mechanics that pressure the user.** Duolingo-style streaks and mascots, celebration moments after publishing (The Leap) and aggressive upgrade comparisons do not fit a reading and creation platform.
4. **Opaque credits and auto-published AI output.** Lovable's credits, Fourthwall's AI descriptions and The Leap's generated products all need a human review step and prices stated in currency. Polar's flow, where AI generation fails and falls back to a manual editor (https://refero.design/flows/11386), shows the fallback must exist.
5. **Unlabelled AI characters and companionship defaults.** Character.AI's creator tools show what to build, but Arcanea needs AI disclosure, age gating and no romantic-companion defaults.
6. **Borrowing another product's look or IP.** Runway's cinematic chrome, Lovable's gradient, PlayStation's store and third-party character art (the PlayStation bio modal subject, the WEBTOON example series) are references for behaviour only. Arcanea visuals, type and art must be original and rights-cleared.
