export type BoilerplatePlatformId = 'framer' | 'webflow' | 'v0' | 'nextjs' | 'vite-cloudflare';
export type BoilerplateBrandId =
  | 'starlight'
  | 'arcanea'
  | 'gencreator'
  | 'agentic-income'
  | 'blue-life-commons';

export interface PlatformBoilerplateSpec {
  id: BoilerplatePlatformId;
  name: string;
  tagline: string;
  channelEconomics: string;
  runtimeStack: string;
  entryCommand: string;
  starterFiles: readonly string[];
  deployTarget: string;
  sampleSnippet: string;
}

export interface BrandBoilerplateSpecimen {
  id: BoilerplateBrandId;
  label: string;
  assetPath: string;
  assetTitle: string;
  accentHex: string;
  canvasHex: string;
  displayFont: string;
  v0PromptSummary: string;
}

export const BOILERPLATE_BRANDS: readonly BrandBoilerplateSpecimen[] = [
  {
    id: 'starlight',
    label: 'Starlight Optical',
    assetPath: '/assets/web/optical-glass.webp',
    assetTitle: 'Optical Glass Specular Study (42 KB WebP)',
    accentHex: '#9dd4ff',
    canvasHex: '#080a0f',
    displayFont: 'Instrument Serif',
    v0PromptSummary: 'Optical Intelligence SaaS reveal paired with @starlight/cinematic-hero-stage and @starlight/glass-surface.',
  },
  {
    id: 'arcanea',
    label: 'Arcanea',
    assetPath: '/assets/web/dragonsteel.webp',
    assetTitle: 'Dragonsteel Forged Steel (286 KB WebP)',
    accentHex: '#d7b2ff',
    canvasHex: '#0b0914',
    displayFont: 'Cormorant Garamond',
    v0PromptSummary: 'Collector-grade mythic portal with @starlight/world-portal-header and @starlight/material-ornaments.',
  },
  {
    id: 'gencreator',
    label: 'GenCreator',
    assetPath: '/assets/web/object-studio-monograph.webp',
    assetTitle: 'Studio Monograph Composition (56 KB WebP)',
    accentHex: '#f2be79',
    canvasHex: '#0d0a08',
    displayFont: 'Instrument Serif',
    v0PromptSummary: 'Editorial studio monograph landing page using @starlight/living-demo-frame and tactile stone surfaces.',
  },
  {
    id: 'agentic-income',
    label: 'Agentic Income',
    assetPath: '/assets/web/hero-agentic-income.webp',
    assetTitle: 'Obsidian Ledger Hero (49 KB WebP)',
    accentHex: '#7ce6b3',
    canvasHex: '#080d0b',
    displayFont: 'Inter',
    v0PromptSummary: 'Verified agent commerce ledger using @starlight/provenance-ribbon and transparent checkout telemetry.',
  },
  {
    id: 'blue-life-commons',
    label: 'Blue Life Commons',
    assetPath: '/assets/web/hero-bluelife-abyssal.webp',
    assetTitle: 'Abyssal Sanctuary Concept (56 KB WebP, concept_only)',
    accentHex: '#7ae2e6',
    canvasHex: '#061014',
    displayFont: 'Instrument Serif',
    v0PromptSummary: 'Bioluminescent stewardship portal with strict Concept-only provenance badges and low-carbon caching.',
  },
];

export const PLATFORM_BOILERPLATES: readonly PlatformBoilerplateSpec[] = [
  {
    id: 'framer',
    name: 'Framer Marketplace Kit',
    tagline: 'Drop-in Code Components with addPropertyControls and 3-breakpoint specs',
    channelEconomics: '0% to 15% Framer Marketplace Partner split + direct Polar licensing',
    runtimeStack: 'Framer + React + addPropertyControls + Reduced-Motion Guard',
    entryCommand: 'Copy kits/platform-boilerplates/framer-kit/components/*.tsx into Framer Assets -> Code',
    starterFiles: [
      'framer-kit/components/StarlightOpticalHero.tsx',
      'framer-kit/components/LivingTextureFrame.tsx',
      'framer-kit/components/SourceTraceBar.tsx',
      'framer-kit/components/GlassTelemetryPill.tsx',
      'framer-kit/tokens/framer-styles.json',
      'framer-kit/MARKETPLACE-SPEC.md',
    ],
    deployTarget: 'Framer Marketplace + Custom Domain CDN',
    sampleSnippet: `import { addPropertyControls, ControlType } from 'framer';
import { StarlightOpticalHero } from './StarlightOpticalHero';

addPropertyControls(StarlightOpticalHero, {
  brand: {
    type: ControlType.Enum,
    options: ['starlight', 'arcanea', 'gencreator', 'agentic-income', 'blue-life-commons'],
    defaultValue: 'starlight',
  },
});`,
  },
  {
    id: 'webflow',
    name: 'Webflow Client-First v2',
    tagline: 'Conflict-free .sl_ Client-First classes, head tokens, and HTML ledger blocks',
    channelEconomics: '20% Webflow Marketplace commission after threshold + Polar bundle fallback',
    runtimeStack: 'Client-First v2 + Scoped CSS Variables + Vanilla Brand Switcher',
    entryCommand: 'Paste webflow-kit/embeds/starlight-head.css into Site Settings -> Head Code',
    starterFiles: [
      'webflow-kit/embeds/starlight-head.css',
      'webflow-kit/embeds/starlight-footer.js',
      'webflow-kit/blocks/hero-optical.html',
      'webflow-kit/blocks/ledger-pricing.html',
      'webflow-kit/CLIENT-FIRST-MAP.md',
    ],
    deployTarget: 'Webflow Hosting or Exported Static Bundle',
    sampleSnippet: `<section class="sl_section" data-sl-brand="starlight">
  <div class="sl_container-large sl_hero-grid">
    <h1>Engineered optics for Webflow Studios.</h1>
    <button class="sl_liquid-pill" data-sl-switch="arcanea">Arcanea</button>
  </div>
</section>`,
  },
  {
    id: 'v0',
    name: 'v0 Prompt & Manifest Kit',
    tagline: 'Art-directed brand manifests pinned directly to /r/*.json registry items',
    channelEconomics: 'Rapid v0 generation + instant React/Next.js export with zero generic slop',
    runtimeStack: 'v0 UI Generation + @starlight shadcn Registry + Verified WebP URLs',
    entryCommand: 'Load kits/platform-boilerplates/v0-studio-kit/v0-experience-manifests.json',
    starterFiles: [
      'v0-studio-kit/v0-experience-manifests.json',
      'v0-studio-kit/prompts/starlight-v0.md',
      'v0-studio-kit/prompts/arcanea-v0.md',
      'v0-studio-kit/prompts/gencreator-v0.md',
      'v0-studio-kit/prompts/agentic-income-v0.md',
      'v0-studio-kit/prompts/blue-life-v0.md',
    ],
    deployTarget: 'v0 Preview -> Vercel / Cloudflare Next.js',
    sampleSnippet: `{
  "registryComponents": [
    "https://starlight-dam-boilerplates-preview.frankxai.workers.dev/r/cinematic-hero-stage.json",
    "https://starlight-dam-boilerplates-preview.frankxai.workers.dev/r/glass-surface.json"
  ],
  "heroAssetUrl": "https://starlight-dam-boilerplates-preview.frankxai.workers.dev/assets/web/optical-glass.webp"
}`,
  },
  {
    id: 'nextjs',
    name: 'Next.js 16 App Router Edge',
    tagline: 'RSC + @starlight shadcn components.json + OpenNext Cloudflare Workers',
    channelEconomics: 'Direct digital commerce checkout via Polar + zero vendor lock-in',
    runtimeStack: 'Next.js ^16.5.1 + Tailwind v4 + OpenNext + shadcn Registry CLI',
    entryCommand: 'npx shadcn@latest add @starlight/cinematic-hero-stage @starlight/glass-surface',
    starterFiles: [
      'nextjs-edge/package.json',
      'nextjs-edge/components.json',
      'nextjs-edge/next.config.ts',
      'nextjs-edge/wrangler.jsonc',
      'nextjs-edge/app/page.tsx',
      'nextjs-edge/lib/dam.ts',
    ],
    deployTarget: 'Cloudflare Workers (OpenNext) or Vercel',
    sampleSnippet: `// components.json registry binding
{
  "registries": {
    "@starlight": "https://starlight-dam-boilerplates-preview.frankxai.workers.dev/r/{name}.json"
  }
}`,
  },
  {
    id: 'vite-cloudflare',
    name: 'Vite 6 + Cloudflare Workers & R2',
    tagline: 'Zero-egress static edge architecture with living grain and specular glass',
    channelEconomics: '$0.00/TB R2 egress fees + sub-2ms static asset cache hits globally',
    runtimeStack: 'Vite 6 + React 19 + TypeScript 5.7 + Wrangler Static Assets',
    entryCommand: 'cd kits/platform-boilerplates/vite-cloudflare && npm install && npm run build',
    starterFiles: [
      'vite-cloudflare/package.json',
      'vite-cloudflare/vite.config.ts',
      'vite-cloudflare/wrangler.jsonc',
      'vite-cloudflare/src/tokens.css',
      'vite-cloudflare/src/icons.tsx',
      'vite-cloudflare/src/App.tsx',
    ],
    deployTarget: 'Cloudflare Workers + R2 Zero-Egress CDN',
    sampleSnippet: `<div data-brand="starlight" className="living-grain">
  <span className="liquid-glass">STARLIGHT / VITE + CF</span>
</div>`,
  },
];
