# Starlight Archival Material, PBR & Cinematic Film Production Workflow

> **Purpose:** Establish strict truth-in-resolution separation between current **Tier B Web Masters & Derived 1024px WebP Maps** and **Tier A 4K–8K Archival Masters, PBR Bake Sets, HDRIs, and Cinematic Films**.

---

## 1. Honest Audit of the Six Material Collections (`52` Verified Assets)

Every asset currently in `apps/material-atlas/public/assets/` passes SHA-256 verification via `node apps/material-atlas/scripts/dam-ingest.mjs --verify-only` and stays under the `<= 350 KB` WebP delivery budget. However, **none of the current files are 4K–8K Blender ACEScg / 16-bit EXR archival masters yet**:

| Collection / Universe | Material IDs | Current Master Source (Honest Resolution) | Current PBR Maps (Honest Resolution) | Archival Master Target (Pending Bake) |
|---|---|---|---|---|
| **Starlight Optical Trio** | `optical-glass`, `satin-titanium`, `obsidian` | `1152x864` native AI macro JPG (`464–649 KB`, `web-master-tier-b`) | 15 seamless `1024x1024` WebP maps derived from studio macros (`web-pbr-1024-derived`, `1–138 KB`) | `4096x4096` 16-bit PNG normal/thickness + 32-bit EXR height + Blender glass IOR shader |
| **Starlight Studio Secondary** | `spectral-glass`, `champagne-alloy`, `ivory-ceramic` | `1152x864` native AI macro JPG (`477–500 KB`, `web-master-tier-b`) | Procedural CSS + scalar Three.js PBR parameters (`spec-only-textures`) | Full 5-map `4096x4096` Cycles bake + thin-film spectral iridescence LUT |
| **Arcanea Mythic Forge Trio** | `dragonsteel`, `mana-crystal`, `runic-gold` | `1152x864` native AI macro JPG (`648–1169 KB`, `web-master-tier-b`) | 15 seamless `1024x1024` WebP maps (`web-pbr-1024-derived`, `1–325.9 KB`) | Hand-sculpted Damascus wave height `16-bit`, split basalt/gold metalness master, mineral subsurface VDB |
| **Arcanea Citadel & Armor** | `dragonscale`, `celestial-stone`, `dragonheart` | `1152x864` native AI macro JPG (`581–858 KB`, `web-master-tier-b`) | Scalar Three.js PBR parameters + studio macro poster (`spec-only-textures`) | Shingle displacement `16-bit` PNG + travertine stone scan (`4K`) |
| **Dragonhearts Collector Imprint** | `embossed-leather`, `archival-parchment`, `gilded-paper` | `1152x864` native AI macro JPG (`621–845 KB`, `web-master-tier-b`) | Scalar Three.js PBR parameters (`clearcoat`, foil contrast) | Brass-die emboss height `16-bit`, cotton rag paper grain `4K`, 24k leaf metalness mask |
| **Hero Vistas & 3D Object Studies** | 5 hero scenes + 2 sculptures | `1344x756` / `1152x864` JPG (`486–763 KB`, `web-master-tier-b`) | `43–148 KB` WebP delivery posters (no GLB mesh or MP4 video loop yet) | `4K–8K` still renders, `<= 1.5 MB` Draco+KTX2 GLBs, `6–12s` 4K Veo/Cycles hero films |

**Rule across UI & Catalog:** UI badges and DAM manifests must label current assets explicitly as `Tier B Web Master (1152x864)` and `1024px Derived WebP PBR` while marking `4K Archival EXR/PNG` as `pending-archival-bake`. Never label a `1024px` or `1152x864` asset as "4K archival master ready."

---

## 2. Production Workflow: 4K–8K Archival Masters & Real PBR Coherence

1. **Photometric / Blender Source Capture (`4096x4096`, `16-bit` / `32-bit`):**
   - Author procedural/scanned shader graphs in **Blender (ACEScg)** or **Substance Designer** at `4096x4096`.
   - For translucent glass & crystals (`Optical Glass`, `Spectral Glass`, `Mana Crystal`), bake **Thickness (`16-bit`)** and **Transmission (`8-bit linear`)** alongside `Albedo`, `Normal`, `Roughness`, `Metalness`, and `AO`. Ensure Albedo carries zero baked directional shadows (pure dielectric diffuse reflectance only).
   - Store lossless archival masters (`.exr`, 16-bit `.png`, `.blend`) strictly in Cloudflare R2 private archival bucket **`starlight-media-archive`** under `masters/pbr/<slug>/v1/`.
2. **HDRI Studio Rigs (`4K–8K EXR`):**
   - Pin CC0 Poly Haven `.exr` environments per lighting rig (`observatory`, `daylight`, `arcane`, `collector`) inside `starlight-media-archive/hdri/`.
   - For real-time `<canvas>` (`InteractivePbrStage`), pre-convolve lightweight studio softbox probes locally (`PMREMGenerator`) so web visitors download zero 18 MB EXR files on first visit.
3. **Web Derivative Encoding (`<= 350 KB` Cap):**
   - Encode public web derivatives (`1024x1024` WebP for texture channels; `1280px–1440px` WebP for hero posters; Draco + KTX2 BasisU `.glb` `<= 1.5 MB` for interactive 3D meshes) into Cloudflare R2 public bucket **`starlight-media-public`**.
   - Run `node apps/material-atlas/scripts/dam-ingest.mjs --verify-only` to enforce SHA-256 digests and the `<= 350 KB` byte ceiling per web file.

---

## 3. Cinematic Hero Film & Motion Loop Workflow

1. **Static-First Anchor (`<= 350 KB` WebP):** Every hero viewport renders a razor-sharp static WebP poster on SSR first paint (`LCP <= 2500 ms` target). First render must never block on video buffering or WebGL shader compilation.
2. **Hero Films (`4K` Master -> `720p/1080p` Web Delivery, `6–12s`):**
   - Generate slow single-axis architectural light sweeps or subtle orbital camera moves via **Blender Cycles** or **Veo** (native telemetry pipeline) from the exact same `hero-*.jpg` composition seed so poster-to-video crossfade has zero framing jump.
   - Encode dual delivery streams (`av1` `.mp4` / `vp9` `.webm` `<= 3.5 MB`) into `starlight-media-public/video/`.
3. **Ambient Loops (`4–8s` seamless):**
   - Ping-pong / optical flow crossfade ends (`0.0s` = `6.0s`) and attach `prefers-reduced-motion: reduce` guard in `CinematicHeroStage` so OS-reduced-motion users receive the crisp static poster only.
4. **Commercial Kit Archives (`starlight-media-private`):**
   - Verified buyer `.zip` bundles (`RELEASE-MANIFEST.json`) live in `starlight-media-private/kits/<productSlug>/` and are unlocked exclusively via HMAC-signed short-lived download links after Polar MoR webhook fulfillment (`order.paid`) and invalidated immediately on `order.refunded`.
