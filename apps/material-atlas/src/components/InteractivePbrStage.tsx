'use client';

import * as React from 'react';
import type * as ThreeNS from 'three';
import type { LightingRigId, MaterialEntry } from '@starlight/materials/catalog';
import { useGlassPlan } from '@starlight/materials/gate';

export type PbrChannelView = 'composite' | 'albedo' | 'normal' | 'roughness' | 'metalness' | 'ao';

const RIG_LIGHT_STYLE: Record<
  LightingRigId,
  { bg: number; keyColor: number; rimColor: number; intensity: number }
> = {
  observatory: { bg: 0x070a10, keyColor: 0xf0c87e, rimColor: 0x82d8e6, intensity: 3.1 },
  daylight: { bg: 0x161920, keyColor: 0xfbf6eb, rimColor: 0xcfe7f0, intensity: 2.8 },
  arcane: { bg: 0x050912, keyColor: 0x7dd3e4, rimColor: 0xc59b52, intensity: 3.3 },
  collector: { bg: 0x0b0908, keyColor: 0xe6b86a, rimColor: 0xfbf6eb, intensity: 3.2 },
};

const MATERIAL_BASE_HEX: Record<string, number> = {
  'optical-glass': 0xebf4f8,
  obsidian: 0x0f131a,
  'satin-titanium': 0x9aa3ad,
  'spectral-glass': 0x9bdde8,
  'ivory-ceramic': 0xede6d8,
  'champagne-alloy': 0xc8b28a,
  dragonsteel: 0x454c56,
  'mana-crystal': 0x6acde0,
  'runic-gold': 0xd2a85c,
  dragonscale: 0x2d3238,
  'celestial-stone': 0xe0d9cb,
  dragonheart: 0xc97b32,
  'embossed-leather': 0x132b24,
  'archival-parchment': 0xefede7,
  'gilded-paper': 0xd8b162,
};

export function InteractivePbrStage({
  material,
  lightingRig,
  roughness,
  metalness,
  ior,
  keyAngleDeg,
  geometryPreset = 'specimen',
  channelView = 'composite',
  compact = false,
}: {
  material: MaterialEntry;
  lightingRig: LightingRigId;
  roughness: number;
  metalness: number;
  ior: number;
  keyAngleDeg: number;
  geometryPreset?: 'specimen' | 'orbital-lens';
  channelView?: PbrChannelView;
  compact?: boolean;
}) {
  const plan = useGlassPlan();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [probeInfo, setProbeInfo] = React.useState<{ status: string; frameMs?: number }>({
    status: plan.mode === 'webgl' ? 'initializing' : plan.reason,
  });
  const [probeBlocked, setProbeBlocked] = React.useState(false);
  const [matReady, setMatReady] = React.useState(0);
  const [pbrMapsStatus, setPbrMapsStatus] = React.useState<'scalar-only' | 'loading' | 'active'>('scalar-only');

  const pbrMapsActiveRef = React.useRef(false);
  const loadedChannelsRef = React.useRef<{
    albedo?: ThreeNS.Texture;
    normal?: ThreeNS.Texture;
    roughness?: ThreeNS.Texture;
    metalness?: ThreeNS.Texture;
    ao?: ThreeNS.Texture;
  }>({});
  const threeModRef = React.useRef<typeof ThreeNS | null>(null);
  const rotationRef = React.useRef({ x: 0.22, y: 0.45 });

  const materialParamsRef = React.useRef({
    roughness,
    metalness,
    ior,
    keyAngleDeg,
    lightingRig,
    materialId: material.id,
    transmission: material.optics.transmission,
    thickness: material.optics.thickness,
    channelView,
  });

  materialParamsRef.current = {
    roughness,
    metalness,
    ior,
    keyAngleDeg,
    lightingRig,
    materialId: material.id,
    transmission: material.optics.transmission,
    thickness: material.optics.thickness,
    channelView,
  };

  const sceneObjRef = React.useRef<{
    material?: ThreeNS.MeshPhysicalMaterial;
    coreMesh?: ThreeNS.Mesh;
    outerRing?: ThreeNS.Mesh;
    gimbalRing?: ThreeNS.Mesh;
    key?: ThreeNS.DirectionalLight;
    rim?: ThreeNS.DirectionalLight;
    ringMat?: ThreeNS.MeshStandardMaterial;
    scene?: ThreeNS.Scene;
  }>({});

  const applyChannelView = React.useCallback(
    (mat: ThreeNS.MeshPhysicalMaterial, mode: PbrChannelView, matEntry: MaterialEntry) => {
      const ch = loadedChannelsRef.current;
      const baseHex = MATERIAL_BASE_HEX[matEntry.id] ?? 0x9aa3ad;
      if (mode !== 'composite' && ch[mode]) {
        mat.map = ch[mode] ?? null;
        mat.normalMap = null;
        mat.roughnessMap = null;
        mat.metalnessMap = null;
        mat.aoMap = null;
        mat.roughness = 0.85;
        mat.metalness = 0.0;
        mat.transmission = 0;
        mat.color.setHex(0xffffff);
        mat.needsUpdate = true;
        return;
      }

      const hasMaps = Boolean(ch.albedo);
      mat.map = ch.albedo ?? null;
      mat.normalMap = ch.normal ?? null;
      mat.roughnessMap = ch.roughness ?? null;
      mat.metalnessMap = ch.metalness ?? null;
      mat.aoMap = ch.ao ?? null;
      mat.aoMapIntensity = hasMaps ? 0.85 : 0;
      mat.roughness = hasMaps
        ? Math.min(
            1,
            Math.max(
              0.05,
              materialParamsRef.current.roughness / Math.max(0.05, matEntry.optics.roughness)
            )
          )
        : materialParamsRef.current.roughness;
      mat.metalness =
        hasMaps && matEntry.optics.metalness > 0.02
          ? Math.min(
              1,
              Math.max(
                0,
                materialParamsRef.current.metalness / Math.max(0.05, matEntry.optics.metalness)
              )
            )
          : materialParamsRef.current.metalness;
      mat.ior = materialParamsRef.current.ior;
      mat.transmission = matEntry.optics.transmission;
      mat.thickness = matEntry.optics.thickness;
      mat.color.setHex(hasMaps ? 0xffffff : baseHex);
      mat.attenuationColor.setHex(baseHex);
      mat.iridescence =
        matEntry.id === 'spectral-glass' ? 0.85 : matEntry.optics.transmission > 0.3 ? 0.3 : 0;
      mat.needsUpdate = true;
    },
    []
  );

  // Sync slider, rig, and geometry updates cleanly WITHOUT recreating WebGLRenderer or PMREMGenerator.
  React.useEffect(() => {
    const obj = sceneObjRef.current;
    const THREE = threeModRef.current;
    const rig = RIG_LIGHT_STYLE[lightingRig];

    if (obj.material) {
      applyChannelView(obj.material, channelView, material);
    }

    if (obj.coreMesh && THREE && geometryPreset === 'specimen') {
      const wantsOcta = material.optics.transmission > 0.3;
      const isOcta = obj.coreMesh.geometry.type === 'OctahedronGeometry';
      if (wantsOcta !== isOcta) {
        const oldGeo = obj.coreMesh.geometry;
        obj.coreMesh.geometry = wantsOcta
          ? new THREE.OctahedronGeometry(1.08, 1)
          : new THREE.TorusKnotGeometry(0.74, 0.24, 140, 28);
        oldGeo.dispose();
      }
    }

    if (obj.key) {
      const rad = (keyAngleDeg * Math.PI) / 180;
      obj.key.position.set(Math.cos(rad) * 4.2, 2.8, Math.sin(rad) * 4.2);
      obj.key.color.setHex(rig.keyColor);
      obj.key.intensity = rig.intensity;
    }
    if (obj.rim) obj.rim.color.setHex(rig.rimColor);
    if (obj.ringMat) {
      obj.ringMat.color.setHex(rig.keyColor);
      obj.ringMat.emissive.setHex(rig.keyColor);
    }
    if (obj.scene && THREE) {
      obj.scene.background = new THREE.Color(rig.bg);
    }
  }, [roughness, metalness, ior, keyAngleDeg, lightingRig, material, channelView, geometryPreset, applyChannelView]);

  React.useEffect(() => {
    const host = containerRef.current;
    if (!host) return;
    if (plan.mode !== 'webgl') {
      setProbeInfo({ status: plan.reason });
      return;
    }

    setProbeBlocked(false);

    let disposed = false;
    let rafId = 0;
    let renderer: ThreeNS.WebGLRenderer | null = null;
    let cleanupEvents = () => {};
    let observer: IntersectionObserver | null = null;
    let visible = true;

    (async () => {
      const THREE = await import('three');
      threeModRef.current = THREE;
      if (disposed || !containerRef.current) return;

      const width = host.clientWidth || 640;
      const height = host.clientHeight || (compact ? 360 : 430);
      const rig = RIG_LIGHT_STYLE[materialParamsRef.current.lightingRig];

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(rig.bg);

      const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
      camera.position.set(0, 0.2, geometryPreset === 'orbital-lens' ? 4.4 : 4.1);

      const glRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      glRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      glRenderer.setSize(width, height);
      glRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      glRenderer.toneMappingExposure = 1.25;
      host.innerHTML = '';
      host.appendChild(glRenderer.domElement);
      renderer = glRenderer;

      // Procedural studio softbox environment convolved via PMREMGenerator.
      const envScene = new THREE.Scene();
      const panelSpecs = [
        { pos: [0, 5.5, 0] as const, rot: [Math.PI / 2, 0, 0] as const, size: [10, 10] as const, color: 0xf4f1ea },
        { pos: [5.5, 1.2, 2] as const, rot: [0, -Math.PI / 2, 0] as const, size: [8, 6] as const, color: 0xf4cf8b },
        { pos: [-5.5, 0.8, -1] as const, rot: [0, Math.PI / 2, 0] as const, size: [8, 6] as const, color: 0x8be2f0 },
        { pos: [0, 0.4, -5.5] as const, rot: [0, 0, 0] as const, size: [12, 3.5] as const, color: 0x3a4758 },
      ];
      const envDisposables: Array<{ dispose: () => void }> = [];
      for (const spec of panelSpecs) {
        const panelGeo = new THREE.PlaneGeometry(spec.size[0], spec.size[1]);
        const panelMat = new THREE.MeshBasicMaterial({ color: spec.color, side: THREE.DoubleSide });
        const panel = new THREE.Mesh(panelGeo, panelMat);
        panel.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
        panel.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
        envScene.add(panel);
        envDisposables.push(panelGeo, panelMat);
      }
      const pmrem = new THREE.PMREMGenerator(glRenderer);
      const envRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();
      for (const item of envDisposables) item.dispose();

      const assembly = new THREE.Group();
      scene.add(assembly);

      const coreGeo =
        geometryPreset === 'orbital-lens'
          ? new THREE.OctahedronGeometry(0.92, 2)
          : materialParamsRef.current.transmission > 0.3
            ? new THREE.OctahedronGeometry(1.08, 1)
            : new THREE.TorusKnotGeometry(0.74, 0.24, 140, 28);

      const baseHex = MATERIAL_BASE_HEX[materialParamsRef.current.materialId] ?? 0x9aa3ad;
      const physMaterial = new THREE.MeshPhysicalMaterial({
        color: baseHex,
        roughness: materialParamsRef.current.roughness,
        metalness: materialParamsRef.current.metalness,
        ior: materialParamsRef.current.ior,
        transmission: materialParamsRef.current.transmission,
        thickness: materialParamsRef.current.thickness,
        envMapIntensity: 1.75,
        specularIntensity: 1.0,
        attenuationColor: new THREE.Color(baseHex),
        attenuationDistance: 1.6,
        iridescence:
          materialParamsRef.current.materialId === 'spectral-glass'
            ? 0.85
            : materialParamsRef.current.transmission > 0.3
              ? 0.3
              : 0,
        iridescenceIOR: 1.45,
        clearcoat: materialParamsRef.current.transmission > 0 ? 0.6 : 0.25,
        clearcoatRoughness: 0.1,
      });

      const coreMesh = new THREE.Mesh(coreGeo, physMaterial);
      assembly.add(coreMesh);

      const extraDisposables: Array<{ dispose: () => void }> = [];
      let outerRing: ThreeNS.Mesh | undefined;
      let gimbalRing: ThreeNS.Mesh | undefined;

      if (geometryPreset === 'orbital-lens') {
        const titaniumGeo = new THREE.TorusGeometry(1.34, 0.048, 24, 110);
        const titaniumMat = new THREE.MeshPhysicalMaterial({
          color: 0xa2acb6,
          metalness: 0.94,
          roughness: 0.26,
          envMapIntensity: 1.6,
        });
        outerRing = new THREE.Mesh(titaniumGeo, titaniumMat);
        outerRing.rotation.set(0.55, 0.25, 0);
        assembly.add(outerRing);

        const apertureGeo = new THREE.TorusGeometry(1.12, 0.022, 18, 96);
        const apertureMat = new THREE.MeshPhysicalMaterial({
          color: 0x161c24,
          metalness: 0.15,
          roughness: 0.18,
          clearcoat: 0.8,
        });
        gimbalRing = new THREE.Mesh(apertureGeo, apertureMat);
        gimbalRing.rotation.set(-0.48, 0.65, 0.3);
        assembly.add(gimbalRing);
        extraDisposables.push(titaniumGeo, titaniumMat, apertureGeo, apertureMat);
      }

      const ringGeo = new THREE.TorusGeometry(1.52, 0.012, 16, 96);
      const ringMat = new THREE.MeshStandardMaterial({
        color: rig.keyColor,
        emissive: rig.keyColor,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.8,
      });
      const referenceRing = new THREE.Mesh(ringGeo, ringMat);
      referenceRing.position.set(0, 0, -1.3);
      referenceRing.rotation.set(0.32, -0.22, 0);
      scene.add(referenceRing);

      const ambient = new THREE.AmbientLight(0xffffff, 0.45);
      scene.add(ambient);

      const rad = (materialParamsRef.current.keyAngleDeg * Math.PI) / 180;
      const keyLight = new THREE.DirectionalLight(rig.keyColor, rig.intensity);
      keyLight.position.set(Math.cos(rad) * 4.2, 2.8, Math.sin(rad) * 4.2);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(rig.rimColor, 1.85);
      rimLight.position.set(-3.4, -1.6, -2.2);
      scene.add(rimLight);

      sceneObjRef.current = {
        material: physMaterial,
        coreMesh,
        outerRing,
        gimbalRing,
        key: keyLight,
        rim: rimLight,
        ringMat,
        scene,
      };
      setMatReady((v) => v + 1);

      let dragging = false;
      let lastX = 0;
      let lastY = 0;

      const onDown = (e: PointerEvent) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onMove = (e: PointerEvent) => {
        if (!dragging) return;
        rotationRef.current.y += (e.clientX - lastX) * 0.01;
        rotationRef.current.x += (e.clientY - lastY) * 0.01;
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onUp = () => {
        dragging = false;
      };

      const canvasEl = glRenderer.domElement;
      canvasEl.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);

      const onResize = () => {
        if (!containerRef.current || !renderer) return;
        const w = containerRef.current.clientWidth || 640;
        const h = containerRef.current.clientHeight || (compact ? 360 : 430);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      cleanupEvents = () => {
        canvasEl.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('resize', onResize);
        coreMesh.geometry.dispose();
        physMaterial.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        envRT.dispose();
        for (const d of extraDisposables) d.dispose();
        for (const tex of Object.values(loadedChannelsRef.current)) tex?.dispose();
        loadedChannelsRef.current = {};
        pbrMapsActiveRef.current = false;
      };

      // Honest GPU probe including gl.finish() matching mount-glass.ts
      const glCtx = glRenderer.getContext();
      const samples: number[] = [];
      for (let i = 0; i < 8; i += 1) {
        const t0 = performance.now();
        glRenderer.render(scene, camera);
        glCtx.finish();
        if (i >= 2) samples.push(performance.now() - t0);
      }
      samples.sort((a, b) => a - b);
      const median = samples[Math.floor(samples.length / 2)] ?? 0;
      if (median > 8) {
        cleanupEvents();
        glRenderer.dispose();
        renderer = null;
        setProbeInfo({ status: 'probe-over-budget', frameMs: median });
        setProbeBlocked(true);
        return;
      }
      setProbeInfo({ status: 'webgl', frameMs: median });

      observer = new IntersectionObserver(
        (entries) => {
          visible = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.1 }
      );
      observer.observe(host);

      const animate = () => {
        if (disposed) return;
        if (visible && !document.hidden) {
          if (!dragging) rotationRef.current.y += 0.0038;
          coreMesh.rotation.set(rotationRef.current.x, rotationRef.current.y, 0);
          if (outerRing) {
            outerRing.rotation.y = rotationRef.current.y * 0.45;
            outerRing.rotation.z += 0.0012;
          }
          if (gimbalRing) {
            gimbalRing.rotation.x = rotationRef.current.x * 0.65;
            gimbalRing.rotation.y = -rotationRef.current.y * 0.3;
          }
          glRenderer.render(scene, camera);
        }
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      cleanupEvents();
      renderer?.dispose();
    };
  }, [plan.mode, plan.reason, geometryPreset, compact]);

  // Asynchronously load the 5 synthesized WebP PBR texture maps for mapped materials
  React.useEffect(() => {
    const mat = sceneObjRef.current.material;
    const THREE = threeModRef.current;
    if (!mat || !THREE || plan.mode !== 'webgl' || probeBlocked) return;

    let cancelled = false;
    const disposeLoaded = () => {
      for (const tex of Object.values(loadedChannelsRef.current)) tex?.dispose();
      loadedChannelsRef.current = {};
      pbrMapsActiveRef.current = false;
    };

    if (!material.asset.pbrPackPath) {
      disposeLoaded();
      applyChannelView(mat, 'composite', material);
      setPbrMapsStatus('scalar-only');
      return;
    }

    const baseDir = material.asset.pbrPackPath.replace(/\/pbr-pack\.json$/, '');
    setPbrMapsStatus('loading');
    const loader = new THREE.TextureLoader();

    const loadTex = (url: string, isColor: boolean) =>
      new Promise<ThreeNS.Texture>((resolve, reject) => {
        loader.load(
          url,
          (tex) => {
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(1.5, 1.5);
            tex.channel = 0;
            tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
            tex.needsUpdate = true;
            resolve(tex);
          },
          undefined,
          reject
        );
      });

    Promise.all([
      loadTex(`${baseDir}/albedo.webp`, true),
      loadTex(`${baseDir}/normal.webp`, false),
      loadTex(`${baseDir}/roughness.webp`, false),
      loadTex(`${baseDir}/metalness.webp`, false),
      loadTex(`${baseDir}/ao.webp`, false),
    ])
      .then(([albedo, normal, roughTex, metalTex, ao]) => {
        if (cancelled) {
          for (const t of [albedo, normal, roughTex, metalTex, ao]) t.dispose();
          return;
        }
        disposeLoaded();
        loadedChannelsRef.current = { albedo, normal, roughness: roughTex, metalness: metalTex, ao };
        pbrMapsActiveRef.current = true;
        applyChannelView(mat, materialParamsRef.current.channelView, material);
        setPbrMapsStatus('active');
      })
      .catch(() => {
        if (!cancelled) {
          disposeLoaded();
          applyChannelView(mat, 'composite', material);
          setPbrMapsStatus('scalar-only');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [material, plan.mode, probeBlocked, matReady, applyChannelView]);

  const onStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      rotationRef.current.y -= 0.25;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      rotationRef.current.y += 0.25;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      rotationRef.current.x -= 0.2;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      rotationRef.current.x += 0.2;
    } else if (e.key === 'r' || e.key === 'R') {
      rotationRef.current = { x: 0.22, y: 0.45 };
    }
  };

  if (plan.mode !== 'webgl' || probeBlocked) {
    return (
      <div
        className={cn(
          'relative flex items-end overflow-hidden rounded-lg border border-hairline bg-primary p-5',
          compact ? 'min-h-[320px] md:min-h-[360px]' : 'min-h-[380px] md:min-h-[430px]'
        )}
      >
        <img
          src={material.asset.webSrc ?? '/assets/web/optical-glass.webp'}
          alt={`${material.name} static fallback`}
          width={1152}
          height={864}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="relative z-10 max-w-[540px] rounded-lg border border-hairline bg-glass-opaque p-4">
          <div className="font-mono text-xs text-accent-bright">3D GPU stage gated ({probeInfo.status})</div>
          <p className="mt-1 text-body-sm text-on-surface/80">{material.webBudget.reducedMotionRule}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={onStageKeyDown}
      role="region"
      aria-label={`Interactive 3D PBR stage for ${material.name}. Drag or press arrow keys to orbit, R to reset.`}
      className="relative overflow-hidden rounded-lg border border-hairline bg-primary focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus"
    >
      <div
        ref={containerRef}
        className={cn(
          'w-full cursor-grab active:cursor-grabbing',
          compact ? 'h-[320px] md:h-[360px]' : 'h-[380px] md:h-[430px]'
        )}
      />
      <div aria-live="polite" className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-hairline bg-primary/90 px-3 py-1 font-mono text-xs text-signal">
          Live 3D PBR · {probeInfo.frameMs !== undefined ? `${probeInfo.frameMs.toFixed(2)} ms` : probeInfo.status}
        </span>
        <span className="rounded-full border border-hairline bg-primary/90 px-3 py-1 font-mono text-xs text-accent-bright">
          {pbrMapsStatus === 'active'
            ? channelView === 'composite'
              ? '5 PBR maps active (1024px WebP)'
              : `Solo: ${channelView}.webp`
            : pbrMapsStatus === 'loading'
              ? 'Loading PBR maps...'
              : 'Scalar PBR preset'}
        </span>
        <span className="hidden rounded-full border border-hairline bg-primary/90 px-3 py-1 font-mono text-xs text-on-surface/75 sm:inline-block">
          Drag or arrow keys to orbit
        </span>
      </div>
    </div>
  );
}

function cn(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(' ');
}
