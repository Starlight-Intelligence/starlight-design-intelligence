export interface BrandManifestReference {
  manifestId: string;
  universeId: 'starlight' | 'arcanea';
  brandPack: string;
  title: string;
  owningRepo: string;
  manifestPath: string;
  showcaseRoute: string;
  primaryMaterials: readonly string[];
  referoStyles: readonly string[];
  paymentRail: 'polar-mor';
}

export const BRAND_EXPERIENCE_MANIFESTS: readonly BrandManifestReference[] = [
  {
    manifestId: 'starlight-optical-intelligence',
    universeId: 'starlight',
    brandPack: 'sis',
    title: 'Starlight Optical Intelligence Manifest',
    owningRepo: 'frankxai/starlightintelligence.ai',
    manifestPath: 'packages/materials/manifests/starlight-optical-intelligence.manifest.json',
    showcaseRoute: '/flagships/optical-intelligence',
    primaryMaterials: ['optical-glass', 'satin-titanium', 'obsidian'],
    referoStyles: ['Ornn (6c30efaa)', 'Expand.ai (aa301d27)', 'Anduril (773c771a)'],
    paymentRail: 'polar-mor',
  },
  {
    manifestId: 'arcanea-worldforge',
    universeId: 'arcanea',
    brandPack: 'arcanea',
    title: 'Arcanea Worldforge Manifest',
    owningRepo: 'Arcanea-Labs/arcanea-ai-app',
    manifestPath: 'packages/materials/manifests/arcanea-worldforge.manifest.json',
    showcaseRoute: '/flagships/arcanea-worldforge',
    primaryMaterials: ['dragonsteel', 'mana-crystal', 'runic-gold'],
    referoStyles: ['Shader (156fc893)', 'Channel Studio (18a6de39)', 'Taxi Studio (2ee7a8c3)'],
    paymentRail: 'polar-mor',
  },
];
