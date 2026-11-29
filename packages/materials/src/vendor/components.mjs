// The vendorable set, in one place. The CLI, the CI check and the reference
// worker all read this list; adding a component here is the single edit that
// makes it vendorable everywhere.
export const COMPONENTS = {
  'orbital-dial': { files: ['glass/orbital-dial.ts', 'glass/OrbitalDial.tsx'] },
  'provenance-stamp': { files: ['provenance/age.ts', 'provenance/ProvenanceStamp.tsx'] },
  'evidence-ladder': { files: ['evidence/rank.ts', 'evidence/EvidenceLadder.tsx'] },
  'term-bar': { files: ['metrics/parse-rate.ts', 'metrics/TermBar.tsx'] },
  'material-budget': { files: ['budget/material-budget.ts', 'budget/MaterialBudget.tsx'] },
};

/** What each component is for, in the reference site's own voice. */
export const COMPONENT_DOCS = {
  'orbital-dial': 'N marks on one ring, one active. Use where a record already carries a count; a page with no such number has no dial.',
  'provenance-stamp': 'The as-of date and age of a baked value, frosted once it passes its window. A missing, unreadable or future date reads as stale.',
  'evidence-ladder': 'The declared evidence level on a scale. Only the declared rung fills; an unknown state draws nothing; a surface may pass its own scale.',
  'term-bar': 'One labelled track for a published term. A settled percentage fills; a range, tier, rate cap, seller-set or default rate draws the hollow rule.',
  'material-budget': 'Glass and metal counted against a ceiling, with named violations. Three glass surfaces and one metal accent is the default.',
};
