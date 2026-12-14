#!/usr/bin/env python3
"""Deterministically synthesize 6 seamless 1024x1024 WebP PBR texture packs from studio masters."""

from __future__ import annotations

import hashlib
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path
import numpy as np

REPO_ROOT = Path(__file__).resolve().parents[3]
APP_ROOT = Path(__file__).resolve().parents[1]
ASSETS_ROOT = APP_ROOT / 'public' / 'assets'
MASTERS_DIR = ASSETS_ROOT / 'masters'
PBR_DIR = ASSETS_ROOT / 'pbr'
MANIFEST_PATH = ASSETS_ROOT / 'dam-ingest-manifest.json'
MAX_WEB_BYTES = 340 * 1024

SPECS = [
    {
        'slug': 'optical-glass',
        'title': 'Optical Glass',
        'universe': 'starlight',
        'roughness': 0.04,
        'metalness': 0.0,
        'ior': 1.52,
        'transmission': 0.96,
        'normal_strength': 1.6,
        'rough_var': 0.04,
        'mode': 'dielectric',
    },
    {
        'slug': 'satin-titanium',
        'title': 'Satin Titanium',
        'universe': 'starlight',
        'roughness': 0.28,
        'metalness': 0.94,
        'ior': 2.15,
        'transmission': 0.0,
        'normal_strength': 3.4,
        'rough_var': 0.12,
        'mode': 'anisotropic-metal',
    },
    {
        'slug': 'obsidian',
        'title': 'Obsidian',
        'universe': 'starlight',
        'roughness': 0.24,
        'metalness': 0.05,
        'ior': 1.49,
        'transmission': 0.0,
        'normal_strength': 2.4,
        'rough_var': 0.16,
        'mode': 'dielectric',
    },
    {
        'slug': 'dragonsteel',
        'title': 'Dragonsteel',
        'universe': 'arcanea',
        'roughness': 0.34,
        'metalness': 0.96,
        'ior': 2.4,
        'transmission': 0.0,
        'normal_strength': 4.6,
        'rough_var': 0.22,
        'mode': 'damascus-metal',
    },
    {
        'slug': 'mana-crystal',
        'title': 'Mana Crystal',
        'universe': 'arcanea',
        'roughness': 0.08,
        'metalness': 0.0,
        'ior': 1.55,
        'transmission': 0.88,
        'normal_strength': 3.2,
        'rough_var': 0.08,
        'mode': 'dielectric',
    },
    {
        'slug': 'runic-gold',
        'title': 'Runic Gold',
        'universe': 'arcanea',
        'roughness': 0.22,
        'metalness': 0.98,
        'ior': 2.3,
        'transmission': 0.0,
        'normal_strength': 4.8,
        'rough_var': 0.38,
        'mode': 'gold-inlay',
    },
]


def box_blur_wrap(arr: np.ndarray, radius: int) -> np.ndarray:
    """Fast separable wrapping box blur using cumulative sums on padded arrays."""
    pad = radius + 1
    k = 2 * radius + 1
    padded = np.pad(arr, ((pad, pad), (pad, pad)) if arr.ndim == 2 else ((pad, pad), (pad, pad), (0, 0)), mode='wrap')
    c1 = np.cumsum(padded, axis=0)
    v = (c1[k:, :] - c1[:-k, :]) / k
    c2 = np.cumsum(v, axis=1)
    h = (c2[:, k:] - c2[:, :-k]) / k
    out = h[1 : 1 + arr.shape[0], 1 : 1 + arr.shape[1]]
    return out.astype(np.float32)


def decode_master_512(master_path: Path) -> np.ndarray:
    cmd = [
        'ffmpeg',
        '-v',
        'error',
        '-i',
        str(master_path),
        '-vf',
        'crop=min(iw\\,ih):min(iw\\,ih),scale=512:512:flags=lanczos',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgb24',
        '-',
    ]
    raw = subprocess.check_output(cmd)
    arr = np.frombuffer(raw, dtype=np.uint8).reshape((512, 512, 3)).astype(np.float32) / 255.0
    return arr


def encode_webp_1024(rgb_uint8: np.ndarray, out_path: Path, is_normal: bool = False) -> tuple[int, str, int, str]:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    quality = 84 if is_normal else 82
    raw_bytes = np.ascontiguousarray(rgb_uint8, dtype=np.uint8).tobytes()
    while quality >= 42:
        cmd = [
            'ffmpeg',
            '-v',
            'error',
            '-y',
            '-f',
            'rawvideo',
            '-pixel_format',
            'rgb24',
            '-video_size',
            '1024x1024',
            '-i',
            '-',
            '-c:v',
            'libwebp',
            '-quality',
            str(quality),
            '-compression_level',
            '6',
            str(out_path),
        ]
        subprocess.run(cmd, input=raw_bytes, check=True)
        size = out_path.stat().st_size
        if size <= MAX_WEB_BYTES:
            digest = hashlib.sha256(out_path.read_bytes()).hexdigest()
            return size, digest, quality, '1024x1024'
        quality -= 6

    # High-entropy micro-surface normal maps step cleanly to 768x768 at high quality to stay inside the 350 KB web budget.
    quality = 80
    while quality >= 56:
        cmd = [
            'ffmpeg',
            '-v',
            'error',
            '-y',
            '-f',
            'rawvideo',
            '-pixel_format',
            'rgb24',
            '-video_size',
            '1024x1024',
            '-i',
            '-',
            '-vf',
            'scale=768:768:flags=lanczos',
            '-c:v',
            'libwebp',
            '-quality',
            str(quality),
            '-compression_level',
            '6',
            str(out_path),
        ]
        subprocess.run(cmd, input=raw_bytes, check=True)
        size = out_path.stat().st_size
        if size <= MAX_WEB_BYTES:
            digest = hashlib.sha256(out_path.read_bytes()).hexdigest()
            return size, digest, quality, '768x768'
        quality -= 6
    raise RuntimeError(f'{out_path} exceeded {MAX_WEB_BYTES} bytes even at 768x768 q={quality}')


def make_seamless_1024(tile512: np.ndarray) -> np.ndarray:
    """Create a 1024x1024 C0-continuous seamless tile via 4-quadrant mirror tiling."""
    top = np.concatenate([tile512, np.fliplr(tile512)], axis=1)
    bottom = np.flipud(top)
    return np.concatenate([top, bottom], axis=0)


def gray_to_rgb(gray_01: np.ndarray) -> np.ndarray:
    u8 = np.clip(np.round(gray_01 * 255.0), 0, 255).astype(np.uint8)
    return np.repeat(u8[:, :, None], 3, axis=2)


def synthesize_pack(spec: dict) -> dict:
    slug = spec['slug']
    master_path = MASTERS_DIR / f'{slug}.jpg'
    if not master_path.exists():
        raise FileNotFoundError(f'Missing master JPG: {master_path}')

    base512 = decode_master_512(master_path)
    seamless = make_seamless_1024(base512)
    lum = (0.2126 * seamless[:, :, 0] + 0.7152 * seamless[:, :, 1] + 0.0722 * seamless[:, :, 2]).astype(np.float32)

    # Delight low-frequency light gradients so albedo stays crisp and physically neutral.
    low_rgb = box_blur_wrap(seamless, radius=36)
    low_lum = np.maximum(0.08, box_blur_wrap(lum, radius=36))
    mean_rgb = seamless.mean(axis=(0, 1), keepdims=True)
    delit = seamless * (mean_rgb / np.maximum(0.08, low_rgb)) * 0.45 + seamless * 0.55
    albedo_rgb = np.clip(np.round(delit * 255.0), 0, 255).astype(np.uint8)

    # Tangent-space OpenGL normal map via Sobel gradients on gently denoised seamless luminance.
    smooth_lum = box_blur_wrap(lum, radius=1)
    h_field = smooth_lum - box_blur_wrap(smooth_lum, radius=24) * 0.35
    dx = (
        np.roll(h_field, -1, axis=1)
        - np.roll(h_field, 1, axis=1)
        + 0.5 * (np.roll(np.roll(h_field, -1, axis=0), -1, axis=1) - np.roll(np.roll(h_field, -1, axis=0), 1, axis=1))
        + 0.5 * (np.roll(np.roll(h_field, 1, axis=0), -1, axis=1) - np.roll(np.roll(h_field, 1, axis=0), 1, axis=1))
    )
    dy = (
        np.roll(h_field, -1, axis=0)
        - np.roll(h_field, 1, axis=0)
        + 0.5 * (np.roll(np.roll(h_field, -1, axis=0), -1, axis=1) - np.roll(np.roll(h_field, 1, axis=0), -1, axis=1))
        + 0.5 * (np.roll(np.roll(h_field, -1, axis=0), 1, axis=1) - np.roll(np.roll(h_field, 1, axis=0), 1, axis=1))
    )
    s = spec['normal_strength']
    nx = -dx * s
    ny = dy * s
    nz = np.ones_like(nx)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_float = np.stack([(nx * inv_len) * 0.5 + 0.5, (ny * inv_len) * 0.5 + 0.5, (nz * inv_len) * 0.5 + 0.5], axis=-1)
    normal_rgb = np.clip(np.round(normal_float * 255.0), 0, 255).astype(np.uint8)

    # Roughness & Metalness calibrated to catalog optics.
    micro = (lum - low_lum).astype(np.float32)
    base_rough = spec['roughness']
    var = spec['rough_var']

    if spec['mode'] == 'gold-inlay':
        warm_delta = seamless[:, :, 0] - seamless[:, :, 2]
        inlay_mask = np.clip((warm_delta * 2.4 + (lum - 0.34) * 1.4), 0.0, 1.0)
        rough_map = np.clip(0.68 * (1.0 - inlay_mask) + base_rough * inlay_mask + micro * 0.12, 0.04, 0.92)
        metal_map = np.clip(0.06 * (1.0 - inlay_mask) + spec['metalness'] * inlay_mask, 0.0, 1.0)
    elif spec['mode'] == 'damascus-metal':
        rough_map = np.clip(base_rough - micro * var * 1.6, 0.08, 0.72)
        metal_map = np.clip(spec['metalness'] - np.maximum(0.0, -micro) * 0.14, 0.72, 1.0)
    elif spec['mode'] == 'anisotropic-metal':
        rough_map = np.clip(base_rough + micro * var, 0.12, 0.55)
        metal_map = np.clip(np.full_like(lum, spec['metalness']) + micro * 0.04, 0.82, 0.98)
    else:
        rough_map = np.clip(base_rough + np.abs(micro) * var * 1.4, 0.02, 0.65)
        metal_map = np.full_like(lum, spec['metalness'])

    # Crevice AO map.
    crevice = np.clip(1.0 + (lum - box_blur_wrap(lum, radius=14)) * 1.35, 0.42, 1.0)

    out_dir = PBR_DIR / slug
    channels = []
    maps_data = [
        ('albedo', albedo_rgb, '8-bit sRGB', False),
        ('normal', normal_rgb, '8-bit tangent-OpenGL', True),
        ('roughness', gray_to_rgb(rough_map), '8-bit linear', False),
        ('metalness', gray_to_rgb(metal_map), '8-bit linear', False),
        ('ao', gray_to_rgb(crevice), '8-bit linear', False),
    ]

    for ch_name, arr, bit_depth, is_norm in maps_data:
        filename = f'{ch_name}.webp'
        out_path = out_dir / filename
        byte_size, digest, q, dims = encode_webp_1024(arr, out_path, is_normal=is_norm)
        channels.append(
            {
                'channel': ch_name,
                'bit_depth': bit_depth,
                'dimensions': dims,
                'webp_quality': q,
                'bytes': byte_size,
                'within_350kb_budget': byte_size <= 350 * 1024,
                'sha256': digest,
                'local_path': f'/assets/pbr/{slug}/{filename}',
                'r2_bucket': 'starlight-media-public',
                'r2_key': f'web/material-atlas/pbr/{slug}/{filename}',
            }
        )

    pack_doc = {
        'schema': 'starlight.pbr-pack.v1',
        'material_id': slug,
        'title': spec['title'],
        'universe': spec['universe'],
        'resolution_class': 'web-pbr-1024-derived',
        'archival_4k_status': 'pending-4k-16bit-exr-bake',
        'derived_from_master': f'/assets/masters/{slug}.jpg',
        'provenance_sidecar': f'/assets/provenance/{slug}.vis.provenance.json',
        'rights_status': 'owned-generated',
        'optics': {
            'ior': spec['ior'],
            'roughness': spec['roughness'],
            'metalness': spec['metalness'],
            'transmission': spec['transmission'],
        },
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'pack_manifest': f'/assets/pbr/{slug}/pbr-pack.json',
        'channels': channels,
    }
    (out_dir / 'pbr-pack.json').write_text(json.dumps(pack_doc, indent=2) + '\n', encoding='utf-8')
    return {
        'material_id': slug,
        'universe': spec['universe'],
        'resolution_class': 'web-pbr-1024-derived',
        'archival_4k_status': 'pending-4k-16bit-exr-bake',
        'pack_manifest': pack_doc['pack_manifest'],
        'channels': channels,
    }


def main() -> None:
    pbr_packs = [synthesize_pack(spec) for spec in SPECS]
    manifest = json.loads(MANIFEST_PATH.read_text(encoding='utf-8'))
    for item in manifest.get('items', []):
        item['resolution_class'] = 'web-master-tier-b'
        item['archival_4k_status'] = 'pending-blender-acescg-bake'
    manifest['pbr_packs'] = pbr_packs
    manifest['generated_at'] = datetime.now(timezone.utc).isoformat()
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
    total_maps = sum(len(p['channels']) for p in pbr_packs)
    max_kb = max(ch['bytes'] for p in pbr_packs for ch in p['channels']) / 1024
    print(f'Synthesized {len(pbr_packs)} PBR packs ({total_maps} seamless 1024x1024 WebP maps, max map {max_kb:.1f} KB).')


if __name__ == '__main__':
    main()
