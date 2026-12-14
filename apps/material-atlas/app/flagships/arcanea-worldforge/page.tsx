import type { Metadata } from 'next';
import { ArcaneaWorldforgeClient } from '../../../src/components/ArcaneaWorldforgeClient.tsx';

export const metadata: Metadata = {
  title: 'Arcanea Worldforge Portal | Flagship 02',
  description:
    'Mythic realism worldbuilding portal grounded in CANON_LOCKED with Dragonsteel, Mana Crystal, and Runic Gold PBR specimens.',
};

export default function ArcaneaWorldforgePage() {
  return <ArcaneaWorldforgeClient />;
}
