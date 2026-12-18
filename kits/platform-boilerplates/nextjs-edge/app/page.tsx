import { STARTER_ASSETS } from '../lib/dam.ts';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-12 px-6 py-14">
      <header className="space-y-4 border-b border-white/10 pb-8">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-sky-300">
          Next.js 16 + @starlight shadcn Registry
        </p>
        <h1 className="font-[family-name:var(--font-serif)] text-4xl leading-tight md:text-6xl">
          Five visual universes. One verified DAM spine.
        </h1>
        <p className="max-w-2xl text-base text-slate-300">
          Install components directly via shadcn CLI, swap brand tokens in globals.css, and serve WebP derivatives capped at 350 KB from Cloudflare Workers or Vercel Edge.
        </p>
      </header>

      <section aria-label="Brand universe DAM cards" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {STARTER_ASSETS.map((asset) => (
          <article key={asset.id} className="optical-frame overflow-hidden rounded-2xl">
            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-950">
              <img src={asset.webUrl} alt={asset.title} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-1.5 p-5">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <span>{asset.universe}</span>
                <span>{asset.maxKb} KB</span>
              </div>
              <h2 className="text-lg font-medium text-white">{asset.title}</h2>
              <p className="font-mono text-xs text-slate-400">{asset.provenanceLabel}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
