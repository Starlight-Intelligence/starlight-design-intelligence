export interface DamAssetRef {
  id: string;
  universe: 'starlight' | 'arcanea' | 'gencreator' | 'agentic-income' | 'blue-life-commons';
  title: string;
  webUrl: string;
  maxKb: number;
  provenanceLabel: string;
}

const ATLAS_BASE = 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev';

export const STARTER_ASSETS: readonly DamAssetRef[] = [
  {
    id: 'optical-glass',
    universe: 'starlight',
    title: 'Optical Glass Specular Study',
    webUrl: `${ATLAS_BASE}/assets/web/optical-glass.webp`,
    maxKb: 42,
    provenanceLabel: 'Native Studio Render',
  },
  {
    id: 'dragonsteel',
    universe: 'arcanea',
    title: 'Dragonsteel Forged Steel',
    webUrl: `${ATLAS_BASE}/assets/web/dragonsteel.webp`,
    maxKb: 286,
    provenanceLabel: 'Native Studio Render',
  },
  {
    id: 'object-studio-monograph',
    universe: 'gencreator',
    title: 'Studio Monograph Object',
    webUrl: `${ATLAS_BASE}/assets/web/object-studio-monograph.webp`,
    maxKb: 56,
    provenanceLabel: 'Native Studio Render',
  },
  {
    id: 'hero-agentic-income',
    universe: 'agentic-income',
    title: 'Obsidian Ledger Hero',
    webUrl: `${ATLAS_BASE}/assets/web/hero-agentic-income.webp`,
    maxKb: 49,
    provenanceLabel: 'Native Studio Render',
  },
  {
    id: 'hero-bluelife-abyssal',
    universe: 'blue-life-commons',
    title: 'Abyssal Sanctuary Concept',
    webUrl: `${ATLAS_BASE}/assets/web/hero-bluelife-abyssal.webp`,
    maxKb: 56,
    provenanceLabel: 'Concept-only Studio Render',
  },
];
