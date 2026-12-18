import { useState } from 'react';
import { SourceTraceIcon, StudioMarkIcon } from './icons.tsx';

type BrandId = 'starlight' | 'arcanea' | 'gencreator' | 'agentic-income' | 'blue-life-commons';
type LensTab = 'knowledge' | 'economics' | 'provenance';

interface BrandProfile {
  id: BrandId;
  label: string;
  headline: string;
  summary: string;
  heroUrl: string;
  assetLabel: string;
  assetBudget: string;
  sourceSha: string;
}

const ATLAS_HOST = 'https://starlight-dam-boilerplates-preview.frankxai.workers.dev';

const BRANDS: readonly BrandProfile[] = [
  {
    id: 'starlight',
    label: 'Starlight Optical',
    headline: 'Refracted precision at edge latency.',
    summary:
      'Sub-surface specular UI grounded in real optical glass renders and deterministic Cloudflare Workers assets.',
    heroUrl: `${ATLAS_HOST}/assets/web/optical-glass.webp`,
    assetLabel: 'Optical Glass Specular Study',
    assetBudget: '42 KB WebP',
    sourceSha: 'dam-v1 / optical-glass',
  },
  {
    id: 'arcanea',
    label: 'Arcanea',
    headline: 'Mythic worlds built with forged metal.',
    summary:
      'Worldbuilding portals powered by Dragonsteel PBR textures, 24 SVG crest ornaments, and narrative state charts.',
    heroUrl: `${ATLAS_HOST}/assets/web/dragonsteel.webp`,
    assetLabel: 'Dragonsteel Forged Surface',
    assetBudget: '286 KB WebP',
    sourceSha: 'dam-v1 / dragonsteel',
  },
  {
    id: 'gencreator',
    label: 'GenCreator',
    headline: 'Editorial studio systems for creators.',
    summary:
      'Swiss-grid monograph layouts paired with tactile architectural surfaces and rapid multi-channel publishing.',
    heroUrl: `${ATLAS_HOST}/assets/web/object-studio-monograph.webp`,
    assetLabel: 'Studio Monograph Composition',
    assetBudget: '56 KB WebP',
    sourceSha: 'dam-v1 / object-studio-monograph',
  },
  {
    id: 'agentic-income',
    label: 'Agentic Income',
    headline: 'Transparent agent product ledgers.',
    summary:
      'High-contrast instrument interfaces built around verified run receipts, Polar fulfillment links, and R2 media.',
    heroUrl: `${ATLAS_HOST}/assets/web/hero-agentic-income.webp`,
    assetLabel: 'Dark Obsidian Ledger Hero',
    assetBudget: '49 KB WebP',
    sourceSha: 'dam-v1 / hero-agentic-income',
  },
  {
    id: 'blue-life-commons',
    label: 'Blue Life Commons',
    headline: 'Regenerative marine commons at scale.',
    summary:
      'Bioluminescent deep-water imagery combined with strict semantic metrics and low-carbon edge caching.',
    heroUrl: `${ATLAS_HOST}/assets/web/hero-bluelife-abyssal.webp`,
    assetLabel: 'Abyssal Sanctuary Concept',
    assetBudget: '56 KB WebP (concept_only)',
    sourceSha: 'dam-v1 / hero-bluelife-abyssal',
  },
];

const LENS_DETAILS: Record<LensTab, { title: string; items: { label: string; value: string }[] }> = {
  knowledge: {
    title: 'Knowledge & Surface Layers',
    items: [
      { label: 'Rendering engine', value: 'Vite 6 + React 19 + CSS Tokens' },
      { label: 'DAM master pipeline', value: '4K PNG/JPG -> WebP <= 350 KB' },
      { label: 'Icon & ornament pack', value: '30 brand SVGs + 24 ornaments' },
    ],
  },
  economics: {
    title: 'Cloudflare R2 + Workers Economics',
    items: [
      { label: 'Egress cost at 10 TB/mo', value: '$0.00 (R2 zero egress)' },
      { label: 'Worker CPU runtime budget', value: '< 2 ms static asset hit' },
      { label: 'LCP target (p75)', value: '<= 1.8 s over HTTP/3' },
    ],
  },
  provenance: {
    title: 'Traceability & Build Gates',
    items: [
      { label: 'Asset manifest', value: 'dam-ingest-manifest.json (SHA-256)' },
      { label: 'Motion safety', value: 'prefers-reduced-motion honored' },
      { label: 'Anti-slop check', value: 'Zero AI filler, >= 44px hit targets' },
    ],
  },
};

export function App() {
  const [brandId, setBrandId] = useState<BrandId>('starlight');
  const [lens, setLens] = useState<LensTab>('knowledge');
  const activeBrand = BRANDS.find((item) => item.id === brandId) ?? BRANDS[0];
  const activeLens = LENS_DETAILS[lens];

  return (
    <div data-brand={brandId} className="living-grain">
      <main className="studio-shell">
        <header style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <span className="liquid-glass" style={{ padding: '8px 12px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <StudioMarkIcon size={18} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.06em' }}>
                STARLIGHT / VITE + CF
              </span>
            </span>
          </div>

          <div className="brand-switcher" role="group" aria-label="Brand universe switcher">
            {BRANDS.map((brand) => (
              <button
                key={brand.id}
                type="button"
                className="brand-btn"
                aria-pressed={brand.id === brandId}
                onClick={() => setBrandId(brand.id)}
              >
                {brand.label}
              </button>
            ))}
          </div>
        </header>

        <section className="hero-grid" aria-label="Hero studio">
          <div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
              {activeBrand.label} Boilerplate
            </p>
            <h1 className="hero-title">{activeBrand.headline}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 17, maxWidth: 520, margin: '0 0 24px' }}>
              {activeBrand.summary}
            </p>

            <div className="brand-switcher" role="tablist" aria-label="Architecture lens selector">
              {(['knowledge', 'economics', 'provenance'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={lens === tab}
                  className="brand-btn"
                  aria-pressed={lens === tab}
                  onClick={() => setLens(tab)}
                >
                  {tab.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <figure className="media-frame" style={{ margin: 0 }}>
            <img src={activeBrand.heroUrl} alt={activeBrand.assetLabel} loading="eager" />
            <figcaption
              className="liquid-glass"
              style={{
                position: 'absolute',
                left: 14,
                right: 14,
                bottom: 14,
                borderRadius: 10,
                padding: '10px 14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
              }}
            >
              <span>{activeBrand.assetLabel}</span>
              <span style={{ color: 'var(--accent)' }}>{activeBrand.assetBudget}</span>
            </figcaption>
          </figure>
        </section>

        <section aria-label={activeLens.title} style={{ marginTop: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            <SourceTraceIcon size={16} />
            <span>{activeLens.title} | Source: {activeBrand.sourceSha}</span>
          </div>
          <div className="telemetry-grid">
            {activeLens.items.map((item) => (
              <div key={item.label} className="panel-card">
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  {item.label}
                </div>
                <div style={{ marginTop: 8, fontSize: 16, fontWeight: 500, color: 'var(--text-primary)' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
