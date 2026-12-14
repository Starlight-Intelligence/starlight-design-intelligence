import type { Metadata } from 'next';
import { ExperimentsLabClient } from '../../src/components/ExperimentsLabClient.tsx';

export const metadata: Metadata = {
  title: 'Public Experiments & Live /r Registry | Starlight Studio',
  description:
    'Run isolated public design experiments from @starlight/materials via CORS-enabled /r/*.json shadcn endpoints, ephemeral Cloudflare Workers previews, and standalone zero-CDN blueprints.',
};

export default function ExperimentsPage() {
  return <ExperimentsLabClient />;
}
