export interface TechIntegrationRecipe {
  toolId: string;
  name: string;
  installCmd: string;
  snippet: string;
  guardrail: string;
}

export const TECH_INTEGRATION_RECIPES: readonly TechIntegrationRecipe[] = [
  {
    toolId: 'starlight-materials',
    name: '@starlight/materials GlassSurface',
    installCmd: 'npx shadcn@latest add @starlight/glass-surface',
    snippet: [
      "import { GlassSurface } from '@starlight/materials/glass';",
      '',
      '<GlassSurface',
      '  poster="/assets/web/optical-glass.webp"',
      '  posterAlt="Optical glass prism macro"',
      '  posterWidth={1152}',
      '  posterHeight={864}',
      '>',
      '  <h2>Governed optical layer</h2>',
      '</GlassSurface>',
    ].join('\n'),
    guardrail: 'Mounts Three.js refraction only on desktop >= 900px when the 12-frame probe stays under 8 ms.',
  },
  {
    toolId: 'gsap',
    name: 'GSAP + ScrollTrigger (React 19 safe cleanup)',
    installCmd: 'pnpm add gsap',
    snippet: [
      "import gsap from 'gsap';",
      "import { ScrollTrigger } from 'gsap/ScrollTrigger';",
      '',
      'gsap.registerPlugin(ScrollTrigger);',
      'const mm = gsap.matchMedia();',
      "mm.add('(prefers-reduced-motion: no-preference)', () => {",
      "  const ctx = gsap.context(() => {",
      "    gsap.from('.hero-copy', { y: 18, opacity: 0, duration: 0.65, ease: 'power3.out' });",
      '  });',
      '  return () => ctx.revert();',
      '});',
    ].join('\n'),
    guardrail: 'Animate transform and opacity only; always wrap inside matchMedia reduced-motion check.',
  },
  {
    toolId: 'r3f-drei',
    name: 'React Three Fiber behind useGlassPlan',
    installCmd: 'pnpm add three @types/three @react-three/fiber @react-three/drei',
    snippet: [
      "import dynamic from 'next/dynamic';",
      "import { useGlassPlan } from '@starlight/materials/gate';",
      '',
      "const Scene3D = dynamic(() => import('./OrbitalStage'), { ssr: false });",
      'const plan = useGlassPlan();',
      "return plan.mode === 'webgl' ? <Scene3D /> : <StaticPosterFallback />;",
    ].join('\n'),
    guardrail: 'Never import Three.js on the server or on phone viewports; always keep a complete static poster.',
  },
  {
    toolId: 'paper-shaders',
    name: 'Paper Shaders atmospheric backdrop',
    installCmd: 'pnpm add @paper-design/shaders-react',
    snippet: [
      "import { MeshGradient } from '@paper-design/shaders-react';",
      '',
      'export function AtmosphereLayer({ reduced }: { reduced: boolean }) {',
      '  if (reduced) return <div className="absolute inset-0 bg-primary" aria-hidden="true" />;',
      '  return <MeshGradient speed={0.25} className="pointer-events-none absolute inset-0 opacity-45" />;',
      '}',
    ].join('\n'),
    guardrail: 'Keep subtle atmospheric contrast; never co-mount alongside GlassSurface on the same route.',
  },
  {
    toolId: 'motion',
    name: 'Motion layout transitions',
    installCmd: 'pnpm add motion',
    snippet: [
      "import { MotionConfig, motion } from 'motion/react';",
      '',
      '<MotionConfig reducedMotion="user">',
      '  <motion.div layout transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}>',
      '    {children}',
      '  </motion.div>',
      '</MotionConfig>',
    ].join('\n'),
    guardrail: 'Prefer CSS transitions for simple button/card presses; reserve Motion for shared layout geometry.',
  },
  {
    toolId: 'starlight-dam',
    name: 'starlight-dam R2 verification & ingest',
    installCmd: 'node apps/material-atlas/scripts/dam-ingest.mjs --verify-only',
    snippet: [
      'STARLIGHT_DAM_TOKEN=... node apps/material-atlas/scripts/dam-ingest.mjs \\',
      '  --push --endpoint https://dam.starlight.local/ingest',
    ].join('\n'),
    guardrail: 'Verify SHA-256 checksums and <= 350 KB WebP derivatives locally before pushing to R2.',
  },
  {
    toolId: 'cloudflare-workers-static',
    name: 'Cloudflare Workers Static Assets (wrangler.jsonc)',
    installCmd: 'npx wrangler deploy --dry-run',
    snippet: [
      '{',
      '  "name": "starlight-material-atlas",',
      '  "compatibility_date": "2026-12-14",',
      '  "observability": { "enabled": true, "traces": { "enabled": true } },',
      '  "assets": { "directory": "./out", "html_handling": "auto-trailing-slash", "not_found_handling": "404-page" }',
      '}',
    ].join('\n'),
    guardrail: 'Use Workers + Static Assets for new sites; keep live wrangler deploy human-gated under Doctrine 0.',
  },
];
