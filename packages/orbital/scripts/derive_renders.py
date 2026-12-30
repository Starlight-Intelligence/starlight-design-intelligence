"""Turns finished Blender frames into web art, with a provenance record beside each picture.

python scripts/derive_renders.py <folder of rendered PNGs>

Night scenes keep black where nothing is lit, so CSS can add them to any dark ground.
Daylight scenes are graded so their paper matches the page they sit on.
"""

import hashlib
import json
import os
import subprocess
import sys

import numpy as np

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "orbital", "art")
PAPER = {"eclipse": "#efede7", "lens": "#ecdacb"}


def read(path, channels):
    w, h = map(int, subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", path]).decode().strip().split(","))
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", {3: "rgb24", 4: "rgba"}[channels], "-"])
    return np.frombuffer(raw, np.uint8).reshape(h, w, channels).astype(np.float32) / 255


def write(px, name, width, quality):
    h, w, c = px.shape
    path = os.path.join(OUT, name)
    fmt = {3: "rgb24", 4: "rgba"}[c]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", fmt, "-s", f"{w}x{h}", "-i", "-", "-vf", f"scale={width}:-2:flags=lanczos", "-c:v", "libwebp", "-quality", str(quality), "-compression_level", "6", path], input=(np.clip(px, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes(), check=True)
    return name


def picture(px, name, width, crf):
    """Ten bits and a trace of grain, because a bare gradient shows bands. WebP is the fallback."""
    h, w, _ = px.shape
    grain = np.random.default_rng(235).normal(0, 0.9 / 255, (h, w, 1)).astype(np.float32)
    deep = (np.clip(px + grain, 0, 1) * 65535 + 0.5).astype(np.uint16).tobytes()
    feed = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-s", f"{w}x{h}", "-i", "-", "-frames:v", "1", "-vf"]
    size = f"scale={width}:-2:flags=lanczos"
    path = os.path.join(OUT, f"{name}-{width}")
    subprocess.run([*feed, size + ",format=yuv444p10le", "-c:v", "libaom-av1", "-still-picture", "1", "-crf", str(crf), "-cpu-used", "6", "-color_primaries", "bt709", "-color_trc", "iec61966-2-1", "-colorspace", "bt709", path + ".avif"], input=deep, check=True)
    subprocess.run([*feed, size, "-c:v", "libwebp", "-quality", "88", "-compression_level", "6", path + ".webp"], input=deep, check=True)
    return [f"{name}-{width}.avif", f"{name}-{width}.webp"]


def note(files, scene, source, method):
    with open(source, "rb") as f:
        digest = hashlib.sha256(f.read()).hexdigest()
    with open(source[:-4] + ".json", encoding="utf8") as f:
        receipt = json.load(f)
    for name in files:
        record = {"asset": name, "provider": "Blender", "model": receipt["renderer"], "prompt": None, "generativeModel": None, "scene": f"packages/orbital/art/scenes.py --scene {scene}", "render": receipt, "sourceSha256": digest, "derivation": method, "agent": {"coding_agent": "Claude Code"}, "rights_status": "generated-owned"}
        with open(os.path.join(OUT, name + ".vis.provenance.json"), "w", encoding="utf8", newline="\n") as f:
            json.dump(record, f, indent=2)
            f.write("\n")


def linear(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def display(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def grade(px, paper):
    """Scale light, not pixels, until the brightest corner of the paper is the page colour."""
    target = np.array([int(paper[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
    h, w, _ = px.shape
    corner = np.median(px[: h // 12, : w // 12].reshape(-1, 3), axis=0)
    return display(linear(px) * (linear(target) / linear(corner)))


for file in sorted(os.listdir(SRC)):
    if not file.endswith(".png") or file.startswith("v-"):
        continue
    scene, source = file[:-4], os.path.join(SRC, file)
    if scene == "orbit":
        px = read(source, 4)
        light = px[..., :3] * px[..., 3:]
        shape = np.concatenate([np.ones_like(light), px[..., 3:]], axis=2)
        done = [write(light, "ring-light.webp", 1920, 86), write(light, "ring-light-1100.webp", 1100, 84), write(shape, "ring-shape.webp", 1920, 70), write(shape, "ring-shape-1100.webp", 1100, 70)]
        note(done, scene, source, "Light on black, and the silhouette as transparency")
    else:
        base = scene.replace("-tall", "")
        px = read(source, 3)
        method = "Resized"
        if base in PAPER:
            px, method = grade(px, PAPER[base]), f"Exposure and white balance matched to {PAPER[base]}, then resized"
        else:
            px, method = np.maximum(px - 0.012, 0) / 0.988, "Black floor removed so the page ground shows through, then resized"
        widths = (1000, 640) if scene.endswith("-tall") else (2000, 1200)
        note([f for w in widths for f in picture(px, scene, w, 11)], base, source, method)
    print(scene)
