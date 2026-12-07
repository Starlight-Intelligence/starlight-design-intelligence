// The vendorable set, in one place. The CLI, the CI check and the reference
// worker all read this list; adding a component here is the single edit that
// makes it vendorable everywhere.
export const COMPONENTS = {
  'orbital-dial': { files: ['glass/orbital-dial.ts', 'glass/OrbitalDial.tsx'] },
  'provenance-stamp': { files: ['provenance/age.ts', 'provenance/ProvenanceStamp.tsx'] },
  'evidence-ladder': { files: ['evidence/rank.ts', 'evidence/EvidenceLadder.tsx'] },
  'term-bar': { files: ['metrics/parse-rate.ts', 'metrics/TermBar.tsx'] },
  'material-budget': { files: ['budget/material-budget.ts', 'budget/MaterialBudget.tsx'] },
  'liquid-glass-stack': { files: ['glass/liquid-glass-stack.ts', 'glass/LiquidGlassStack.tsx'] },
};

/** What each component is for, in the reference site's own voice. */
export const COMPONENT_DOCS = {
  'orbital-dial': 'N marks on one ring, one active. Use where a record already carries a count; a page with no such number has no dial.',
  'provenance-stamp': 'The as-of date and age of a baked value, frosted once it passes its window. A missing, unreadable or future date reads as stale.',
  'evidence-ladder': 'The declared evidence level on a scale. Only the declared rung fills; an unknown state draws nothing; a surface may pass its own scale.',
  'term-bar': 'One labelled track for a published term. A settled percentage fills; a range, tier, rate cap, seller-set or default rate draws the hollow rule.',
  'material-budget': 'Glass and metal counted against a ceiling, with named violations. Three glass surfaces and one metal accent is the default.',
  'liquid-glass-stack':
    'Real sections stacked as glass layers, front crispest, depth frosted; at most four leaves draw and the rest are stated in words, never invented.',
};

/**
 * Rendered demos for the reference site. Each entry is one honest state of the
 * component, server-rendered at generation time from the same source the
 * manifest lists — the page cannot show a demo the code does not produce.
 *
 * Props are passed to the component verbatim, except `material-budget`, whose
 * entries carry `usage` and the renderer builds `result` with materialBudget()
 * so the page never hand-types a number the function computes.
 *
 * `provenance-stamp` demos pin `now` so the rendered states stay fresh/stale
 * deterministically instead of drifting as the page ages.
 */
export const DEMOS = {
  'orbital-dial': [
    {
      name: 'twelve marks, the fourth is the one that matters',
      props: { marks: 12, active: 3, label: 'Twelve submitted missions; the fourth is in review', caption: '4 / 12' },
    },
    {
      name: 'seven marks, none active',
      props: { marks: 7, label: 'Seven faculty lenses, none selected' },
    },
  ],
  'provenance-stamp': [
    {
      name: 'verified 28 days ago, inside its 90-day window',
      props: { asOf: '2026-11-01', now: new Date('2026-11-29T00:00:00Z'), subject: 'Curriculum registry' },
    },
    {
      name: 'verified 212 days ago, frosted past its window',
      props: { asOf: '2026-05-01', now: new Date('2026-11-29T00:00:00Z'), subject: 'Curriculum registry' },
    },
    {
      name: 'an unreadable date is stale, never fresh',
      props: { asOf: 'last quarter', now: new Date('2026-11-29T00:00:00Z'), subject: 'Curriculum registry' },
    },
  ],
  'evidence-ladder': [
    {
      name: 'the declared rung on the estate scale, hands-on',
      props: { state: 'hands-on' },
    },
    {
      name: 'a surface with its own scale: source, draft, measured, signal',
      props: { state: 'measured', states: ['source', 'draft', 'measured', 'signal'] },
    },
    {
      name: 'an undeclared state draws nothing',
      props: { state: 'rumored' },
    },
  ],
  'term-bar': [
    {
      name: 'a settled 30% lifetime share fills its track',
      props: { label: 'Partner terms', reading: { kind: 'percent', value: 30 } },
    },
    {
      name: '"up to 12%" is a rate cap, drawn hollow',
      props: { label: 'Partner terms', reading: { kind: 'unsettled', reason: 'rate cap' } },
    },
  ],
  'material-budget': [
    {
      name: 'two glass surfaces and one metal accent, inside the ceiling',
      usage: { glass: 2, metal: 1 },
    },
    {
      name: 'five glass and two metal: over budget, violations named',
      usage: { glass: 5, metal: 2 },
    },
  ],
  'liquid-glass-stack': [
    {
      name: 'three honest layers over a scene, orbital marker on',
      props: {
        layers: [
          { title: 'Governance tier', body: 'Foundation rules, open contributions, contributor privileges.' },
          { title: 'Blueprint tier', body: 'Design contracts, component schemas, computation contracts.' },
          { title: 'Live tier', body: 'Operational dashboards, fleet tracking, runtime telemetry.' },
        ],
        orbit: true,
        label: 'Three production tiers',
      },
    },
    {
      name: 'six layers: four drawn, two stated in words',
      props: {
        layers: [
          { title: 'Tier one', body: 'First real section.' },
          { title: 'Tier two', body: 'Second real section.' },
          { title: 'Tier three', body: 'Third real section.' },
          { title: 'Tier four', body: 'Fourth real section.' },
          { title: 'Tier five', body: 'Fifth real section.' },
          { title: 'Tier six', body: 'Sixth real section.' },
        ],
        label: 'Six declared sections',
      },
    },
  ],
};
