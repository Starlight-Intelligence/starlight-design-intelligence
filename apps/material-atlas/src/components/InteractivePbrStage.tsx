'use client';

import * as React from 'react';
import type * as ThreeNS from 'three';
import type { LightingRigId, MaterialEntry } from '@starlight/materials/catalog';
import { useGlassPlan } from '@starlight/materials/gate';

const RIG_LIGHT_STYLE: Record<
  LightingRigId,
  { bg: number; keyColor: number; rimColor: number; intensity: number }
> = {
  observatory: { bg: 0x070a10, keyColor: 0xf0c87e, rimColor: 0x82d8e6, intensity: 3.1 },
  daylight: { bg: 0x161920, keyColor: 0xfbf6eb, rimColor: 0xcfe7f0, intensity: 2.8 },
  arcane: { bg: 0x080d14, keyColor: 0x82d8e6, rimColor: 0xc9a15c, intensity: 3.3 },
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
}: {
  material: MaterialEntry;
  lightingRig: LightingRigId;
  roughness: number;
  metalness: number;
  ior: number;
  keyAngleDeg: number;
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
  const activeTexturesRef = React.useRef<ThreeNS.Texture[]>([]);
  const threeModRef = React.useRef<typeof ThreeNS | null>(null);

  const materialParamsRef = React.useRef({
    roughness,
    metalness,
    ior,
    keyAngleDeg,
    lightingRig,
    materialId: material.id,
    transmission: material.optics.transmission,
    thickness: material.optics.thickness,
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
  };

  const meshRef = React.useRef<{
    material?: ThreeNS.MeshPhysicalMaterial;
  }>({});
  const lightRef = React.useRef<{
    key?: ThreeNS.DirectionalLight;
    rim?: ThreeNS.DirectionalLight;
    ringMat?: ThreeNS.MeshStandardMaterial;
    scene?: ThreeNS.Scene;
    colorCtor?: typeof ThreeNS.Color;
  }>({});

  // Sync slider updates directly without tearing down the WebGL context.
  React.useEffect(() => {
    const mat = meshRef.current.material;
    const rig = RIG_LIGHT_STYLE[lightingRig];
    if (mat) {
      const hasMaps = pbrMapsActiveRef.current;
      mat.roughness = hasMaps
        ? Math.min(1, Math.max(0.05, roughness / Math.max(0.05, material.optics.roughness)))
        : roughness;
      mat.metalness = hasMaps && material.optics.metalness > 0.02
        ? Math.min(1, Math.max(0, metalness / Math.max(0.05, material.optics.metalness)))
        : metalness;
      mat.ior = ior;
      mat.transmission = material.optics.transmission;
      mat.thickness = material.optics.thickness;
      const baseHex = MATERIAL_BASE_HEX[material.id] ?? 0x9aa3ad;
      mat.color.setHex(hasMaps ? 0xffffff : baseHex);
      mat.attenuationColor.setHex(baseHex);
      mat.iridescence =
        material.id === 'spectral-glass' ? 0.85 : material.optics.transmission > 0.3 ? 0.3 : 0;
      mat.needsUpdate = true;
    }
    if (lightRef.current.key) {
      const rad = (keyAngleDeg * Math.PI) / 180;
      lightRef.current.key.position.set(Math.cos(rad) * 4.2, 2.8, Math.sin(rad) * 4.2);
      lightRef.current.key.color.setHex(rig.keyColor);
      lightRef.current.key.intensity = rig.intensity;
    }
    if (lightRef.current.rim) {
      lightRef.current.rim.color.setHex(rig.rimColor);
    }
    if (lightRef.current.ringMat) {
      lightRef.current.ringMat.color.setHex(rig.keyColor);
      lightRef.current.ringMat.emissive.setHex(rig.keyColor);
    }
    if (lightRef.current.scene && lightRef.current.colorCtor) {
      lightRef.current.scene.background = new lightRef.current.colorCtor(rig.bg);
    }
  }, [roughness, metalness, ior, keyAngleDeg, lightingRig, material]);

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
      const height = host.clientHeight || 400;
      const rig = RIG_LIGHT_STYLE[materialParamsRef.current.lightingRig];

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(rig.bg);

      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
      camera.position.set(0, 0.25, 4.1);

      const glRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      glRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      glRenderer.setSize(width, height);
      glRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      glRenderer.toneMappingExposure = 1.25;
      host.innerHTML = '';
      host.appendChild(glRenderer.domElement);
      renderer = glRenderer;

      // Build a local procedural softbox studio environment so optical glass and
      // brushed alloys catch realistic highlights without external HDRI fetches.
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

      const geometry =
        material.optics.transmission > 0.3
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
        envMapIntensity: 1.65,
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
        clearcoat: materialParamsRef.current.transmission > 0 ? 0.55 : 0.25,
        clearcoatRoughness: 0.12,
      });

      const specimen = new THREE.Mesh(geometry, physMaterial);
      scene.add(specimen);
      meshRef.current.material = physMaterial;
      setMatReady((v) => v + 1);

      // Subtle reference ring behind the specimen gives transmissive glass crisp caustic refraction.
      const ringGeo = new THREE.TorusGeometry(1.48, 0.014, 16, 96);
      const ringMat = new THREE.MeshStandardMaterial({
        color: rig.keyColor,
        emissive: rig.keyColor,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.8,
      });
      const referenceRing = new THREE.Mesh(ringGeo, ringMat);
      referenceRing.position.set(0, 0, -1.25);
      referenceRing.rotation.set(0.32, -0.22, 0);
      scene.add(referenceRing);

      const ambient = new THREE.AmbientLight(0xffffff, 0.45);
      scene.add(ambient);

      const rad = (materialParamsRef.current.keyAngleDeg * Math.PI) / 180;
      const keyLight = new THREE.DirectionalLight(rig.keyColor, rig.intensity);
      keyLight.position.set(Math.cos(rad) * 4.2, 2.8, Math.sin(rad) * 4.2);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(rig.rimColor, 1.8);
      rimLight.position.set(-3.4, -1.6, -2.2);
      scene.add(rimLight);

      lightRef.current = { key: keyLight, rim: rimLight, ringMat, scene, colorCtor: THREE.Color };

      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let rotY = 0.45;
      let rotX = 0.22;

      const onDown = (e: PointerEvent) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onMove = (e: PointerEvent) => {
        if (!dragging) return;
        rotY += (e.clientX - lastX) * 0.01;
        rotX += (e.clientY - lastY) * 0.01;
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
        const h = containerRef.current.clientHeight || 400;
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
        geometry.dispose();
        physMaterial.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        envRT.dispose();
        for (const tex of activeTexturesRef.current) tex.dispose();
        activeTexturesRef.current = [];
        pbrMapsActiveRef.current = false;
      };

      const samples: number[] = [];
      for (let i = 0; i < 6; i += 1) {
        const t0 = performance.now();
        glRenderer.render(scene, camera);
        samples.push(performance.now() - t0);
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
          if (!dragging) rotY += 0.0045;
          specimen.rotation.set(rotX, rotY, 0);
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
  }, [plan.mode, plan.reason, material.optics.transmission]);

  // Asynchronously load & swap the 5 synthesized WebP PBR texture maps when a pack is present.
  React.useEffect(() => {
    const mat = meshRef.current.material;
    const THREE = threeModRef.current;
    if (!mat || !THREE || plan.mode !== 'webgl' || probeBlocked) return;

    let cancelled = false;
    const clearMaps = () => {
      mat.map = null;
      mat.normalMap = null;
      mat.roughnessMap = null;
      mat.metalnessMap = null;
      mat.aoMap = null;
      mat.aoMapIntensity = 0;
      for (const tex of activeTexturesRef.current) tex.dispose();
      activeTexturesRef.current = [];
      pbrMapsActiveRef.current = false;
      mat.color.setHex(MATERIAL_BASE_HEX[material.id] ?? 0x9aa3ad);
      mat.roughness = materialParamsRef.current.roughness;
      mat.metalness = materialParamsRef.current.metalness;
      mat.needsUpdate = true;
    };

    if (!material.asset.pbrPackPath) {
      clearMaps();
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
      .then((textures) => {
        if (cancelled) {
          for (const t of textures) t.dispose();
          return;
        }
        const [albedo, normal, rough, metal, ao] = textures;
        for (const oldTex of activeTexturesRef.current) oldTex.dispose();
        activeTexturesRef.current = textures;
        mat.map = albedo;
        mat.normalMap = normal;
        mat.normalScale.set(1.15, 1.15);
        mat.roughnessMap = rough;
        mat.metalnessMap = metal;
        mat.aoMap = ao;
        mat.aoMapIntensity = 0.85;
        mat.color.setHex(0xffffff);
        pbrMapsActiveRef.current = true;
        mat.roughness = Math.min(
          1,
          Math.max(0.05, materialParamsRef.current.roughness / Math.max(0.05, material.optics.roughness))
        );
        mat.metalness =
          material.optics.metalness > 0.02
            ? Math.min(
                1,
                Math.max(0, materialParamsRef.current.metalness / Math.max(0.05, material.optics.metalness))
              )
            : materialParamsRef.current.metalness;
        mat.needsUpdate = true;
        setPbrMapsStatus('active');
      })
      .catch(() => {
        if (!cancelled) {
          clearMaps();
          setPbrMapsStatus('scalar-only');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [material.id, material.asset.pbrPackPath, material.optics.metalness, material.optics.roughness, plan.mode, probeBlocked, matReady]);

  if (plan.mode !== 'webgl' || probeBlocked) {
    return (
      <div className="relative flex min-h-[380px] items-end overflow-hidden rounded-lg border border-hairline bg-primary p-5 md:min-h-[430px]">
        <img
          src={material.asset.webSrc ?? '/assets/web/optical-glass.webp'}
          alt={`${material.name} static fallback`}
          width={1152}
          height={864}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="relative z-10 max-w-[540px] rounded-lg border border-hairline bg-glass-opaque p-5">
          <div className="font-mono text-xs text-accent-bright">3D GPU stage gated ({probeInfo.status})</div>
          <h2 className="mt-1 text-headline-md font-semibold">{material.name}</h2>
          <p className="mt-2 text-body-sm text-on-surface/80">{material.webBudget.reducedMotionRule}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-lg border border-hairline bg-primary">
      <div
        ref={containerRef}
        className="h-[380px] w-full cursor-grab active:cursor-grabbing md:h-[430px]"
        aria-label={`Interactive 3D PBR specimen for ${material.name}. Drag to rotate.`}
      />
      <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-hairline bg-primary/85 px-3 py-1 font-mono text-xs text-signal">
          Live 3D PBR · {probeInfo.frameMs !== undefined ? `${probeInfo.frameMs.toFixed(2)} ms` : probeInfo.status}
        </span>
        <span className="rounded-full border border-hairline bg-primary/85 px-3 py-1 font-mono text-xs text-accent-bright">
          {pbrMapsStatus === 'active'
            ? '5 PBR maps active (1024px WebP)'
            : pbrMapsStatus === 'loading'
              ? 'Loading PBR maps...'
              : 'Scalar PBR preset'}
        </span>
        <span className="rounded-full border border-hairline bg-primary/85 px-3 py-1 font-mono text-xs text-on-surface/80">
          Drag mesh to orbit
        </span>
      </div>
    </div>
  );
}
