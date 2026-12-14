'use client';

import * as React from 'react';
import {
  Check,
  Copy,
  Layers,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  KNOWLEDGE_CLUSTERS,
  SHOWROOM_EDGE_COUNT,
  SHOWROOM_NODES,
  VISUALIZATION_MODES,
  type DeployTargetId,
  type KnowledgeDomainId,
  type KnowledgeNode,
  type VisualizationModeId,
} from '../data/showroom-knowledgebase.ts';
import { LiquidHeroCanvas } from './LiquidHeroCanvas.tsx';

type LiquidPaletteId = 'steel' | 'champagne' | 'arcanea';

const LIQUID_PALETTES: Record<
  LiquidPaletteId,
  { label: string; tints: [string, string, string] }
> = {
  steel: { label: 'Steel Sapphire', tints: ['#1c3c6e', '#a7b3c4', '#c8b993'] },
  champagne: { label: 'Champagne Gold', tints: ['#5b4623', '#c8b993', '#e6e4df'] },
  arcanea: { label: 'Arcane Mana', tints: ['#12264f', '#3ea6c4', '#c59b52'] },
};

const CLUSTER_BY_ID = new Map(KNOWLEDGE_CLUSTERS.map((c) => [c.id, c]));

/* ============================================================================
 * Mode 1: Constellation (60fps HiDPI Canvas2D Graph with Focus Dimming)
 * ========================================================================== */
function ConstellationCanvas({
  nodes,
  selectedNode,
  onSelectNode,
  activeDomain,
  zoom,
  resetTick,
}: {
  nodes: readonly KnowledgeNode[];
  selectedNode: KnowledgeNode;
  onSelectNode: (node: KnowledgeNode) => void;
  activeDomain: KnowledgeDomainId | 'all';
  zoom: number;
  resetTick: number;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const hoveredRef = React.useRef<string | null>(null);
  const panRef = React.useRef({ x: 0, y: 0 });
  const dragRef = React.useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });

  React.useEffect(() => {
    panRef.current = { x: 0, y: 0 };
  }, [resetTick]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mq.matches;
    const onMq = () => {
      reduced = mq.matches;
    };
    mq.addEventListener('change', onMq);

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    let rafId = 0;
    let visible = true;

    const toScreen = (n: KnowledgeNode, w: number, h: number) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rawX = n.x * w;
      const rawY = n.y * h;
      return {
        sx: cx + (rawX - cx) * zoom + panRef.current.x,
        sy: cy + (rawY - cy) * zoom + panRef.current.y,
      };
    };

    const draw = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.round(rect.width));
      const h = Math.max(300, Math.round(rect.height));

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle atmospheric halos around each cluster center
      for (const c of KNOWLEDGE_CLUSTERS) {
        if (activeDomain !== 'all' && activeDomain !== c.id) continue;
        const gx = w * 0.5 + (c.anchorX * w - w * 0.5) * zoom + panRef.current.x;
        const gy = h * 0.5 + (c.anchorY * h - h * 0.5) * zoom + panRef.current.y;
        const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, Math.min(w, h) * 0.22 * zoom);
        grad.addColorStop(0, `${c.accentHex}1f`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, Math.min(w, h) * 0.22 * zoom, 0, Math.PI * 2);
        ctx.fill();
      }

      const focusId = hoveredRef.current ?? selectedNode.id;
      const focusNode = nodeMap.get(focusId);
      const tSec = reduced ? 0 : time * 0.0007;

      // Draw edges cleanly with focus highlighting
      const drawnEdges = new Set<string>();
      for (const a of nodes) {
        if (activeDomain !== 'all' && a.domain !== activeDomain) continue;
        const posA = toScreen(a, w, h);
        for (const bId of a.connections) {
          const b = nodeMap.get(bId);
          if (!b) continue;
          if (activeDomain !== 'all' && b.domain !== activeDomain) continue;
          const key = a.id < b.id ? `${a.id}:${b.id}` : `${b.id}:${a.id}`;
          if (drawnEdges.has(key)) continue;
          drawnEdges.add(key);

          const posB = toScreen(b, w, h);
          const isHot =
            focusNode &&
            (a.id === focusNode.id ||
              b.id === focusNode.id ||
              (focusNode.connections.includes(a.id) && focusNode.connections.includes(b.id)));

          ctx.strokeStyle = isHot
            ? 'rgba(200, 185, 147, 0.58)'
            : focusNode
              ? 'rgba(167, 179, 196, 0.08)'
              : 'rgba(167, 179, 196, 0.16)';
          ctx.lineWidth = isHot ? 1.35 : 0.75;
          ctx.beginPath();
          ctx.moveTo(posA.sx, posA.sy);
          ctx.lineTo(posB.sx, posB.sy);
          ctx.stroke();

          // Signal packet pulse along active connections
          if (isHot && !reduced) {
            const pT = (tSec * 0.75 + (a.x + b.y)) % 1;
            const px = posA.sx + (posB.sx - posA.sx) * pT;
            const py = posA.sy + (posB.sy - posA.sy) * pT;
            ctx.fillStyle = '#e6e4df';
            ctx.beginPath();
            ctx.arc(px, py, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw nodes with gentle orbital breath and collect label candidates
      const labelCandidates: Array<{
        nx: number;
        ny: number;
        radius: number;
        label: string;
        priority: number;
        isSelected: boolean;
      }> = [];

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]!;
        if (activeDomain !== 'all' && n.domain !== activeDomain) continue;
        const cluster = CLUSTER_BY_ID.get(n.domain);
        const pos = toScreen(n, w, h);
        const driftX = reduced ? 0 : Math.cos(tSec * 1.4 + i) * 1.8;
        const driftY = reduced ? 0 : Math.sin(tSec * 1.1 + i * 0.7) * 1.8;
        const nx = pos.sx + driftX;
        const ny = pos.sy + driftY;

        const isSelected = n.id === selectedNode.id;
        const isHovered = n.id === hoveredRef.current;
        const isNeighbor = focusNode?.connections.includes(n.id) ?? false;
        const radius = (n.weight === 3 ? 5.2 : n.weight === 2 ? 3.8 : 2.8) + (isSelected ? 2 : 0);

        ctx.globalAlpha = !focusNode || isSelected || isHovered || isNeighbor ? 1 : 0.34;
        ctx.fillStyle = isSelected ? '#ffffff' : cluster?.accentHex ?? '#a7b3c4';
        ctx.beginPath();
        ctx.arc(nx, ny, radius, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected || isHovered) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(nx, ny, radius + 5, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (isSelected || isHovered || n.weight === 3 || (zoom >= 1.25 && isNeighbor)) {
          const priority = isSelected ? 4 : isHovered ? 3 : isNeighbor ? 2 : 1;
          labelCandidates.push({ nx, ny, radius, label: n.label, priority, isSelected });
        }
      }

      // 2D bounding-box occlusion guard so labels never collide across desktop or mobile
      labelCandidates.sort((a, b) => b.priority - a.priority);
      const placedBoxes: Array<[number, number, number, number]> = [];
      const maxLabels = w < 540 ? 4 : 12;
      let drawnLabels = 0;

      ctx.save();
      ctx.font = '500 11px ui-sans-serif, system-ui, sans-serif';
      for (const item of labelCandidates) {
        if (drawnLabels >= maxLabels) break;
        if (item.ny > h - 115 && item.nx < 360) continue;
        const alignRight = item.nx > w - 135;
        const textW = ctx.measureText(item.label).width;
        const padX = item.radius + 7;
        const x1 = alignRight ? item.nx - padX - textW - 4 : item.nx + padX - 4;
        const x2 = alignRight ? item.nx - padX + 4 : item.nx + padX + textW + 4;
        const y1 = item.ny - 10;
        const y2 = item.ny + 9;
        if (x1 < 8 || x2 > w - 8 || y1 < 12 || y2 > h - 12) continue;

        const collides = placedBoxes.some(
          ([bx1, by1, bx2, by2]) => !(x2 < bx1 || x1 > bx2 || y2 < by1 || y1 > by2)
        );
        if (collides && !item.isSelected) continue;

        placedBoxes.push([x1, y1, x2, y2]);
        drawnLabels++;
        ctx.globalAlpha = 1;
        ctx.textAlign = alignRight ? 'right' : 'left';
        ctx.fillStyle = item.isSelected ? '#ffffff' : 'rgba(230, 228, 223, 0.88)';
        ctx.fillText(
          item.label,
          alignRight ? item.nx - item.radius - 6 : item.nx + item.radius + 6,
          item.ny + 3.5
        );
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      if (!reduced && visible) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const hitTest = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const w = rect.width;
      const h = rect.height;
      let best: KnowledgeNode | null = null;
      let bestDist = 18;
      for (const n of nodes) {
        if (activeDomain !== 'all' && n.domain !== activeDomain) continue;
        const pos = toScreen(n, w, h);
        const d = Math.hypot(pos.sx - x, pos.sy - y);
        if (d < bestDist) {
          best = n;
          bestDist = d;
        }
      }
      return best;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current = { active: true, x: e.clientX, y: e.clientY, moved: false };
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        if (Math.hypot(dx, dy) > 3) dragRef.current.moved = true;
        panRef.current = { x: panRef.current.x + dx, y: panRef.current.y + dy };
        dragRef.current.x = e.clientX;
        dragRef.current.y = e.clientY;
        if (reduced) rafId = requestAnimationFrame(draw);
        return;
      }
      const hit = hitTest(e.clientX, e.clientY);
      hoveredRef.current = hit ? hit.id : null;
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      if (reduced) rafId = requestAnimationFrame(draw);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!dragRef.current.moved) {
        const hit = hitTest(e.clientX, e.clientY);
        if (hit) onSelectNode(hit);
      }
      dragRef.current.active = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !rafId) {
          rafId = requestAnimationFrame(draw);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      mq.removeEventListener('change', onMq);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
    };
  }, [nodes, selectedNode.id, activeDomain, zoom, onSelectNode]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 72-node knowledge constellation graph"
      className="size-full touch-none select-none"
    />
  );
}

/* ============================================================================
 * Mode 2: Spatial Canvas (Heptabase / Cosmos Draggable Cards + SVG Cables)
 * ========================================================================== */
function SpatialCanvasBoard({
  selectedDomain,
  onSelectDomain,
  zoom,
  resetTick,
}: {
  selectedDomain: KnowledgeDomainId;
  onSelectDomain: (id: KnowledgeDomainId) => void;
  zoom: number;
  resetTick: number;
}) {
  const initialOffsets = React.useMemo(
    () =>
      Object.fromEntries(
        KNOWLEDGE_CLUSTERS.map((c, idx) => [
          c.id,
          { x: (idx % 3) * 280 + 48, y: Math.floor(idx / 3) * 224 + 72 },
        ])
      ) as Record<KnowledgeDomainId, { x: number; y: number }>,
    []
  );

  const [positions, setPositions] = React.useState(initialOffsets);
  const [draggingId, setDraggingId] = React.useState<KnowledgeDomainId | null>(null);
  const dragStartRef = React.useRef({ clientX: 0, clientY: 0, origX: 0, origY: 0 });

  React.useEffect(() => {
    setPositions(initialOffsets);
  }, [initialOffsets, resetTick]);

  const edges: Array<[KnowledgeDomainId, KnowledgeDomainId]> = [
    ['optical', 'palace'],
    ['palace', 'arcanea'],
    ['optical', 'liquid'],
    ['liquid', 'agent-canvas'],
    ['agent-canvas', 'editorial'],
    ['arcanea', 'editorial'],
  ];

  const handleCardPointerDown = (id: KnowledgeDomainId, e: React.PointerEvent) => {
    e.stopPropagation();
    setDraggingId(id);
    onSelectDomain(id);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      origX: positions[id].x,
      origY: positions[id].y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleBoardPointerMove = (e: React.PointerEvent) => {
    if (!draggingId) return;
    const dx = (e.clientX - dragStartRef.current.clientX) / zoom;
    const dy = (e.clientY - dragStartRef.current.clientY) / zoom;
    setPositions((prev) => ({
      ...prev,
      [draggingId]: {
        x: Math.max(16, Math.min(720, Math.round(dragStartRef.current.origX + dx))),
        y: Math.max(16, Math.min(340, Math.round(dragStartRef.current.origY + dy))),
      },
    }));
  };

  return (
    <div
      className="relative size-full overflow-auto select-none bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.08)_1px,transparent_0)] [background-size:24px_24px]"
      onPointerMove={handleBoardPointerMove}
      onPointerUp={() => setDraggingId(null)}
    >
      <div
        className="relative h-[520px] w-[960px] origin-top-left transition-transform duration-150"
        style={{ transform: `scale(${zoom})` }}
      >
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
          {edges.map(([fromId, toId]) => {
            const a = positions[fromId];
            const b = positions[toId];
            const x1 = a.x + 120;
            const y1 = a.y + 88;
            const x2 = b.x + 120;
            const y2 = b.y + 88;
            const cx1 = x1 + (x2 - x1) * 0.45;
            const cx2 = x2 - (x2 - x1) * 0.45;
            const active = selectedDomain === fromId || selectedDomain === toId;
            return (
              <path
                key={`${fromId}-${toId}`}
                d={`M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={active ? 'rgba(200, 185, 147, 0.72)' : 'rgba(167, 179, 196, 0.24)'}
                strokeWidth={active ? 1.8 : 1.1}
              />
            );
          })}
        </svg>

        {KNOWLEDGE_CLUSTERS.map((cluster) => {
          const pos = positions[cluster.id];
          const isActive = selectedDomain === cluster.id;
          const nodeCount = SHOWROOM_NODES.filter((n) => n.domain === cluster.id).length;
          return (
            <div
              key={cluster.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDomain(cluster.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDomain(cluster.id);
                }
              }}
              onPointerDown={(e) => handleCardPointerDown(cluster.id, e)}
              style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
              className={
                isActive
                  ? 'absolute top-0 left-0 w-[238px] cursor-grab overflow-hidden rounded-xl border border-accent-bright bg-glass-opaque shadow-lg active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
                  : 'absolute top-0 left-0 w-[238px] cursor-grab overflow-hidden rounded-xl border border-hairline bg-primary/95 transition-[border-color] hover:border-highlight active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
              }
            >
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-hairline">
                <img
                  src={cluster.thumbnail}
                  alt={cluster.name}
                  width={320}
                  height={180}
                  draggable={false}
                  className="size-full object-cover"
                />
              </div>
              <div className="space-y-1 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm font-semibold text-on-surface">{cluster.name}</span>
                  <span className="font-mono text-[10px] text-signal">{nodeCount} nodes</span>
                </div>
                <p className="text-xs text-on-surface/65">{cluster.tagline}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * Mode 3: 3D Mind Palace (Procedural Studio-Lit WebGL Monoliths + Gimbals)
 * ========================================================================== */
function ProceduralPalaceStage({
  selectedDomain,
  onSelectDomain,
}: {
  selectedDomain: KnowledgeDomainId;
  onSelectDomain: (id: KnowledgeDomainId) => void;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [fallbackReason, setFallbackReason] = React.useState<string | null>(null);
  const yawRef = React.useRef(0.35);

  React.useEffect(() => {
    const idx = KNOWLEDGE_CLUSTERS.findIndex((c) => c.id === selectedDomain);
    if (idx >= 0) {
      yawRef.current = (idx / KNOWLEDGE_CLUSTERS.length) * Math.PI * 2;
    }
  }, [selectedDomain]);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.innerWidth < 900 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFallbackReason('Static WebP specimen shown on compact viewport or reduced-motion.');
      return;
    }

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | undefined;

    (async () => {
      try {
        const THREE = await import('three');
        const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
        if (disposed || !host) return;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(host.clientWidth || 960, host.clientHeight || 560);
        renderer.domElement.className = 'size-full cursor-grab active:cursor-grabbing';
        host.replaceChildren(renderer.domElement);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

        const scene = new THREE.Scene();
        scene.environment = envTex;

        const camera = new THREE.PerspectiveCamera(
          38,
          (host.clientWidth || 960) / (host.clientHeight || 560),
          0.1,
          100
        );
        camera.position.set(0, 2.35, 8.8);
        camera.lookAt(0, 0.25, 0);

        const keyLight = new THREE.DirectionalLight(0xf6ecd8, 1.9);
        keyLight.position.set(4, 6, 5);
        scene.add(keyLight);

        const rimLight = new THREE.PointLight(0x67d6ff, 2.6, 18);
        rimLight.position.set(-4.5, 2.5, -3);
        scene.add(rimLight);

        const floorGeo = new THREE.CylinderGeometry(4.2, 4.2, 0.06, 64);
        const floorMat = new THREE.MeshStandardMaterial({
          color: 0x0b0c10,
          roughness: 0.24,
          metalness: 0.72,
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.position.y = -1.25;
        scene.add(floor);

        // Outer concentric orbital gimbals (champagne + steel)
        const gimbalA = new THREE.Mesh(
          new THREE.TorusGeometry(3.45, 0.022, 16, 120),
          new THREE.MeshStandardMaterial({ color: 0xc8b993, roughness: 0.22, metalness: 0.92 })
        );
        gimbalA.rotation.x = Math.PI * 0.44;
        scene.add(gimbalA);

        const gimbalB = new THREE.Mesh(
          new THREE.TorusGeometry(2.65, 0.016, 16, 96),
          new THREE.MeshStandardMaterial({ color: 0xa7b3c4, roughness: 0.26, metalness: 0.88 })
        );
        gimbalB.rotation.x = -Math.PI * 0.32;
        gimbalB.rotation.y = Math.PI * 0.22;
        scene.add(gimbalB);

        // Central optical crystal core
        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.92, 1),
          new THREE.MeshPhysicalMaterial({
            color: 0xdbe8ff,
            roughness: 0.04,
            metalness: 0.02,
            transmission: 0.92,
            ior: 1.52,
            thickness: 1.4,
            clearcoat: 1,
          })
        );
        core.position.y = 0.25;
        scene.add(core);

        // 6 orbiting domain glass monoliths
        const group = new THREE.Group();
        const monolithMat = new THREE.MeshPhysicalMaterial({
          color: 0xc9d7ea,
          roughness: 0.08,
          metalness: 0.08,
          transmission: 0.84,
          ior: 1.48,
          thickness: 0.8,
          clearcoat: 0.9,
        });
        const plinthGeo = new THREE.BoxGeometry(0.68, 1.48, 0.26);
        const monoliths: Array<{ id: KnowledgeDomainId; mesh: InstanceType<typeof THREE.Mesh> }> = [];
        KNOWLEDGE_CLUSTERS.forEach((cluster, idx) => {
          const theta = (idx / KNOWLEDGE_CLUSTERS.length) * Math.PI * 2;
          const m = new THREE.Mesh(plinthGeo, monolithMat.clone());
          m.material.color.set(cluster.accentHex);
          m.position.set(Math.cos(theta) * 2.55, 0.12, Math.sin(theta) * 2.55);
          m.lookAt(0, 0.12, 0);
          group.add(m);
          monoliths.push({ id: cluster.id, mesh: m });
        });
        scene.add(group);

        let dragging = false;
        let lastX = 0;
        const onDown = (e: PointerEvent) => {
          dragging = true;
          lastX = e.clientX;
        };
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          yawRef.current += (e.clientX - lastX) * 0.008;
          lastX = e.clientX;
        };
        const onUp = () => {
          dragging = false;
        };
        renderer.domElement.addEventListener('pointerdown', onDown);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);

        const onResize = () => {
          if (!host) return;
          const w = host.clientWidth || 960;
          const h = host.clientHeight || 560;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener('resize', onResize);

        let currentYaw = yawRef.current;
        const tick = (t: number) => {
          if (disposed) return;
          yawRef.current += dragging ? 0 : 0.0018;
          currentYaw += (yawRef.current - currentYaw) * 0.08;
          group.rotation.y = currentYaw;
          core.rotation.y = -t * 0.00035;
          gimbalA.rotation.z = t * 0.00022;
          gimbalB.rotation.z = -t * 0.00018;
          monoliths.forEach((item, i) => {
            item.mesh.position.y = 0.14 + Math.sin(t * 0.0014 + i) * 0.09;
          });
          renderer.render(scene, camera);
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);

        cleanupFn = () => {
          cancelAnimationFrame(rafId);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('resize', onResize);
          envTex.dispose();
          pmrem.dispose();
          renderer.dispose();
        };
      } catch {
        setFallbackReason('WebGL unavailable in this context; showing static glass stage.');
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupFn?.();
    };
  }, []);

  if (fallbackReason) {
    return (
      <div className="relative flex size-full flex-col items-center justify-center p-6 text-center">
        <img
          src="/assets/web/object-orbital-prism.webp"
          alt="Optical Mind Palace crystalline prism sculpture"
          width={960}
          height={540}
          className="max-h-[380px] w-auto rounded-xl border border-hairline object-cover opacity-85"
        />
        <p className="mt-3 font-mono text-xs text-on-surface/65">{fallbackReason}</p>
      </div>
    );
  }

  return (
    <div className="relative size-full">
      <div ref={hostRef} className="size-full" aria-label="Interactive 3D optical palace" />
      <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-1.5">
        {KNOWLEDGE_CLUSTERS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelectDomain(c.id)}
            className={
              selectedDomain === c.id
                ? 'pointer-events-auto min-h-9 rounded-full border border-accent-bright bg-primary/90 px-3 font-mono text-[11px] text-accent-bright'
                : 'pointer-events-auto min-h-9 rounded-full border border-hairline bg-primary/70 px-3 font-mono text-[11px] text-on-surface/75 hover:text-on-surface'
            }
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * Main 6-Mode Knowledgebase Visualization Showroom Stage
 * ========================================================================== */
export function ShowroomStage() {
  const [modeId, setModeId] = React.useState<VisualizationModeId>('constellation');
  const [domainFilter, setDomainFilter] = React.useState<KnowledgeDomainId | 'all'>('all');
  const [selectedDomain, setSelectedDomain] = React.useState<KnowledgeDomainId>('optical');
  const [selectedNode, setSelectedNode] = React.useState<KnowledgeNode>(SHOWROOM_NODES[0]!);
  const [zoom, setZoom] = React.useState(1);
  const [resetTick, setResetTick] = React.useState(0);
  const [liquidPalette, setLiquidPalette] = React.useState<LiquidPaletteId>('steel');
  const [editorialIndex, setEditorialIndex] = React.useState(0);
  const [deployTarget, setDeployTarget] = React.useState<DeployTargetId>('cloudflare');
  const [liveFps, setLiveFps] = React.useState<number>(60);
  const [liveFrameMs, setLiveFrameMs] = React.useState<number>(1.2);
  const [copiedCmd, setCopiedCmd] = React.useState(false);

  const stageRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const activeMode =
    VISUALIZATION_MODES.find((m) => m.id === modeId) ?? VISUALIZATION_MODES[0]!;
  const activeDeploy = activeMode.targets[deployTarget];

  // Real live rAF cadence sampling while stage is intersecting viewport
  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let rafId = 0;
    let visible = true;
    let frames = 0;
    let lastBucket = performance.now();
    let prevTs = lastBucket;
    let sumWorkMs = 0;

    const tick = (now: number) => {
      const dt = now - prevTs;
      prevTs = now;
      frames++;
      if (dt > 0 && dt < 200) {
        sumWorkMs += dt;
      }
      if (now - lastBucket >= 750 && frames > 0) {
        const elapsed = now - lastBucket;
        setLiveFps(Math.min(120, Math.round((frames * 1000) / elapsed)));
        setLiveFrameMs(Number((sumWorkMs / frames).toFixed(1)));
        frames = 0;
        sumWorkMs = 0;
        lastBucket = now;
      }
      if (visible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !rafId) {
          prevTs = performance.now();
          lastBucket = prevTs;
          rafId = requestAnimationFrame(tick);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [modeId]);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(activeDeploy.command);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  const editorialPlates = [
    {
      title: 'Crown Glass Refraction',
      spec: 'IOR 1.52 · Chromatic caustic beam · Optical Studio',
      image: '/assets/web/optical-glass.webp',
    },
    {
      title: 'Forged Damascus Steel',
      spec: 'IOR 2.40 · Folded alloy normal + AO maps · Arcanea',
      image: '/assets/web/dragonsteel.webp',
    },
    {
      title: 'Collector Calfskin Binding',
      spec: 'Blind-debossed leather + gold leaf · Dragonhearts',
      image: '/assets/web/hero-dragonhearts-edition.webp',
    },
    {
      title: 'Citadel Reservoir Portal',
      spec: 'Deep twilight basalt & crystalline mana · Arcanea',
      image: '/assets/web/hero-arcanea-portal.webp',
    },
  ];
  const activePlate = editorialPlates[editorialIndex] ?? editorialPlates[0]!;

  return (
    <section
      id="showroom-stage"
      ref={stageRef}
      aria-label="Live knowledgebase visualization showroom"
      className="mx-auto max-w-[1280px] space-y-5 px-4 py-12 md:px-8 md:py-16"
    >
      {/* Compact Header & 6-Mode Switcher */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[500px] space-y-1">
          <p className="font-mono text-xs text-signal">
            Live Knowledgebase Showroom · {SHOWROOM_NODES.length} nodes · {SHOWROOM_EDGE_COUNT} edges
          </p>
          <h2 className="text-headline-lg font-semibold tracking-headline-lg text-on-surface">
            Switch the visual engine. Keep the same truth.
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Visualization modes"
          className="flex max-w-full shrink-0 flex-wrap gap-1 rounded-2xl border border-hairline bg-glass-opaque p-1.5 sm:flex-nowrap sm:overflow-x-auto lg:overflow-visible"
        >
          {VISUALIZATION_MODES.map((m, tabIdx) => {
            const active = m.id === modeId;
            return (
              <button
                key={m.id}
                ref={(el) => {
                  tabRefs.current[tabIdx] = el;
                }}
                id={`showroom-tab-${m.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="showroom-tabpanel"
                tabIndex={active ? 0 : -1}
                onKeyDown={(e) => {
                  let nextIdx = -1;
                  if (e.key === 'ArrowRight') nextIdx = (tabIdx + 1) % VISUALIZATION_MODES.length;
                  else if (e.key === 'ArrowLeft')
                    nextIdx = (tabIdx - 1 + VISUALIZATION_MODES.length) % VISUALIZATION_MODES.length;
                  else if (e.key === 'Home') nextIdx = 0;
                  else if (e.key === 'End') nextIdx = VISUALIZATION_MODES.length - 1;
                  if (nextIdx >= 0) {
                    e.preventDefault();
                    const nextMode = VISUALIZATION_MODES[nextIdx]!;
                    setModeId(nextMode.id);
                    setZoom(1);
                    tabRefs.current[nextIdx]?.focus();
                  }
                }}
                onClick={() => {
                  setModeId(m.id);
                  setZoom(1);
                }}
                className={
                  active
                    ? 'min-h-11 shrink-0 whitespace-nowrap rounded-xl bg-on-surface px-3 text-xs font-semibold text-primary transition-colors md:min-h-9'
                    : 'min-h-11 shrink-0 whitespace-nowrap rounded-xl px-3 text-xs text-on-surface/70 transition-colors hover:text-on-surface md:min-h-9'
                }
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Edge-to-Edge Interactive Stage */}
      <div
        id="showroom-tabpanel"
        role="tabpanel"
        aria-labelledby={`showroom-tab-${modeId}`}
        data-showroom-edition={modeId === 'editorial-tome' ? 'editorial' : undefined}
        className="relative min-w-0 overflow-hidden rounded-2xl border border-hairline bg-primary transition-colors duration-300"
      >
        <div className="relative h-[470px] w-full sm:h-[520px] lg:h-[580px]">
          {modeId === 'constellation' && (
            <>
              <ConstellationCanvas
                nodes={SHOWROOM_NODES}
                selectedNode={selectedNode}
                onSelectNode={(node) => {
                  setSelectedNode(node);
                  setSelectedDomain(node.domain);
                }}
                activeDomain={domainFilter}
                zoom={zoom}
                resetTick={resetTick}
              />

              {/* Top-left domain filter chips */}
              <div className="pointer-events-none absolute top-4 left-4 flex max-w-[calc(100%-6rem)] flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setDomainFilter('all')}
                  className={
                    domainFilter === 'all'
                      ? 'pointer-events-auto min-h-11 md:min-h-9 rounded-full border border-accent-bright bg-primary/90 px-3 font-mono text-[11px] text-accent-bright backdrop-blur-md'
                      : 'pointer-events-auto min-h-11 md:min-h-9 rounded-full border border-hairline bg-primary/75 px-3 font-mono text-[11px] text-on-surface/75 backdrop-blur-md hover:text-on-surface'
                  }
                >
                  All 6 domains
                </button>
                {KNOWLEDGE_CLUSTERS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setDomainFilter(c.id);
                      setSelectedDomain(c.id);
                    }}
                    className={
                      domainFilter === c.id
                        ? 'pointer-events-auto min-h-11 md:min-h-9 rounded-full border border-accent-bright bg-primary/90 px-3 font-mono text-[11px] text-accent-bright backdrop-blur-md'
                        : 'pointer-events-auto hidden min-h-11 md:min-h-9 rounded-full border border-hairline bg-primary/75 px-3 font-mono text-[11px] text-on-surface/75 backdrop-blur-md hover:text-on-surface sm:inline-flex sm:items-center'
                    }
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              {/* Top-right zoom controls */}
              <div className="absolute top-4 right-4 flex flex-col gap-1">
                <button
                  type="button"
                  aria-label="Zoom in graph"
                  onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
                  className="inline-flex size-11 md:size-10 items-center justify-center rounded-lg border border-hairline bg-primary/85 text-on-surface backdrop-blur-md hover:border-accent-bright"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom out graph"
                  onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.2).toFixed(2))))}
                  className="inline-flex size-11 md:size-10 items-center justify-center rounded-lg border border-hairline bg-primary/85 text-on-surface backdrop-blur-md hover:border-accent-bright"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Reset camera"
                  onClick={() => {
                    setZoom(1);
                    setResetTick((t) => t + 1);
                  }}
                  className="inline-flex size-11 md:size-10 items-center justify-center rounded-lg border border-hairline bg-primary/85 text-on-surface backdrop-blur-md hover:border-accent-bright"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Floating selected node inspection capsule */}
              <div className="pointer-events-auto absolute bottom-4 left-4 w-[calc(100%-2rem)] max-w-[340px] rounded-xl border border-hairline bg-primary/90 p-3.5 backdrop-blur-md">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-signal">
                    {CLUSTER_BY_ID.get(selectedNode.domain)?.name} · {selectedNode.kind}
                  </span>
                  <span className="font-mono text-[11px] text-accent-bright">
                    {selectedNode.connections.length} links
                  </span>
                </div>
                <div className="mt-1 text-body-sm font-semibold text-on-surface">
                  {selectedNode.label}
                </div>
                <p className="mt-0.5 text-xs text-on-surface/75">{selectedNode.summary}</p>
              </div>
            </>
          )}

          {modeId === 'spatial-canvas' && (
            <>
              <SpatialCanvasBoard
                selectedDomain={selectedDomain}
                onSelectDomain={setSelectedDomain}
                zoom={zoom}
                resetTick={resetTick}
              />
              <div className="pointer-events-none absolute top-4 left-4 max-w-[calc(100%-10.5rem)] truncate rounded-full border border-hairline bg-primary/85 px-3 py-1.5 font-mono text-[11px] text-signal backdrop-blur-md sm:max-w-none">
                Drag domain boards freely · cables update live
              </div>
              <div className="absolute top-4 right-4 flex gap-1">
                <button
                  type="button"
                  aria-label="Zoom out spatial board"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                  className="inline-flex size-11 md:size-10 items-center justify-center rounded-lg border border-hairline bg-primary/85 text-on-surface backdrop-blur-md"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom in spatial board"
                  onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                  className="inline-flex size-11 md:size-10 items-center justify-center rounded-lg border border-hairline bg-primary/85 text-on-surface backdrop-blur-md"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Reset spatial board"
                  onClick={() => {
                    setZoom(1);
                    setResetTick((t) => t + 1);
                  }}
                  className="inline-flex size-11 md:size-10 items-center justify-center rounded-lg border border-hairline bg-primary/85 text-on-surface backdrop-blur-md"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          {modeId === 'orbital-palace' && (
            <ProceduralPalaceStage
              selectedDomain={selectedDomain}
              onSelectDomain={setSelectedDomain}
            />
          )}

          {modeId === 'liquid-field' && (
            <div className="relative flex size-full flex-col justify-between overflow-hidden p-5 sm:p-8">
              <LiquidHeroCanvas
                tints={LIQUID_PALETTES[liquidPalette].tints}
                intensity={0.78}
                blobCount={8}
              />
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full border border-hairline bg-primary/70 px-3 py-1 font-mono text-xs text-signal backdrop-blur-md">
                  starlight-liquid · WebGL2 smooth-min SDF
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(LIQUID_PALETTES) as LiquidPaletteId[]).map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setLiquidPalette(pid)}
                      className={
                        liquidPalette === pid
                          ? 'min-h-11 md:min-h-9 rounded-full bg-on-surface px-3 font-mono text-xs font-semibold text-primary'
                          : 'min-h-11 md:min-h-9 rounded-full border border-hairline bg-primary/75 px-3 font-mono text-xs text-on-surface/80 backdrop-blur-md'
                      }
                    >
                      {LIQUID_PALETTES[pid].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {KNOWLEDGE_CLUSTERS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedDomain(c.id)}
                    className={
                      selectedDomain === c.id
                        ? 'liquid-glass liquid-glass--interactive p-4 text-left ring-1 ring-accent-bright'
                        : 'liquid-glass liquid-glass--interactive p-4 text-left'
                    }
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] text-signal">
                      <span>{c.productionDomain}</span>
                      <span>12 nodes</span>
                    </div>
                    <div className="mt-1.5 text-body-md font-semibold">{c.name}</div>
                    <p className="mt-0.5 text-xs opacity-75">{c.tagline}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {modeId === 'editorial-tome' && (
            <div className="grid size-full gap-6 overflow-y-auto bg-[#f4f1ea] p-6 text-[#0f1116] lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-10">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 font-mono text-xs text-[#14586a]">
                  <Layers className="size-3.5" aria-hidden="true" />
                  <span>Museum Light Monograph · Dragonsteel &amp; Savee Mode</span>
                </div>
                <h3 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.04] text-[#0f1116]">
                  {activePlate.title}
                </h3>
                <p className="font-mono text-xs text-[#6e4e18]">{activePlate.spec}</p>
                <p className="max-w-[46ch] text-body-sm text-[#2c313a]">
                  Pure zero-GPU typography and archival macro photography designed for high-conviction books, research monographs, and collector editions.
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {editorialPlates.map((plate, idx) => (
                    <button
                      key={plate.title}
                      type="button"
                      onClick={() => setEditorialIndex(idx)}
                      className={
                        idx === editorialIndex
                          ? 'min-h-11 md:min-h-10 rounded-full bg-[#0f1116] px-3.5 text-xs font-medium text-[#f4f1ea]'
                          : 'min-h-11 md:min-h-10 rounded-full border border-[#0f1116]/25 px-3.5 text-xs text-[#0f1116] hover:border-[#0f1116]'
                      }
                    >
                      Plate 0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#0f1116]/15 bg-[#e6e0d4]">
                <img
                  src={activePlate.image}
                  alt={activePlate.title}
                  width={1152}
                  height={864}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          )}

          {modeId === 'density-atlas' && (
            <div className="flex size-full flex-col justify-between gap-4 overflow-y-auto p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-xs text-signal">
                    6 Domain Clusters · Proportional Connectivity Map
                  </div>
                  <div className="text-body-md font-semibold text-on-surface">
                    Active inspection: {CLUSTER_BY_ID.get(selectedDomain)?.name}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {KNOWLEDGE_CLUSTERS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedDomain(c.id)}
                      className={
                        selectedDomain === c.id
                          ? 'min-h-11 md:min-h-9 rounded-full bg-on-surface px-3 font-mono text-xs font-semibold text-primary'
                          : 'min-h-11 md:min-h-9 rounded-full border border-hairline bg-primary px-3 font-mono text-xs text-on-surface/75'
                      }
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {KNOWLEDGE_CLUSTERS.map((cluster) => {
                  const clusterNodes = SHOWROOM_NODES.filter((n) => n.domain === cluster.id);
                  const links = clusterNodes.reduce((acc, n) => acc + n.connections.length, 0);
                  const active = cluster.id === selectedDomain;
                  return (
                    <button
                      key={cluster.id}
                      type="button"
                      onClick={() => {
                        setSelectedDomain(cluster.id);
                        setSelectedNode(clusterNodes[0]!);
                      }}
                      className={
                        active
                          ? 'flex flex-col justify-between rounded-xl border border-accent-bright bg-glass-opaque p-4 text-left'
                          : 'flex flex-col justify-between rounded-xl border border-hairline bg-primary/80 p-4 text-left hover:border-highlight'
                      }
                    >
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-signal">{cluster.productionDomain}</span>
                        <span className="text-accent-bright">{links} edges</span>
                      </div>
                      <div className="my-3 flex flex-wrap gap-1">
                        {clusterNodes.map((n) => (
                          <span
                            key={n.id}
                            title={n.label}
                            className="inline-block size-3 rounded-sm border border-hairline"
                            style={{
                              backgroundColor: cluster.accentHex,
                              opacity: n.weight === 3 ? 1 : n.weight === 2 ? 0.65 : 0.35,
                            }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-on-surface">{cluster.name}</span>
                        <span className="font-mono text-on-surface/65">12 units</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Live Telemetry & Host Runtime Dock (Always Honest, Live Measured FPS) */}
        <div className="border-t border-hairline bg-glass-opaque/95 px-4 py-3.5 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:flex sm:flex-wrap sm:items-center">
              <div>
                <dt className="font-mono text-[10px] text-on-surface/70">
                  Engine
                </dt>
                <dd className="font-mono text-xs text-on-surface">{activeMode.engine}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-on-surface/70">
                  Measured live
                </dt>
                <dd className="font-mono text-xs text-signal">
                  {liveFps} fps · {liveFrameMs} ms
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-on-surface/70">
                  GPU / RAM target
                </dt>
                <dd className="font-mono text-xs text-accent-bright">
                  {activeMode.gpuBudget} · {activeMode.ramMb}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-on-surface/70">
                  Scale fit
                </dt>
                <dd className="font-mono text-xs text-on-surface/85">{activeMode.idealScale}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Run target runtime"
                className="inline-flex rounded-full border border-hairline bg-primary p-0.5"
              >
                {(['cloudflare', 'vercel', 'localhost'] as const).map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setDeployTarget(tid)}
                    className={
                      deployTarget === tid
                        ? 'min-h-11 md:min-h-8 rounded-full bg-on-surface px-3 font-mono text-[11px] font-semibold text-primary capitalize'
                        : 'min-h-11 md:min-h-8 rounded-full px-3 font-mono text-[11px] text-on-surface/70 capitalize hover:text-on-surface'
                    }
                  >
                    {tid}
                  </button>
                ))}
              </div>

              <button
                type="button"
                title={activeDeploy.command}
                onClick={handleCopyCommand}
                className="inline-flex min-h-11 md:min-h-9 items-center gap-1.5 rounded-full border border-hairline bg-primary px-3 font-mono text-[11px] text-signal hover:border-accent-bright"
              >
                {copiedCmd ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span className="max-w-[210px] truncate">{activeDeploy.command}</span>
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-2 font-mono text-[11px] text-on-surface/65">
            <span>
              {activeDeploy.label} · {activeDeploy.footprint} · {activeDeploy.coldStart}
            </span>
            <span className="inline-flex items-center gap-1 text-on-surface/70">
              <Maximize2 className="size-3" aria-hidden="true" />
              <span>Bundle delta: {activeMode.bundleKb} · CPU: {activeMode.cpuLoad}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
