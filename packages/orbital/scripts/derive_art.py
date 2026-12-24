"""Derive web-ready art from the approved Orbital Glass renders.

Nothing here draws or invents. Each output is a crop, a colour grade or an alpha
channel computed from one source file, so a reviewer can rerun it and compare.

Usage: python scripts/derive_art.py <folder with the source PNG files>
Needs numpy and ffmpeg on the path.
"""

import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "public" / "orbital" / "art"

SOURCES = {
    "midnight": "Orbital Glass - Midnight Meridian.png",
    "blue": "Blue orbital glass emblem.png",
    "paper": "Orbital Glass - Porcelain Eclipse.png",
    "stage": "Orbital Glass - First Light.png",
}


def read(path):
    size = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip().split(",")
    w, h = int(size[0]), int(size[1])
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.uint8).reshape(h, w, 3).astype(np.float32) / 255


def write(name, image, width=None, quality=86):
    h, w, channels = image.shape
    data = (np.clip(image, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes()
    target = OUT / name
    scale = ["-vf", f"scale={width}:-2:flags=lanczos"] if width and width != w else []
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba" if channels == 4 else "rgb24", "-s", f"{w}x{h}", "-i", "-",
         *scale, "-c:v", "libwebp", "-quality", str(quality), "-compression_level", "6", str(target)],
        input=data, check=True,
    )
    return target


def to_linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], dtype=np.float32)
M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]], dtype=np.float32)


def to_oklab(rgb):
    return np.cbrt(to_linear(rgb) @ M1.T) @ M2.T


def from_oklab(lab):
    return to_srgb(((lab @ np.linalg.inv(M2).T) ** 3) @ np.linalg.inv(M1).T)


def black_to_alpha(rgb):
    """The emblem was rendered on pure black, so its light is additive: alpha is the brightest channel."""
    alpha = rgb.max(axis=2, keepdims=True)
    alpha = np.where(alpha < 2 / 255, 0, alpha)
    colour = np.where(alpha > 0, rgb / np.maximum(alpha, 1e-4), 0)
    return np.concatenate([colour, alpha], axis=2)


def porcelain_grade(rgb):
    """Champagne paper to ivory and graphite. Warm chroma drops to 22 percent; the teal pearl keeps its own."""
    lab = to_oklab(rgb)
    hue = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
    chroma = np.hypot(lab[..., 1], lab[..., 2])
    teal = np.clip(1 - np.abs(hue - 190) / 55, 0, 1) * np.clip((chroma - 0.018) / 0.03, 0, 1)
    keep = 0.22 + 0.78 * teal
    lab[..., 1] = lab[..., 1] * keep
    lab[..., 2] = lab[..., 2] * keep + 0.0035 * (1 - teal)
    lab[..., 0] = np.clip(lab[..., 0] * 1.032, 0, 0.985)
    return from_oklab(lab)


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def main(folder):
    OUT.mkdir(parents=True, exist_ok=True)
    folder = Path(folder)
    made = []

    def record(target, source, method):
        made.append({"file": target.name, "bytes": target.stat().st_size, "sha256": sha(target), "source": SOURCES[source], "sourceSha256": sha(folder / SOURCES[source]), "method": method})

    midnight = read(folder / SOURCES["midnight"])
    record(write("midnight-1254.webp", midnight), "midnight", "lossy WebP, quality 86, no change to the picture")
    record(write("midnight-760.webp", midnight, 760), "midnight", "scaled to 760 pixels wide, quality 86")

    blue = black_to_alpha(read(folder / SOURCES["blue"]))
    record(write("emblem-alpha-1254.webp", blue, quality=88), "blue", "pure black background turned into transparency, colour unpremultiplied")
    record(write("emblem-alpha-560.webp", blue, 560, quality=88), "blue", "as above, scaled to 560 pixels wide")

    paper = read(folder / SOURCES["paper"])
    record(write("paper-1122.webp", paper), "paper", "lossy WebP, quality 86, no change to the picture")
    record(write("paper-720.webp", paper, 720), "paper", "scaled to 720 pixels wide, quality 86")
    graded = porcelain_grade(paper)
    record(write("porcelain-1122.webp", graded), "paper", "warm chroma reduced to 22 percent in OKLab, teal pearl kept, lightness times 1.032")
    record(write("porcelain-720.webp", graded, 720), "paper", "as above, scaled to 720 pixels wide")

    stage = read(folder / SOURCES["stage"])
    record(write("stage-1672.webp", stage), "stage", "lossy WebP, quality 86, no change to the picture")
    record(write("stage-960.webp", stage, 960), "stage", "scaled to 960 pixels wide, quality 86")

    (OUT / "derived.json").write_text(json.dumps({"script": "scripts/derive_art.py", "made": made}, indent=2) + "\n", encoding="utf-8")
    for item in made:
        print(f"{item['bytes'] // 1024:>5} KB  {item['file']}")


if __name__ == "__main__":
    main(sys.argv[1])
