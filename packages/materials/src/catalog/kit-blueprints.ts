import type { UniverseId } from './types.ts';

export interface KitBlueprint {
  kitId: string;
  name: string;
  universe: UniverseId;
  pricingStatus: 'free-open' | 'draft-proposed';
  paymentRail: 'open-apache-2.0' | 'polar-mor' | 'stripe-bv';
  priceLabel: string;
  targetRepoPattern: string;
  checkoutEnvVar: string | null;
  materialIds: readonly string[];
  packages: readonly string[];
  routeTree: readonly { route: string; role: string }[];
  installCommands: readonly string[];
  performanceGuarantees: readonly string[];
}

export const KIT_BLUEPRINTS: readonly KitBlueprint[] = [
  {
    kitId: 'open-cinematic-skills',
    name: 'Open cinematic web skills',
    universe: 'starlight',
    pricingStatus: 'free-open',
    paymentRail: 'open-apache-2.0',
    priceLabel: 'Free (Apache-2.0 / MIT)',
    targetRepoPattern: 'github.com/Starlight-Intelligence/starlight-design-intelligence + skills.sh',
    checkoutEnvVar: null,
    materialIds: ['optical-glass', 'obsidian', 'satin-titanium'],
    packages: ['@starlight/materials', 'lucide-react', 'tailwindcss@^4'],
    routeTree: [
      { route: 'skills/<name>/SKILL.md', role: '8 executable skills for Codex, Claude Code, and Antigravity' },
      { route: 'public/r/*.json', role: 'shadcn registry components including glass-surface and material-catalog' },
    ],
    installCommands: [
      'npx shadcn@latest add @starlight/glass-surface',
      'npx shadcn@latest add @starlight/material-catalog',
    ],
    performanceGuarantees: ['8 ms 12-frame GPU probe gate', 'Zero color literals in primitives', 'Full reduced-motion CSS tier'],
  },
  {
    kitId: 'cinematic-hero-pack',
    name: 'Cinematic Hero Asset Pack',
    universe: 'starlight',
    pricingStatus: 'draft-proposed',
    paymentRail: 'polar-mor',
    priceLabel: 'EUR 29 (draft proposed)',
    targetRepoPattern: 'v0-template-os + starlight-dam bundle',
    checkoutEnvVar: 'NEXT_PUBLIC_POLAR_CHECKOUT_HERO_PACK_URL',
    materialIds: ['optical-glass', 'obsidian', 'dragonsteel'],
    packages: ['next@^16', '@starlight/materials', 'motion'],
    routeTree: [
      { route: 'public/assets/web/*.webp', role: '12 optimized 16:9 hero stills (all <= 350 KB)' },
      { route: 'public/assets/provenance/*.json', role: 'VIS SHA-256 provenance and cleared commercial rights' },
    ],
    installCommands: [
      'npx shadcn@latest add @starlight/glass-surface',
      'node scripts/dam-ingest.mjs --verify-only',
    ],
    performanceGuarantees: ['Every hero WebP <= 350 KB', 'LCP <= 2500 ms at p75', 'Instant static fallback with zero layout shift'],
  },
  {
    kitId: 'optical-material-collection',
    name: 'Optical Material Collection',
    universe: 'starlight',
    pricingStatus: 'draft-proposed',
    paymentRail: 'polar-mor',
    priceLabel: 'EUR 49 (draft proposed)',
    targetRepoPattern: 'packages/materials + R3F optical shader presets',
    checkoutEnvVar: 'NEXT_PUBLIC_POLAR_CHECKOUT_OPTICAL_COLLECTION_URL',
    materialIds: ['optical-glass', 'obsidian', 'satin-titanium', 'spectral-glass', 'ivory-ceramic', 'champagne-alloy'],
    packages: ['three@^0.186', '@react-three/fiber', '@react-three/drei', '@starlight/materials'],
    routeTree: [
      { route: 'materials/optical/*.webp', role: '6 macro optical and architectural metal textures' },
      { route: 'shaders/optical-physical.ts', role: 'Calibrated R3F MeshPhysicalMaterial presets + EXR rig notes' },
    ],
    installCommands: [
      'npx shadcn@latest add @starlight/glass-surface @starlight/material-card',
      'pnpm add three @types/three',
    ],
    performanceGuarantees: ['One GPU canvas per route', '900px desktop refraction threshold', 'Automatic teardown on resize or lost context'],
  },
  {
    kitId: 'fantasy-material-collection',
    name: 'Fantasy Material Collection',
    universe: 'arcanea',
    pricingStatus: 'draft-proposed',
    paymentRail: 'polar-mor',
    priceLabel: 'EUR 79 (draft proposed)',
    targetRepoPattern: 'arcanea-ai-app + publishing-house + game portals',
    checkoutEnvVar: 'NEXT_PUBLIC_POLAR_CHECKOUT_FANTASY_COLLECTION_URL',
    materialIds: ['dragonsteel', 'mana-crystal', 'runic-gold', 'dragonscale', 'celestial-stone', 'dragonheart'],
    packages: ['three@^0.186', '@react-three/fiber', 'gsap', '@starlight/materials'],
    routeTree: [
      { route: 'materials/fantasy/*.webp', role: '6 mythic realism PBR macro masters + WebP derivatives' },
      { route: 'ornaments/*.svg', role: 'Monochrome and gilded Damascus, lattice, and portal vector ornaments' },
    ],
    installCommands: [
      'npx shadcn@latest add @starlight/material-ornaments @starlight/material-card',
    ],
    performanceGuarantees: ['Draco + KTX2 GLB cap <= 1.5 MB', 'Static citadel poster before WebGL loads', 'Zero particle clutter'],
  },
  {
    kitId: 'author-worldbuilder-kit',
    name: 'Author & Worldbuilder Website Kit',
    universe: 'dragonhearts',
    pricingStatus: 'draft-proposed',
    paymentRail: 'polar-mor',
    priceLabel: 'EUR 149 (draft proposed)',
    targetRepoPattern: 'frankxai/publishing-house + v0-template-os',
    checkoutEnvVar: 'NEXT_PUBLIC_POLAR_CHECKOUT_AUTHOR_KIT_URL',
    materialIds: ['embossed-leather', 'gilded-paper', 'archival-parchment'],
    packages: ['next@^16', 'react@^19', 'gsap', '@starlight/materials', 'lucide-react'],
    routeTree: [
      { route: '/', role: 'Tactile Dragonsteel-grade edition still life hero + collector overview' },
      { route: '/editions/[slug]', role: 'Macro binding inspection, paper GSM specs, and edition selector' },
      { route: '/world', role: 'Archival manuscript lore threshold with SVG filigree dividers' },
      { route: '/checkout/[slug]', role: 'Safe demo fallback when NEXT_PUBLIC_CHECKOUT_*_URL is unset' },
    ],
    installCommands: [
      'npx shadcn@latest add @starlight/material-card @starlight/material-sheet @starlight/material-ornaments',
    ],
    performanceGuarantees: ['LCP <= 2.2s on book edition pages', 'Zero fabricated countdown timers', 'Full keyboard + 200% zoom accessibility'],
  },
  {
    kitId: 'cinematic-ai-launch-kit',
    name: 'Cinematic AI Product Launch Kit',
    universe: 'starlight',
    pricingStatus: 'draft-proposed',
    paymentRail: 'polar-mor',
    priceLabel: 'EUR 197 (draft proposed)',
    targetRepoPattern: 'starlight-intelligence-web + v0-template-os',
    checkoutEnvVar: 'NEXT_PUBLIC_POLAR_CHECKOUT_AI_LAUNCH_KIT_URL',
    materialIds: ['optical-glass', 'obsidian', 'satin-titanium'],
    packages: ['next@^16', 'three@^0.186', 'gsap', '@starlight/materials', '@paper-design/shaders-react'],
    routeTree: [
      { route: '/', role: 'Pattern 01 sculptural optical reveal with static poster + gated glass' },
      { route: '/demo', role: 'Pattern 02 interactive live product artifact runner (zero form-wall slop)' },
      { route: '/pricing', role: 'Transparent entitlement breakdown + safe checkout handoff' },
      { route: '/api/health', role: 'Deployment verification endpoint' },
    ],
    installCommands: [
      'npx shadcn@latest add @starlight/glass-surface @starlight/material-button @starlight/material-catalog',
    ],
    performanceGuarantees: ['1 GPU surface maximum', 'Passes verify_anti_slop.py with 0 blocks', 'Cloudflare Workers Static Assets ready'],
  },
  {
    kitId: 'experience-studio-membership',
    name: 'Complete Experience Studio Membership',
    universe: 'gencreator',
    pricingStatus: 'draft-proposed',
    paymentRail: 'polar-mor',
    priceLabel: 'EUR 49 / month (draft proposed)',
    targetRepoPattern: 'All studio kits + monthly R2 material drops',
    checkoutEnvVar: 'NEXT_PUBLIC_POLAR_CHECKOUT_STUDIO_MEMBERSHIP_URL',
    materialIds: ['optical-glass', 'dragonsteel', 'embossed-leather'],
    packages: ['next@^16', '@starlight/materials', 'gsap', 'motion', '@react-three/fiber'],
    routeTree: [
      { route: '/atlas', role: 'Full 15-material catalog + monthly master texture releases' },
      { route: '/briefs', role: 'v0 / Codex / Claude brief presets + DAM ingest templates' },
    ],
    installCommands: [
      'npx shadcn@latest add @starlight/material-catalog @starlight/glass-surface @starlight/material-ornaments',
    ],
    performanceGuarantees: ['SHA-256 verified monthly R2 drops', 'Includes all Optical, Fantasy, and Author kits'],
  },
  {
    kitId: 'bespoke-cinematic-sprint',
    name: 'Bespoke Cinematic Website Sprint',
    universe: 'frankx',
    pricingStatus: 'draft-proposed',
    paymentRail: 'stripe-bv',
    priceLabel: 'EUR 2,500 to 10,000 (draft proposed)',
    targetRepoPattern: 'Dedicated repository + Figma master + Cloudflare deployment',
    checkoutEnvVar: null,
    materialIds: ['obsidian', 'champagne-alloy', 'optical-glass'],
    packages: ['next@^16', 'three@^0.186', 'gsap', 'rive-react', '@starlight/materials'],
    routeTree: [
      { route: '/ (custom)', role: 'Art-directed flagship experience with bespoke 4K stills and 3D assets' },
      { route: '/portal', role: 'Client design handover, Figma master tokens, and Lighthouse receipts' },
    ],
    installCommands: [
      'npx wrangler deploy',
    ],
    performanceGuarantees: ['<= 2.5s LCP verified in production', 'Full desktop + mobile visual QA proof', 'Human contract gate before kickoff'],
  },
];
