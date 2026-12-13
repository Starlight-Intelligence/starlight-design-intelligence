import {
  EXPERIENCE_PATTERNS,
  MATERIAL_CATALOG,
  VISUAL_UNIVERSES,
} from './materials-catalog.ts';
import type {
  CompiledExperienceBrief,
  ExperienceBriefInput,
  MaterialEntry,
} from './types.ts';

const HARNESS_INSTRUCTIONS: Record<ExperienceBriefInput['targetHarness'], string> = {
  v0: 'Use v0 Git Import on the target repository or starlight-v0 MCP. Preserve the existing Server Component boundary, Tailwind 4 tokens, and pinned asset URLs. Do not invent dependencies, gradients, or placeholder testimonials.',
  codex: 'Execute on an isolated agent/codex/<scope> worktree branch. Run tsc --noEmit, node tests, and verify_anti_slop.py before opening a draft PR.',
  'claude-code': 'Execute on an isolated agent/claude/<scope> worktree branch. Respect the 1-GPU-surface rule and run desktop/mobile visual QA before marking ready for review.',
};

export function compileExperienceBrief(input: ExperienceBriefInput): CompiledExperienceBrief {
  const universe =
    VISUAL_UNIVERSES.find((u) => u.id === input.universeId) ?? VISUAL_UNIVERSES[0];
  const pattern =
    EXPERIENCE_PATTERNS.find((p) => p.id === input.patternId) ?? EXPERIENCE_PATTERNS[0];

  if (!universe || !pattern) {
    throw new Error('Material catalog must contain at least one universe and one pattern.');
  }

  const selectedIds = input.materialIds.slice(0, 3);
  const materials: MaterialEntry[] = selectedIds
    .map((id) => MATERIAL_CATALOG.find((m) => m.id === id))
    .filter((entry): entry is MaterialEntry => Boolean(entry));

  const resolvedMaterials =
    materials.length > 0
      ? materials
      : MATERIAL_CATALOG.filter((m) => pattern.defaultMaterials.includes(m.id)).slice(0, 3);

  const pinnedAssets = resolvedMaterials.map((mat) => ({
    materialId: mat.id,
    webSrc: mat.asset.webSrc,
    damKey: mat.asset.damKey,
    provenancePath: mat.asset.provenancePath,
  }));

  const projectName = input.projectName.trim() || `${universe.name} Experience`;
  const productGoal =
    input.productGoal.trim() ||
    `Deliver a coherent ${pattern.name.toLowerCase()} flow using verified materials and static-first assets.`;
  const targetRoute = input.targetRoute?.trim() || '/';

  const materialBlock = resolvedMaterials
    .map(
      (mat) =>
        `- **${mat.name}** (${mat.maturity}, ${mat.asset.assetTier}): IOR ${mat.optics.ior}, Roughness ${mat.optics.roughness}, Metalness ${mat.optics.metalness}, Transmission ${mat.optics.transmission}\n` +
        `  - Web asset: \`${mat.asset.webSrc ?? 'spec-only (generate master before release)'}\`\n` +
        `  - Install: \`${mat.install.shadcnCommand}\``
    )
    .join('\n');

  const avoidBlock = universe.avoidList.map((item) => `- Avoid: ${item}`).join('\n');

  const markdown = [
    `# Starlight Cinematic Web Brief: ${projectName}`,
    '',
    `Target harness: \`${input.targetHarness}\` | Owning repo: \`${universe.owningRepo}\` | Route: \`${targetRoute}\``,
    '',
    '## 1. Visual universe & brand contract',
    `- **Universe:** ${universe.name} (${universe.subtitle}, classification: ${universe.classification})`,
    `- **World thesis:** ${universe.worldThesis}`,
    `- **Lighting physics:** ${universe.lightingPhysics}`,
    `- **Motion vocabulary:** ${universe.motionVocabulary}`,
    `- **Typography:** ${universe.typographyPair}`,
    avoidBlock,
    '',
    '## 2. Experience pattern & product job',
    `- **Pattern ${pattern.code}:** ${pattern.name}`,
    `- **Journey sequence:** ${pattern.sequence}`,
    `- **Primary motion stack:** ${pattern.primaryMotionTool}`,
    `- **Objective:** ${productGoal}`,
    '',
    '## 3. Selected materials & pinned assets',
    materialBlock,
    '',
    '## 4. Non-negotiable engineering & taste rules',
    '- Sentence case on every heading, button, tab, and badge. Zero all-caps labels.',
    '- Zero em dashes, zero double hyphens in prose, zero period-fragment slogans.',
    '- Static-first composition: render complete Server Component HTML and <=350 KB WebP posters before JS/WebGL loads.',
    '- Maximum one GPU surface per route (`@starlight/materials` 8 ms median probe gate on desktop >=900px).',
    '- Full `prefers-reduced-motion` and `prefers-reduced-transparency` designed still fallbacks.',
    '- Do not fabricate testimonials, partner logos, revenue claims, or live metrics.',
    `- Harness direction: ${HARNESS_INSTRUCTIONS[input.targetHarness]}`,
    '',
    '## 5. Acceptance criteria',
    '- Core Web Vitals LCP <= 2500 ms at 75th percentile; initial hero asset <= 350 KB.',
    '- Keyboard navigation, visible 2px focus ring, 44px touch targets, and 1440px + 390px visual check.',
    '- Passes `verify_anti_slop.py` and `@starlight/materials` `materials-gate`.',
  ].join('\n');

  return {
    schema: 'starlight.experience_brief.v1',
    generatedAt: new Date().toISOString(),
    targetHarness: input.targetHarness,
    universe,
    pattern,
    materials: resolvedMaterials,
    pinnedAssets,
    performanceBudget: {
      initialHeroImageMaxKb: 350,
      gpuFrameMedianMaxMs: 8,
      lcpTargetMs: 2500,
      maxGpuSurfacesPerRoute: 1,
    },
    markdown,
  };
}
