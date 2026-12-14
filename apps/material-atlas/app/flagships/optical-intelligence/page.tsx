import type { Metadata } from 'next';
import { OpticalIntelligenceClient } from '../../../src/components/OpticalIntelligenceClient.tsx';

export const metadata: Metadata = {
  title: 'Starlight Optical Intelligence | Flagship 01',
  description:
    'Precision optical glass, satin titanium, obsidian PBR packs, live manifest runner, and Polar MoR kit staging.',
};

export default function OpticalIntelligencePage() {
  return <OpticalIntelligenceClient />;
}
