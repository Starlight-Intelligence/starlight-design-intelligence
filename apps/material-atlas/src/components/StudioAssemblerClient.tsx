'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  COMMERCIAL_KITS,
  EXPERIENCE_PATTERNS,
  FLAGSHIP_SPRINT_EXPERIENCES,
  MATERIAL_CATALOG,
  VISUAL_UNIVERSES,
  compileExperienceBrief,
  type ExperiencePatternId,
  type TargetHarness,
  type UniverseId,
} from '@starlight/materials/catalog';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@starlight/materials/primitives';
import { CopyButton, DownloadTextButton } from './CopyButton.tsx';
import { SKILL_LIBRARY_INDEX, type SkillCatalogRecord } from '../data/atlas-runtime.ts';

type BriefOutputTab = 'markdown' | 'json';
type SkillTrackFilter = 'all' | SkillCatalogRecord['track'];

export function StudioAssemblerClient() {
  const [universeId, setUniverseId] = React.useState<UniverseId>('starlight');
  const [patternId, setPatternId] = React.useState<ExperiencePatternId>('01-cinematic-product-reveal');
  const [selectedMaterials, setSelectedMaterials] = React.useState<string[]>([
    'optical-glass',
    'obsidian',
    'satin-titanium',
  ]);
  const [targetHarness, setTargetHarness] = React.useState<TargetHarness>('v0');
  const [projectName, setProjectName] = React.useState('Starlight Orbital Glass Reveal');
  const [targetRoute, setTargetRoute] = React.useState('/');
  const [productGoal, setProductGoal] = React.useState(
    'Present a precision optical glass product reveal with static-first WebP poster, gated WebGL refraction, and governed release receipt.'
  );
  const [briefTab, setBriefTab] = React.useState<BriefOutputTab>('markdown');
  const [skillFilter, setSkillFilter] = React.useState<SkillTrackFilter>('all');

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const u = params.get('universe') as UniverseId | null;
    const p = params.get('pattern') as ExperiencePatternId | null;
    const m = params.get('material');
    if (u && VISUAL_UNIVERSES.some((item) => item.id === u)) {
      setUniverseId(u);
      const defaults = MATERIAL_CATALOG.filter((mat) => mat.universe === u)
        .slice(0, 3)
        .map((mat) => mat.id);
      if (defaults.length > 0) setSelectedMaterials(defaults);
    }
    if (p && EXPERIENCE_PATTERNS.some((item) => item.id === p)) {
      setPatternId(p);
    }
    if (m && MATERIAL_CATALOG.some((item) => item.id === m)) {
      setSelectedMaterials((prev) => (prev.includes(m) ? prev : [m, ...prev].slice(0, 3)));
    }
  }, []);

  function applyFlagshipPreset(flagshipId: string) {
    const preset = FLAGSHIP_SPRINT_EXPERIENCES.find((f) => f.id === flagshipId);
    if (!preset) return;
    setUniverseId(preset.universe);
    setPatternId(preset.patternId);
    setSelectedMaterials([...preset.materialIds]);
    setProjectName(preset.name);
    setTargetRoute(preset.targetRoute.split(' ')[0] ?? '/');
    setProductGoal(preset.summary);
  }

  function toggleMaterial(id: string) {
    setSelectedMaterials((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  }

  const compiled = React.useMemo(
    () =>
      compileExperienceBrief({
        projectName,
        productGoal,
        universeId,
        patternId,
        materialIds: selectedMaterials,
        targetHarness,
        targetRoute,
      }),
    [projectName, productGoal, universeId, patternId, selectedMaterials, targetHarness, targetRoute]
  );

  const jsonOutput = React.useMemo(() => JSON.stringify(compiled, null, 2), [compiled]);

  const visibleSkills = React.useMemo(() => {
    if (skillFilter === 'all') return SKILL_LIBRARY_INDEX;
    return SKILL_LIBRARY_INDEX.filter((s) => s.track === skillFilter);
  }, [skillFilter]);

  return (
    <main className="mx-auto max-w-[1280px] space-y-16 px-4 py-10 md:px-8 md:py-12">
      <header className="space-y-3 border-b border-hairline pb-6">
        <p className="font-mono text-xs text-accent-bright">Experience Brief Assembler, Skills & Kits</p>
        <h1 className="text-headline-lg font-semibold tracking-headline-lg text-balance">
          Supply v0, Codex, and Claude with <em className="font-serif font-normal text-accent-bright">art-directed precision.</em>
        </h1>
        <p className="max-w-[65ch] text-body-md text-on-surface/75">
          Load a flagship preset or configure your universe, pattern, and materials below. Export directly into v0 Git Import, starlight-v0 MCP, Codex, or Claude Code.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className="font-mono text-xs text-on-surface/60">Quick presets:</span>
          {FLAGSHIP_SPRINT_EXPERIENCES.map((f) => (
            <Button
              key={f.id}
              type="button"
              size="sm"
              material="ink"
              onClick={() => applyFlagshipPreset(f.id)}
            >
              {f.name}
            </Button>
          ))}
        </div>
      </header>

      <section aria-labelledby="brief-assembler-heading" className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-5 rounded-lg border border-hairline bg-glass-opaque p-6">
          <h2 id="brief-assembler-heading" className="text-headline-md font-semibold">
            1. Configure experience brief
          </h2>

          <div className="space-y-2">
            <label htmlFor="brief-project-name" className="block text-label-sm font-medium text-on-surface/85">
              Project or page title
            </label>
            <input
              id="brief-project-name"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="min-h-11 w-full rounded-md border border-hairline bg-primary px-3.5 py-2 text-body-sm text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="brief-universe" className="block text-label-sm font-medium text-on-surface/85">
                Visual universe
              </label>
              <select
                id="brief-universe"
                value={universeId}
                onChange={(e) => setUniverseId(e.target.value as UniverseId)}
                className="min-h-11 w-full rounded-md border border-hairline bg-primary px-3 py-2 text-body-sm text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
              >
                {VISUAL_UNIVERSES.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.subtitle})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="brief-pattern" className="block text-label-sm font-medium text-on-surface/85">
                Experience pattern
              </label>
              <select
                id="brief-pattern"
                value={patternId}
                onChange={(e) => setPatternId(e.target.value as ExperiencePatternId)}
                className="min-h-11 w-full rounded-md border border-hairline bg-primary px-3 py-2 text-body-sm text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
              >
                {EXPERIENCE_PATTERNS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} · {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="block text-label-sm font-medium text-on-surface/85">Target harness</span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['v0', 'v0 / Git Import'],
                    ['codex', 'Codex'],
                    ['claude-code', 'Claude Code'],
                  ] as const
                ).map(([h, label]) => (
                  <Button
                    key={h}
                    type="button"
                    size="sm"
                    material={targetHarness === h ? 'paper' : 'ink'}
                    onClick={() => setTargetHarness(h)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="brief-route" className="block text-label-sm font-medium text-on-surface/85">
                Target route
              </label>
              <input
                id="brief-route"
                type="text"
                value={targetRoute}
                onChange={(e) => setTargetRoute(e.target.value)}
                className="min-h-11 w-full rounded-md border border-hairline bg-primary px-3.5 py-2 font-mono text-xs text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="brief-goal" className="block text-label-sm font-medium text-on-surface/85">
              Product outcome & conversion goal
            </label>
            <textarea
              id="brief-goal"
              rows={3}
              value={productGoal}
              onChange={(e) => setProductGoal(e.target.value)}
              className="w-full rounded-md border border-hairline bg-primary px-3.5 py-2 text-body-sm text-on-surface focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-label-sm font-medium text-on-surface/85">
              Select up to 3 materials ({selectedMaterials.length}/3 active)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MATERIAL_CATALOG.map((mat) => {
                const active = selectedMaterials.includes(mat.id);
                return (
                  <button
                    key={mat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleMaterial(mat.id)}
                    className={
                      active
                        ? 'min-h-9 rounded-full border border-accent bg-primary px-3 text-xs font-medium text-accent-bright focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                        : 'min-h-9 rounded-full border border-hairline bg-primary/60 px-3 text-xs text-on-surface/75 hover:border-highlight focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus'
                    }
                  >
                    {mat.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-lg border border-hairline bg-glass-opaque p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                material={briefTab === 'markdown' ? 'paper' : 'ink'}
                onClick={() => setBriefTab('markdown')}
              >
                Markdown prompt
              </Button>
              <Button
                type="button"
                size="sm"
                material={briefTab === 'json' ? 'paper' : 'ink'}
                onClick={() => setBriefTab('json')}
              >
                JSON packet
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <CopyButton
                value={briefTab === 'markdown' ? compiled.markdown : jsonOutput}
                label={briefTab === 'markdown' ? 'Copy Markdown' : 'Copy JSON'}
                material="paper"
              />
              <DownloadTextButton
                filename={
                  briefTab === 'markdown'
                    ? `${universeId}-experience-brief.md`
                    : `${universeId}-experience-brief.json`
                }
                content={briefTab === 'markdown' ? compiled.markdown : jsonOutput}
                mimeType={briefTab === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8'}
                label="Download"
              />
            </div>
          </div>

          <pre className="mt-4 max-h-[540px] flex-1 overflow-auto rounded-md border border-hairline bg-primary p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-on-surface/85">
            {briefTab === 'markdown' ? compiled.markdown : jsonOutput}
          </pre>
        </div>
      </section>

      <section aria-labelledby="skills-heading" className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="skills-heading" className="text-headline-md font-semibold tracking-headline-md">
              Starlight Webdesign Skill Library
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              Eight net-new cinematic, PBR material, Dragonhearts publishing, and v0 skills extending the existing canonical design skills.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                'all',
                'Art direction',
                'Material engineering',
                'Asset production',
                'Web experience',
                'Fantasy & publishing',
                'v0 & QA',
              ] as const
            ).map((track) => (
              <Button
                key={track}
                type="button"
                size="sm"
                material={skillFilter === track ? 'paper' : 'ink'}
                onClick={() => setSkillFilter(track)}
              >
                {track === 'all' ? 'All tracks' : track}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {visibleSkills.map((skill) => (
            <Card key={skill.name} material="ink" className="gap-2.5">
              <CardHeader className="gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-accent-bright">{skill.track}</span>
                  <span
                    className={
                      skill.origin === 'Published in Atlas v2'
                        ? 'rounded-full border border-signal/40 px-2 py-0.5 font-mono text-[10px] text-signal'
                        : 'rounded-full border border-hairline px-2 py-0.5 font-mono text-[10px] text-on-surface/60'
                    }
                  >
                    {skill.origin}
                  </span>
                </div>
                <CardTitle className="font-mono text-body-sm">{skill.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0 text-xs text-on-surface/75">
                <p>{skill.summary}</p>
                <p className="font-mono text-[11px] text-on-surface/55">{skill.distribution}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="commercial-ladder-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 id="commercial-ladder-heading" className="text-headline-md font-semibold tracking-headline-md">
              Commercial kits & Starlight Experience Studio ladder
            </h2>
            <p className="mt-1 text-body-sm text-on-surface/70">
              All paid offerings remain in draft-proposed staging under ADR-009 until you approve live Polar MoR (or Stripe BV for B2B) checkout links.
            </p>
          </div>
          <Button material="paper" size="sm" asChild>
            <Link href="/kits">Open full kit blueprints</Link>
          </Button>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {COMMERCIAL_KITS.map((kit) => (
            <Card key={kit.id} material="ink" className="gap-3">
              <CardHeader>
                <span
                  className={
                    kit.pricingStatus === 'free-open'
                      ? 'font-mono text-xs text-signal'
                      : 'font-mono text-xs text-accent-bright'
                  }
                >
                  {kit.priceLabel}
                </span>
                <CardTitle className="text-body-md">{kit.name}</CardTitle>
                <CardDescription>{kit.audience}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3 pt-0 text-xs text-on-surface/75">
                <ul className="space-y-1.5">
                  {kit.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-auto border-t border-hairline pt-2.5 font-mono text-[11px] text-on-surface/55">
                  {kit.checkoutBoundary}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
