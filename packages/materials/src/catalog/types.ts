export type UniverseId = 'starlight' | 'gencreator' | 'arcanea' | 'dragonhearts' | 'frankx';

export type MaterialCategory = 'optical-tech' | 'arcanea-fantasy' | 'literary-collector';

export type MaterialMaturity = 'master-ready' | 'spec-ready';

export type LightingRigId = 'observatory' | 'daylight' | 'arcane' | 'collector';

export type TargetHarness = 'v0' | 'codex' | 'claude-code';

export type ExperiencePatternId =
  | '01-cinematic-product-reveal'
  | '02-living-product-demo'
  | '03-world-portal'
  | '04-collector-edition-reveal'
  | '05-academy-experience'
  | '06-living-gallery';

export interface VisualUniverse {
  id: UniverseId;
  name: string;
  subtitle: string;
  classification: 'canonical-brand' | 'collector-imprint-mode';
  owningRepo: string;
  worldThesis: string;
  lightingPhysics: string;
  motionVocabulary: string;
  typographyPair: string;
  surfaceClass: 'dark-observatory' | 'warm-editorial' | 'mythic-twilight' | 'collector-slate';
  signatureMaterials: readonly string[];
  avoidList: readonly string[];
}

export interface PbrChannelSpec {
  channel:
    | 'albedo'
    | 'normal'
    | 'roughness'
    | 'metalness'
    | 'height'
    | 'ao'
    | 'transmission'
    | 'thickness'
    | 'emissive'
    | 'hdri';
  bitDepth: '8-bit sRGB' | '8-bit linear' | '16-bit PNG' | '32-bit EXR';
  resolution: string;
  purpose: string;
}

export interface MaterialEntry {
  id: string;
  name: string;
  universe: UniverseId;
  category: MaterialCategory;
  maturity: MaterialMaturity;
  usesWebglRefraction: boolean;
  summary: string;
  optics: {
    ior: number;
    roughness: number;
    metalness: number;
    transmission: number;
    thickness: number;
    dispersion: string;
    specularRole: string;
    cssSurfaceClass: 'glass' | 'paper' | 'ink';
    proceduralTint: string;
  };
  pbrMaps: readonly PbrChannelSpec[];
  lightingNotes: Record<LightingRigId, string>;
  prompts: {
    image: string;
    blender: string;
    video: string;
  };
  webBudget: {
    heroMaxKb: number;
    gpuFrameMsMax: number;
    lcpTargetMs: number;
    reducedMotionRule: string;
  };
  install: {
    shadcnCommand: string;
    reactSnippet: string;
    r3fSnippet: string;
  };
  asset: {
    webSrc: string | null;
    masterPath: string | null;
    damKey: string;
    provenancePath: string | null;
    pbrPackPath?: string;
    assetTier: 'Tier B' | 'Tier C';
  };
}

export interface ExperiencePattern {
  id: ExperiencePatternId;
  code: string;
  name: string;
  sequence: string;
  bestFor: string;
  primaryMotionTool: string;
  gpuBudgetRule: string;
  defaultMaterials: readonly string[];
}

export interface FlagshipExperience {
  id: string;
  name: string;
  universe: UniverseId;
  patternId: ExperiencePatternId;
  owningRepo: string;
  targetRoute: string;
  heroImage: string | null;
  materialIds: readonly string[];
  summary: string;
  buildStatus: 'atlas-ready' | 'brief-ready' | 'in-progress';
  acceptanceCriteria: readonly string[];
}

export interface CommercialKit {
  id: string;
  name: string;
  priceLabel: string;
  pricingStatus: 'free-open' | 'draft-proposed';
  audience: string;
  deliverables: readonly string[];
  checkoutBoundary: string;
}

export interface TechStackTool {
  id: string;
  name: string;
  layer: 'choreography' | 'realtime-3d' | 'shaders-vector' | 'asset-pipeline' | 'fabric-governance';
  role: string;
  whenToUse: string;
  budgetRule: string;
  upstreamUrl: string;
}

export interface ExperienceBriefInput {
  projectName: string;
  productGoal: string;
  universeId: UniverseId;
  patternId: ExperiencePatternId;
  materialIds: readonly string[];
  targetHarness: TargetHarness;
  targetRoute?: string;
}

export interface CompiledExperienceBrief {
  schema: 'starlight.experience_brief.v1';
  generatedAt: string;
  targetHarness: TargetHarness;
  universe: VisualUniverse;
  pattern: ExperiencePattern;
  materials: readonly MaterialEntry[];
  pinnedAssets: readonly {
    materialId: string;
    webSrc: string | null;
    damKey: string;
    provenancePath: string | null;
  }[];
  performanceBudget: {
    initialHeroImageMaxKb: number;
    gpuFrameMedianMaxMs: number;
    lcpTargetMs: number;
    maxGpuSurfacesPerRoute: number;
  };
  markdown: string;
}
