export type BrandIconUniverse =
  | 'starlight'
  | 'arcanea'
  | 'gencreator'
  | 'agentic-income'
  | 'blue-life-commons';

export interface BrandIconSpec {
  id: string;
  name: string;
  universe: BrandIconUniverse;
  universeLabel: string;
  meaning: string;
  paths: readonly string[];
  circles?: readonly { cx: number; cy: number; r: number }[];
}

export const BRAND_ICON_UNIVERSE_META: Record<
  BrandIconUniverse,
  { label: string; accentClass: string; badgeText: string }
> = {
  starlight: { label: 'Starlight Optical', accentClass: 'text-signal', badgeText: 'Optical Systems' },
  arcanea: { label: 'Arcanea Worlds', accentClass: 'text-accent-bright', badgeText: 'Mythic Forge' },
  gencreator: { label: 'GenCreator Press', accentClass: 'text-rose-400', badgeText: 'Editorial OS' },
  'agentic-income': { label: 'Agentic Income', accentClass: 'text-emerald-400', badgeText: 'Economics' },
  'blue-life-commons': { label: 'Blue Life Commons', accentClass: 'text-cyan-300', badgeText: 'Marine Science' },
};

export const BRAND_ICONS_30: readonly BrandIconSpec[] = [
  // 1-6: Starlight Optical Intelligence
  {
    id: 'sl-prism-refract',
    name: 'Optical Prism',
    universe: 'starlight',
    universeLabel: 'Starlight Optical',
    meaning: 'Single-pass light refraction and spectral routing',
    paths: ['M12 3L21 19H3L12 3Z', 'M12 9L16 19', 'M2 14H8'],
  },
  {
    id: 'sl-orbital-aperture',
    name: 'Orbital Aperture',
    universe: 'starlight',
    universeLabel: 'Starlight Optical',
    meaning: 'Multi-axis gimbal instrumentation and lens gate',
    paths: ['M3 12C6 7 18 7 21 12', 'M3 12C6 17 18 17 21 12', 'M12 3V6', 'M12 18V21'],
    circles: [{ cx: 12, cy: 12, r: 2.5 }],
  },
  {
    id: 'sl-signal-graph',
    name: 'Constellation Mesh',
    universe: 'starlight',
    universeLabel: 'Starlight Optical',
    meaning: 'Connected knowledgebase topology over 72 nodes',
    paths: ['M7 7L12 12L18 6', 'M7 17L12 12L17 17', 'M7 7V17'],
    circles: [
      { cx: 12, cy: 12, r: 2 },
      { cx: 7, cy: 7, r: 1.5 },
      { cx: 18, cy: 6, r: 1.5 },
      { cx: 7, cy: 17, r: 1.5 },
      { cx: 17, cy: 17, r: 1.5 },
    ],
  },
  {
    id: 'sl-gpu-gate',
    name: 'Hardware Frame Gate',
    universe: 'starlight',
    universeLabel: 'Starlight Optical',
    meaning: '8 ms WebGL probe downgrading weak GPUs cleanly',
    paths: ['M4 8V5H8', 'M20 8V5H16', 'M4 16V19H8', 'M20 16V19H16', 'M8 12H11L12.5 9L14 15L15.5 12H16.5'],
  },
  {
    id: 'sl-vault-hex',
    name: 'Memory Crystal Vault',
    universe: 'starlight',
    universeLabel: 'Starlight Optical',
    meaning: 'Event-sourced hybrid memory container',
    paths: ['M12 2.5L20 7V17L12 21.5L4 17V7L12 2.5Z', 'M12 2.5V21.5', 'M4 7L12 12L20 7'],
  },
  {
    id: 'sl-edge-deploy',
    name: 'Edge Bundle Pulse',
    universe: 'starlight',
    universeLabel: 'Starlight Optical',
    meaning: 'Zero-egress R2 derivative and Worker delivery',
    paths: ['M4 17L10 11L14 15L20 7', 'M15 7H20V12', 'M4 20H20'],
  },

  // 7-12: Arcanea Worldbuilding OS
  {
    id: 'arc-gate-arch',
    name: 'Ten-Gate Arch',
    universe: 'arcanea',
    universeLabel: 'Arcanea Worlds',
    meaning: 'Sanctuary threshold linking Guardian realms',
    paths: ['M5 21V11C5 6.8 8.1 3.5 12 3.5C15.9 3.5 19 6.8 19 11V21', 'M3 21H21', 'M9 21V13C9 11.3 10.3 10 12 10C13.7 10 15 11.3 15 13V21'],
  },
  {
    id: 'arc-dragonsteel-blade',
    name: 'Dragonsteel Forge',
    universe: 'arcanea',
    universeLabel: 'Arcanea Worlds',
    meaning: 'Damascus ripple steel crafted for collector portals',
    paths: ['M12 2L14.5 9L12 19L9.5 9L12 2Z', 'M7 15H17', 'M12 19V22'],
  },
  {
    id: 'arc-mana-shard',
    name: 'Mana Facet Shard',
    universe: 'arcanea',
    universeLabel: 'Arcanea Worlds',
    meaning: 'Refractive arcane crystal luminance source',
    paths: ['M12 2L18 9L12 22L6 9L12 2Z', 'M6 9H18', 'M12 2V22'],
  },
  {
    id: 'arc-codex-seal',
    name: 'Locked Canon Seal',
    universe: 'arcanea',
    universeLabel: 'Arcanea Worlds',
    meaning: 'Immutable lore lock across characters and houses',
    paths: ['M5 4H19V18L12 21L5 18V4Z', 'M9 9H15', 'M9 13H13'],
  },
  {
    id: 'arc-astrolabe-ring',
    name: 'Astral Compass',
    universe: 'arcanea',
    universeLabel: 'Arcanea Worlds',
    meaning: 'Celestial world alignment and temporal ring',
    paths: ['M12 2V5', 'M12 19V22', 'M2 12H5', 'M19 12H22', 'M9 9L15 15', 'M15 9L9 15'],
    circles: [{ cx: 12, cy: 12, r: 7 }],
  },
  {
    id: 'arc-runic-flame',
    name: 'Luminor Torch',
    universe: 'arcanea',
    universeLabel: 'Arcanea Worlds',
    meaning: 'Initiation spark across Apprentice to Luminor ranks',
    paths: ['M12 3C14 6 16 8.5 16 11.5C16 13.7 14.2 15.5 12 15.5C9.8 15.5 8 13.7 8 11.5C8 9.2 9.5 7.5 11 6C11 7.8 12.2 8.5 13 8.5', 'M9 18H15', 'M10 21H14'],
  },

  // 13-18: GenCreator Territory B
  {
    id: 'gc-folio-spread',
    name: 'Editorial Folio',
    universe: 'gencreator',
    universeLabel: 'GenCreator Press',
    meaning: 'Warm-paper archival book & issue binding layout',
    paths: ['M3 5.5C3 4.7 3.7 4 4.5 4H11C11.6 4 12 4.4 12 5V19.5C12 19 11.2 18.5 10.5 18.5H4.5C3.7 18.5 3 17.8 3 17V5.5Z', 'M21 5.5C21 4.7 20.3 4 19.5 4H13C12.4 4 12 4.4 12 5V19.5C12 19 12.8 18.5 13.5 18.5H19.5C20.3 18.5 21 17.8 21 17V5.5Z'],
  },
  {
    id: 'gc-press-stamp',
    name: 'Vermilion Edition Stamp',
    universe: 'gencreator',
    universeLabel: 'GenCreator Press',
    meaning: 'Signed Territory B publication mark',
    paths: ['M12 4V7', 'M12 17V20', 'M4 12H7', 'M17 12H20', 'M6.3 6.3L8.5 8.5', 'M15.5 15.5L17.7 17.7', 'M17.7 6.3L15.5 8.5', 'M8.5 15.5L6.3 17.7'],
    circles: [{ cx: 12, cy: 12, r: 3 }],
  },
  {
    id: 'gc-nib-draft',
    name: 'Studio Nib',
    universe: 'gencreator',
    universeLabel: 'GenCreator Press',
    meaning: 'Authored prose without synthetic AI sludge',
    paths: ['M12 3L17 10L14 17H10L7 10L12 3Z', 'M12 3V11', 'M8 21H16'],
    circles: [{ cx: 12, cy: 12, r: 1 }],
  },
  {
    id: 'gc-crop-frame',
    name: 'Print Registration Frame',
    universe: 'gencreator',
    universeLabel: 'GenCreator Press',
    meaning: 'Grid discipline and archival margin lock',
    paths: ['M7 3V21', 'M17 3V21', 'M3 7H21', 'M3 17H21'],
  },
  {
    id: 'gc-kit-layers',
    name: 'Stacked Plate Kit',
    universe: 'gencreator',
    universeLabel: 'GenCreator Press',
    meaning: 'Books, reusable components, and agent schemas layered together',
    paths: ['M12 3L20 7.5L12 12L4 7.5L12 3Z', 'M4 12L12 16.5L20 12', 'M4 16.5L12 21L20 16.5'],
  },
  {
    id: 'gc-prompt-token',
    name: 'Structured Brief Token',
    universe: 'gencreator',
    universeLabel: 'GenCreator Press',
    meaning: 'Deterministic prompt-to-product JSON manifest',
    paths: ['M8 5H5V19H8', 'M16 5H19V19H16', 'M9 12H15', 'M12 9V15'],
  },

  // 19-24: Agentic Income Economics
  {
    id: 'ai-ledger-grid',
    name: 'Transparent Ledger',
    universe: 'agentic-income',
    universeLabel: 'Agentic Income',
    meaning: 'Tabular unit-economics and verified fee arithmetic',
    paths: ['M4 4H20V20H4V4Z', 'M4 10H20', 'M12 4V20', 'M7 15H9', 'M15 15H17'],
  },
  {
    id: 'ai-commission-split',
    name: 'Zero-Fee vs Cut Split',
    universe: 'agentic-income',
    universeLabel: 'Agentic Income',
    meaning: 'Direct 0% platform split vs legacy SaaS middleware commission',
    paths: ['M12 4V20', 'M4 16H10V8H4V16Z', 'M14 16H20V11H14V16Z'],
  },
  {
    id: 'ai-checkout-seal',
    name: 'Human-Gated Checkout',
    universe: 'agentic-income',
    universeLabel: 'Agentic Income',
    meaning: 'Fail-closed Polar/Stripe payment boundary awaiting founder review',
    paths: ['M12 3L19 6V12C19 16.4 16 20 12 21.5C8 20 5 16.4 5 12V6L12 3Z', 'M9 12.2L11 14.2L15.5 9.8'],
  },
  {
    id: 'ai-attribution-branch',
    name: 'Partner Attribution Tree',
    universe: 'agentic-income',
    universeLabel: 'Agentic Income',
    meaning: 'Clean affiliate referral tracing and verified conversion audit',
    paths: ['M5 12H11L16 7H20', 'M11 12L16 17H20', 'M18 5L20 7L18 9', 'M18 15L20 17L18 19'],
    circles: [{ cx: 5, cy: 12, r: 1.5 }],
  },
  {
    id: 'ai-margin-gauge',
    name: 'Break-Even Gauge',
    universe: 'agentic-income',
    universeLabel: 'Agentic Income',
    meaning: 'Customer acquisition vs edge hosting overhead threshold',
    paths: ['M4.5 16.5C6.2 12 9 9.5 12 9.5C15 9.5 17.8 12 19.5 16.5', 'M12 16L16 10.5', 'M4 19H20'],
    circles: [{ cx: 12, cy: 16, r: 1.5 }],
  },
  {
    id: 'ai-receipt-sha',
    name: 'Signed Receipt Proof',
    universe: 'agentic-income',
    universeLabel: 'Agentic Income',
    meaning: 'Standard Webhooks HMAC + dated provenance receipt',
    paths: ['M6 3H18V21L15 19.2L12 21L9 19.2L6 21V3Z', 'M9 8H15', 'M9 12H15', 'M9 16H12'],
  },

  // 25-30: Blue Life Commons Ocean Intelligence
  {
    id: 'blc-sonar-wave',
    name: 'Hydrophone Acoustic Wave',
    universe: 'blue-life-commons',
    universeLabel: 'Blue Life Commons',
    meaning: 'Passive marine acoustic telemetry without intrusive disruption',
    paths: ['M3 12H6L8 7L11 17L14 5L16.5 15L18.5 12H21', 'M4 19H20'],
  },
  {
    id: 'blc-source-trace',
    name: 'Four-Step Source Trace',
    universe: 'blue-life-commons',
    universeLabel: 'Blue Life Commons',
    meaning: 'Record -> Evidence DOI -> CC-BY 4.0 Rights -> Reusable Schema',
    paths: ['M4 12H20', 'M7 8V16', 'M12 8V16', 'M17 8V16'],
    circles: [
      { cx: 7, cy: 12, r: 2 },
      { cx: 12, cy: 12, r: 2 },
      { cx: 17, cy: 12, r: 2 },
    ],
  },
  {
    id: 'blc-species-record',
    name: 'Species Field Card',
    universe: 'blue-life-commons',
    universeLabel: 'Blue Life Commons',
    meaning: 'Sourced taxonomic entry citing scientific authority',
    paths: ['M5 4H16L19 7V20H5V4Z', 'M15.5 4V7.5H19', 'M8.5 11.5H15.5', 'M8.5 15H13.5'],
  },
  {
    id: 'blc-bathymetry',
    name: 'Bathymetric Contour',
    universe: 'blue-life-commons',
    universeLabel: 'Blue Life Commons',
    meaning: 'Depth-calibrated ocean trench and corridor topology',
    paths: ['M3 8C6 6 9 10 12 8C15 6 18 10 21 8', 'M3 13C6 11 9 15 12 13C15 11 18 15 21 13', 'M3 18C6 16 9 20 12 18C15 16 18 20 21 18'],
  },
  {
    id: 'blc-rights-cc',
    name: 'CC-BY Provenance Ring',
    universe: 'blue-life-commons',
    universeLabel: 'Blue Life Commons',
    meaning: 'Open attribution and ethics review clearance seal',
    paths: ['M11 9.5C9.5 9.5 8.5 10.6 8.5 12C8.5 13.4 9.5 14.5 11 14.5', 'M15.5 9.5C14 9.5 13 10.6 13 12C13 13.4 14 14.5 15.5 14.5'],
    circles: [{ cx: 12, cy: 12, r: 8.5 }],
  },
  {
    id: 'blc-field-buoy',
    name: 'Corridor Sensor Buoy',
    universe: 'blue-life-commons',
    universeLabel: 'Blue Life Commons',
    meaning: 'Citizen-science and conservation field station beacon',
    paths: ['M12 4V17', 'M8 10L12 4L16 10', 'M4 17C6.5 15.5 9.5 18.5 12 17C14.5 15.5 17.5 18.5 20 17'],
    circles: [{ cx: 12, cy: 4, r: 1.5 }],
  },
];

export function renderBrandIconSvg(icon: BrandIconSpec, size = 24): string {
  const circles = (icon.circles ?? [])
    .map((c) => `  <circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" />`)
    .join('\n');
  const paths = icon.paths.map((d) => `  <path d="${d}" />`).join('\n');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-label="${icon.name}">`,
    paths,
    circles,
    `</svg>`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function renderBrandIconTsx(icon: BrandIconSpec): string {
  const componentName = icon.name.replace(/[^a-zA-Z0-9]+/g, '') + 'Icon';
  return `export function ${componentName}({ className = "size-6" }: { className?: string }) {\n  return (\n    ${renderBrandIconSvg(icon, 24).replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" className={className}').replace(/\n/g, '\n    ')}\n  );\n}`;
}
