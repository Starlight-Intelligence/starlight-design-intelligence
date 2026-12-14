import Link from 'next/link';
import { Button } from '../components/starlight-materials/primitives/ui/button.tsx';
import { CinematicHeroStage } from '../components/starlight-materials/cinematic/CinematicHeroStage.tsx';
import { ProvenanceRibbon } from '../components/starlight-materials/cinematic/ProvenanceRibbon.tsx';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-[1200px] space-y-12 px-5 py-10 md:px-8 md:py-16">
      <CinematicHeroStage
        eyebrow="Starlight Optical Starter"
        telemetryBadge="1024px WebP PBR · <= 8 ms Gate"
        headline="Ship precision web products without"
        headlineAccent="template slop."
        subcopy="Starter built directly from @starlight/materials shadcn registry components. Customize brand tokens in app/globals.css with zero edits to component internals."
        posterSrc="/assets/web/optical-glass.webp"
        posterAlt="Precision optical crown glass macro surface"
        posterWidth={1152}
        posterHeight={864}
        primaryCta={
          <Button material="paper" asChild>
            <Link href="#architecture">Inspect starter architecture</Link>
          </Button>
        }
        secondaryCta={
          <Button material="ink" asChild>
            <a href="#customize">Customize tokens</a>
          </Button>
        }
      />

      <section id="architecture" className="grid gap-6 border-t border-hairline pt-8 md:grid-cols-3">
        <div className="space-y-1.5">
          <div className="font-mono text-xs text-signal">01 · Registry Native</div>
          <h2 className="text-headline-md font-semibold">Zero runtime lock-in</h2>
          <p className="text-body-sm text-on-surface/75">
            Every primitive and cinematic component copies cleanly into components/starlight-materials/ via shadcn CLI.
          </p>
        </div>
        <div className="space-y-1.5" id="customize">
          <div className="font-mono text-xs text-signal">02 · Token Driven</div>
          <h2 className="text-headline-md font-semibold">15-minute rebrand</h2>
          <p className="text-body-sm text-on-surface/75">
            Override --sl-color-surface, --sl-color-accent-bright, and --sl-color-signal in globals.css to swap brand universes.
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="font-mono text-xs text-signal">03 · Reduced-Motion Safe</div>
          <h2 className="text-headline-md font-semibold">Static-first guarantee</h2>
          <p className="text-body-sm text-on-surface/75">
            Honors prefers-reduced-motion and falls back to crisp static WebP posters when GPU frame budgets exceed 8 ms.
          </p>
        </div>
      </section>

      <ProvenanceRibbon
        assetId="sl-mat-optical-glass"
        r2Bucket="starlight-media-public"
        r2Key="web/material-atlas/optical-glass.webp"
        sha256="8c7f890d19d993d25ceb71fc8ff448a8990b94090c2f1a1b056bc9ee292b4d6f"
        rightsStatus="Commercial Kit License Verified"
      />
    </main>
  );
}
