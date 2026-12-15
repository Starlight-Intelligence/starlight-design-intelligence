/**
 * Starlight Atelier Design Intelligence Catalog.
 * Evolves commercial design intelligence beyond "Glass Core" into a multi-material,
 * agent-interface (AG-UI), Refero-grounded ecosystem served over MCP 2026-07-28.
 */

export const ATELIER_ECOSYSTEM = Object.freeze({
  brand: {
    name: 'Starlight Atelier',
    previousKitName: 'Glass Core (retained as optical material family)',
    tagline: 'Living textures, optical liquid glass, and agent-native interfaces grounded in craft.',
    entity: 'Starlight Intelligence (Dutch Eenmanszaak)',
    protocolVersion: '2026-07-28',
    catalogVersion: '2026.12.15'
  },

  materialSystems: [
    {
      id: 'orbital-glass',
      name: 'Orbital Glass',
      family: 'Optical Liquid Glass',
      summary:
        'Meniscus optical refraction with a 1px mask-composite specular rim, 20px backdrop saturation, and fail-safe opaque CSS fallback.',
      masterAsset: '/assets/masters/optical-glass.jpg',
      heroAsset: '/assets/masters/hero-starlight-orbital.jpg',
      tokens: {
        canvas: '#05070B',
        surface: 'rgba(13, 18, 28, 0.62)',
        ink: '#F4F5F7',
        accent: '#509DFC',
        rimTint: '#D6B884',
        blur: '20px',
        saturate: '140%',
        radius: '18px'
      },
      reducedMotionFallback: 'Promotes surface to solid #0D121C with 1px 14% hairline and static transform.',
      bestFor: ['starlightintelligence.ai Studio', 'AG-UI Floating Inspectors', 'Command Overlays']
    },
    {
      id: 'botanical-glasshouse',
      name: 'Botanical Glasshouse',
      family: 'Fieldwork Under Glass',
      summary:
        'Nature-inspired bioluminescent field-science system pairing deep forest ink, leaf-lime instrument tags, and warm mineral paper interleaves.',
      masterAsset: '/assets/masters/hero-gencreator-studio.jpg',
      heroAsset: '/assets/masters/object-orbital-prism.jpg',
      tokens: {
        canvas: '#09130C',
        surface: 'rgba(20, 35, 24, 0.72)',
        ink: '#F5F4F2',
        accent: '#C6F19D',
        rimTint: '#D5EEBC',
        blur: '16px',
        saturate: '125%',
        radius: '12px'
      },
      reducedMotionFallback: 'Static forest-ink field (#09130C) with crisp hairline specimen labels.',
      bestFor: ['starlight.you Personal Continuity', 'Sustainability & Health Twins', 'Calm Reading Rooms']
    },
    {
      id: 'resonance-instrument',
      name: 'Resonance Instrument',
      family: 'Blue-Lit Hardware Controls',
      summary:
        'Tactile desktop and cockpit surfaces with softly molded 16px-radius controls, machined 4px luminous perimeters, and pale inner bevels.',
      masterAsset: '/assets/masters/satin-titanium.jpg',
      heroAsset: '/assets/masters/hero-starlight-orbital.jpg',
      tokens: {
        canvas: '#0A0C11',
        surface: '#15171C',
        ink: '#EEF1EA',
        accent: '#509DFC',
        rimTint: '#A7CAFF',
        blur: '18px',
        saturate: '135%',
        radius: '16px'
      },
      reducedMotionFallback: 'Opaque #15171C chassis with 1px #2888FF focus perimeter.',
      bestFor: ['starlight.technology Decisions & Benchmarks', 'Agent Trace Consoles', 'Desktop App Shells']
    },
    {
      id: 'celestial-stone',
      name: 'Celestial Stone',
      family: 'Editorial Mineral Paper',
      summary:
        'Sunlit coastal observatory clarity on warm mineral paper with calibrated ink contrast and high-craft serif/sans editorial pacing.',
      masterAsset: '/assets/masters/celestial-stone.jpg',
      heroAsset: '/assets/masters/hero-frankx-editorial.jpg',
      tokens: {
        canvas: '#F5F4F2',
        surface: '#EBE6DC',
        ink: '#0F1116',
        accent: '#14586A',
        rimTint: '#7A5C28',
        blur: '12px',
        saturate: '115%',
        radius: '14px'
      },
      reducedMotionFallback: 'Editorial warm paper #F5F4F2 with hairline rgba(15,17,22,0.16) rules.',
      bestFor: ['starlightintelligence.academy Missions', 'Longform Playbooks', 'Dawn Polarity']
    },
    {
      id: 'champagne-alloy',
      name: 'Champagne Alloy',
      family: 'Anodized Architectural Brass',
      summary:
        'Quiet precision metalwork blending warm titanium gold reflections against deep slate for commercial license vaults and creator studios.',
      masterAsset: '/assets/masters/champagne-alloy.jpg',
      heroAsset: '/assets/masters/hero-frankx-editorial.jpg',
      tokens: {
        canvas: '#0B0E14',
        surface: 'rgba(18, 22, 30, 0.78)',
        ink: '#F6F3EC',
        accent: '#D6B884',
        rimTint: '#E8CFA2',
        blur: '18px',
        saturate: '130%',
        radius: '18px'
      },
      reducedMotionFallback: 'Matte slate #12161E with hairline #D6B884 22% border.',
      bestFor: ['Atelier Commercial Licenses', 'Founder Portals', 'Polar Checkout Summaries']
    },
    {
      id: 'satin-obsidian',
      name: 'Satin Obsidian',
      family: 'Hardware as Theater',
      summary:
        'Stage-black monolithic depth modeled on cinema product reveals: unhurried negative space, tight grotesk display type, zero card clutter.',
      masterAsset: '/assets/masters/obsidian.jpg',
      heroAsset: '/assets/masters/hero-starlight-orbital.jpg',
      tokens: {
        canvas: '#000000',
        surface: '#111216',
        ink: '#F5F5F7',
        accent: '#2997FF',
        rimTint: 'rgba(255,255,255,0.22)',
        blur: '22px',
        saturate: '145%',
        radius: '20px'
      },
      reducedMotionFallback: 'True #000000 stage with #111216 elevated cards.',
      bestFor: ['Flagship Product Reveals', 'Hero Comparison Stages', 'Specimen Galleries']
    }
  ],

  componentRecipes: {
    'liquid-meniscus-panel': {
      name: 'Liquid Meniscus Panel',
      category: 'Surface Optical Primitive',
      wcagNotes: 'Maintains >= 7.2:1 text contrast on #F4F5F7 over rgba(13,18,28,0.72).',
      reducedMotion: 'Disables pointer caustic sweep and transitions; keeps 1px specular rim.',
      css: `.liquid-meniscus {
  position: relative;
  border-radius: var(--sl-radius, 18px);
  background: rgba(13, 18, 28, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
  isolation: isolate;
}
@supports (backdrop-filter: blur(1px)) {
  .liquid-meniscus {
    backdrop-filter: blur(20px) saturate(140%);
    -webkit-backdrop-filter: blur(20px) saturate(140%);
  }
}
.liquid-meniscus::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(150deg, rgba(214, 184, 132, 0.45), transparent 42%, rgba(80, 157, 252, 0.35));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}`,
      jsx: `<section className="liquid-meniscus p-6 text-[#F4F5F7]">
  <header className="font-mono text-xs uppercase tracking-wider text-[#D6B884]">Optical Surface</header>
  <div className="mt-3">{children}</div>
</section>`
    },
    'agent-telemetry-pill': {
      name: 'Agent Telemetry Pill',
      category: 'AG-UI Execution State',
      wcagNotes: 'Uses explicit icon + status text + monospace cost readout (never color-only state).',
      reducedMotion: 'Static geometric status indicator instead of pulse animation.',
      css: `.ag-telemetry-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(15, 20, 30, 0.85);
  font: 500 12px/1.2 'IBM Plex Mono', ui-monospace, monospace;
  color: #EEF1EA;
}`,
      jsx: `<div className="ag-telemetry-pill" role="status" aria-live="polite">
  <span className="h-2 w-2 rounded-full bg-[#C6F19D]" aria-hidden="true" />
  <span>Queen · Verified</span>
  <span className="text-white/60">$0.00 BYOS</span>
</div>`
    },
    'byos-provider-switcher': {
      name: 'BYOS Provider Switcher',
      category: 'Zero-API-Key-Wall Auth Rail',
      wcagNotes: 'Renders accessible radiogroup with keyboard focus ring (2px #509DFC offset).',
      reducedMotion: 'Instant border and background swap without spring bounce.',
      css: `.byos-rail {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 10px;
}
.byos-option[aria-checked="true"] {
  border-color: #509DFC;
  background: rgba(80, 157, 252, 0.12);
}`,
      jsx: `<div role="radiogroup" aria-label="Inference Authorization Rail" className="byos-rail">
  <button role="radio" aria-checked="true" className="byos-option">Sign in with ChatGPT · $0</button>
  <button role="radio" aria-checked="false" className="byos-option">Claude User Auth · $0</button>
</div>`
    },
    'streaming-artifact-frame': {
      name: 'Streaming Artifact Frame',
      category: 'AG-UI Workspace Canvas',
      wcagNotes: 'Declares EU AI Act Art. 50 provenance header visibly at top chrome.',
      reducedMotion: 'Renders completed state frames cleanly without shimmering skeletons.',
      css: `.artifact-frame {
  border-radius: 18px;
  border: 1px solid rgba(40, 136, 255, 0.45);
  background: linear-gradient(180deg, rgba(16, 24, 38, 0.92), rgba(9, 12, 18, 0.96));
  box-shadow: inset 0 1px 0 rgba(167, 202, 255, 0.25);
}`,
      jsx: `<article className="artifact-frame p-5">
  <div className="flex items-center justify-between text-xs font-mono text-[#A7CAFF]">
    <span>ARTIFACT · REV 1</span>
    <span>AI-ASSISTED · ART. 50 DISCLOSED</span>
  </div>
  <div className="mt-4">{artifactPreview}</div>
</article>`
    },
    'specimen-control-bar': {
      name: 'Specimen Control Bar',
      category: 'Interactive Material Tuner',
      wcagNotes: 'Pairs every range slider with explicit numeric value readout.',
      reducedMotion: 'Direct CSS custom property binding without interpolated lag.',
      css: `.specimen-controls {
  display: grid;
  gap: 12px;
  padding: 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
}`,
      jsx: `<div className="specimen-controls">
  <label className="flex justify-between font-mono text-xs">
    <span>Optical Blur</span>
    <output>20px</output>
  </label>
  <input type="range" min="4" max="32" defaultValue="20" />
</div>`
    }
  },

  domainBlueprints: {
    'starlightintelligence.ai': {
      role: 'Flagship AI Platform & Multi-Model Studio',
      icp: 'Technical founders, AI studios & solo builders tired of multi-subscription API key walls',
      wedge: 'Zero-API-Key-Wall BYOS (Sign in with ChatGPT OIDC + Claude Auth) + visual agent workflow + MCP & Polar product factory',
      primaryMaterial: 'orbital-glass',
      routes: ['/', '/studio', '/agents', '/mcp', '/atelier', '/pricing', '/.well-known/mcp.json'],
      infraStack: 'Cloudflare Workers + vinext / Static Assets + Durable Objects (TenantGuard, TokenPass) + Supabase EU + Hyperdrive'
    },
    'starlight.you': {
      role: 'Personal Intelligence, Memory & Continuity Twin',
      icp: 'High-agency operators & researchers building compounding long-horizon personal context',
      wedge: 'Private portable 6-vault memory graph synced across tools with EU local-first export & zero lock-in',
      primaryMaterial: 'botanical-glasshouse',
      routes: ['/', '/twin', '/vaults', '/continuity', '/export'],
      infraStack: 'Cloudflare Pages/Workers + Supabase eu-central-1 RLS + Vectorize'
    },
    'starlightintelligence.academy': {
      role: 'Experiential Learning, Live Missions & Demonstrated Mastery',
      icp: 'Builders moving from passive video courses to graded, deployable AI engineering proof',
      wedge: 'Runnable mission labs tied to verified GitHub/MCP artifact receipts and Atelier kits',
      primaryMaterial: 'celestial-stone',
      routes: ['/', '/missions', '/tracks', '/proof', '/credentials'],
      infraStack: 'Cloudflare Static + Workers Grader + Supabase Academy Progress'
    },
    'starlight.technology': {
      role: 'Hardware, Model & Edge Infrastructure Decision Matrix',
      icp: 'CTOs & systems architects choosing silicon, inference rails, edge runtimes, and storage',
      wedge: 'Live cost/latency benchmarks, DeepSeek vs Claude vs Frontier comparisons, and Cloudflare/Supabase ROI calculators',
      primaryMaterial: 'resonance-instrument',
      routes: ['/', '/benchmarks', '/stack', '/silicon', '/calculators'],
      infraStack: 'Cloudflare Edge Benchmarks + D1 Telemetry + Hyperdrive'
    }
  },

  referoLocks: [
    {
      styleId: 'c4475712-be5d-45e8-bd66-f6064cf2ed54',
      name: 'Apple — hardware as theater',
      carry: 'Monolithic black product theater, crisp type scale contrast, restraint in prose around hero objects.',
      reject: 'Copying Apple exact font licensing or automotive/phone copy.'
    },
    {
      styleId: '8a534941-9af5-42b7-97e1-3ff9ffca9958',
      name: 'The Resonance — blue-lit instruments',
      carry: 'Blue-lit glass instrument edges, machined 16-18px radius panels, 54px tactile primary controls.',
      reject: 'Heavy multi-column enterprise grids or dark unreadable muted gray links.'
    },
    {
      styleId: '6eba8495-98cb-42fa-a2ca-e0eb3e1b33c5',
      name: 'Alethia — fieldwork under glass',
      carry: 'Suspended tactile specimen composition, uppercase mono instrument adhesive tags, warm paper interleaves.',
      reject: 'Cloning Alethia green-only industrial copy.'
    },
    {
      styleId: '50affde9-9d04-411e-956f-52f1079145db',
      name: 'Pryzm — luminous specimens in darkness',
      carry: 'Gallery negative space framing optical glass, subtle film grain, compact tactile specimen cards.',
      reject: 'Decorative blur without legible foreground hierarchy.'
    },
    {
      styleId: '2983f7b3-f9f0-4593-9188-1a38c0d76a4e',
      name: 'Bauhaus Clock — soft machined delight',
      carry: 'Object-loving close-ups, domestic warmth, embossed control geometry.',
      reject: 'Mint-only consumer clock aesthetic for heavy systems sections.'
    }
  ],

  licensingAndOffers: {
    commerceMode: 'sandbox',
    merchantOfRecord: 'Polar (primary MoR for global VAT) + Whop (fast-lane Blueprint bundle)',
    note: 'Sandbox definitions only. Live checkouts remain fail-closed until Frank activates Polar/Whop production keys.',
    tiers: [
      {
        id: 'atelier-foundation',
        name: 'Atelier Foundation',
        price: 'EUR 0',
        billing: 'Apache-2.0 Open Source',
        includes: [
          'Core Orbital Glass & Botanical CSS tokens',
          '6 Apache-2.0 Design & Anti-Slop skills',
          'Public Design MCP read access (60 req/min rate limited)'
        ],
        rights: 'Unlimited personal and commercial projects with attribution optional.'
      },
      {
        id: 'atelier-material-kit',
        name: 'Atelier Material Kit (Essential / Pro / Command Center)',
        price: 'EUR 79 / EUR 149 / EUR 349',
        billing: 'One-time commercial license via Polar MoR',
        includes: [
          '6 Living Material Systems + WebP PBR maps (albedo, normal, roughness, AO, metalness)',
          '2 Full Flagship Next.js / Static Templates + 12 Liquid Glass & AG-UI Components',
          'CLI & Figma token exporter + lifetime patch updates for v2.x'
        ],
        rights: 'Commercial single-seat (Essential/Pro) or 5-seat team license (Command Center).'
      },
      {
        id: 'atelier-pro-membership',
        name: 'Atelier Pro Membership',
        price: 'EUR 29/mo or EUR 240/yr',
        billing: 'Subscription via Polar MoR',
        includes: [
          'Continuous living template & seasonal polarity drops',
          'Authenticated Design Intelligence MCP (2,000 calls/day + live taste gate)',
          'Full AG-UI multi-agent studio component suite'
        ],
        rights: 'Unlimited commercial deployments across client & owned sites.'
      },
      {
        id: 'atelier-studio-license',
        name: 'Atelier Studio License',
        price: 'EUR 149/mo',
        billing: 'Organization subscription via Polar MoR',
        includes: [
          '10 team seats + custom private brand-pack MCP namespace',
          'Dedicated Cloudflare Workers static specimen bundle & Figma Bridge sync',
          'Priority template review & EU AI Act Art. 50 audit receipts'
        ],
        rights: 'Agency & multi-brand enterprise redistribution inside compiled products.'
      }
    ]
  }
});
