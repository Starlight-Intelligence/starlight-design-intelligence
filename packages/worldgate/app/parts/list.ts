import type { SigilName } from '@/kit/brand/sigil'

export type Part = { id: string; name: string; sigil: SigilName; does: string; use: string; agent?: string }

export const PARTS: Part[] = [
  { id: 'progress', name: 'Spoiler gate', sigil: 'eye', does: 'Asks how far a reader has got and keeps the rest on your server.', agent: 'An assistant can set the reader’s progress.', use: `<ProgressProvider steps={['New here', 'Book one', 'Book two']}>\n  <ProgressControl />\n  <WorldSource first={sliceWorld(world, 0)} endpoint="/api/world">\n    <SourcedCodex />\n  </WorldSource>\n</ProgressProvider>` },
  { id: 'map', name: 'World map', sigil: 'compass', does: 'Draws islands from numbers, with places that unlock.', agent: 'An assistant can open any place the reader may see.', use: `<WorldMap title="Hallow" places={places} routes={routes} />` },
  { id: 'codex', name: 'Codex', sigil: 'book', does: 'An encyclopedia whose entries grow with the reader.', use: `<Codex entries={entries} />` },
  { id: 'lineage', name: 'Family tree', sigil: 'tree', does: 'Keeps a secret parent secret until the right book.', use: `<Lineage title="The Orrin line" people={people} />` },
  { id: 'ask', name: 'Ask the world', sigil: 'moon', does: 'Answers questions from your codex and stops at the reader’s page.', use: `<AskTheWorld endpoint="/api/ask" suggestions={['What is the Stair?']} />` },
  { id: 'order', name: 'Reading order', sigil: 'gate', does: 'More than one right way into a series.', use: `<ReadingOrder books={books} paths={paths} />` },
  { id: 'sampler', name: 'First pages', sigil: 'lamp', does: 'A reader with type size and a night page.', use: `<Sampler title={book.title} chapter="Chapter one" paragraphs={paragraphs} />` },
  { id: 'editions', name: 'Editions', sigil: 'crown', does: 'Hardback, special and patron, side by side.', use: `<EditionTable caption="Three editions" editions={editions} rows={rows} />` },
  { id: 'drafts', name: 'Draft progress', sigil: 'glass', does: 'True counts, with the day they last changed.', use: `<DraftProgress drafts={drafts} />` },
  { id: 'phase', name: 'Launch phase', sigil: 'key', does: 'One setting changes the buttons, the road and the sign-up.', agent: 'An assistant can read which phase the game is in.', use: `<LaunchProvider phases={phases} current="demo">\n  <LaunchActions />\n</LaunchProvider>` },
  { id: 'quiz', name: 'Sorting quiz', sigil: 'shield', does: 'Four questions, one faction, a result worth sharing.', use: `<FactionQuiz title="Which lantern are you?" questions={questions} factions={factions} />` },
  { id: 'specs', name: 'System requirements', sigil: 'lamp', does: 'Readable on a phone, which is where people check.', use: `<SystemRequirements specs={specs} targets={targets} />` },
  { id: 'run', name: 'Run log', sigil: 'wave', does: 'What an agent did, step by step, with evidence.', use: `<RunLog title="Tuesday night" summary="Seven steps" steps={steps} />` },
  { id: 'mandate', name: 'Mandate', sigil: 'shield', does: 'The buyer decides what an agent may do alone.', agent: 'An assistant can prepare a mandate for its owner to read.', use: `<Mandate agent="Wardline" duties={duties} />` },
  { id: 'pricing', name: 'Pricing with a sum', sigil: 'key', does: 'A total for the visitor’s own size.', use: `<Pricing unit="services" plans={plans} />` },
]
