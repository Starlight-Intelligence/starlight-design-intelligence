"""Font acquisition and measurement.

Fonts are fetched at build time from npm @fontsource packages (OFL-1.1), converted
to TTF, cached outside the repository, and installed into the user font directory so
Chromium and LibreOffice resolve the same family names. No font binary is committed.
"""
from __future__ import annotations

import os
import shutil
import subprocess
import tarfile
import tempfile
from functools import lru_cache
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import ImageFont

CACHE = Path(os.environ.get("FOUNDRY_FONT_DIR", Path.home() / ".cache" / "starlight-foundry" / "fonts"))
USER_FONTS = Path.home() / ".fonts" / "starlight-foundry"
# Weights the engine uses. PPTX and DOCX address regular and bold only, so every
# backend sticks to 400 and 700 to keep outputs matching.
WEIGHTS = (400, 700)


def _pkg(font_id: str, spec: dict) -> tuple[str, str]:
    src = spec["source"].split(":", 1)[1]
    if src.count("@") == 2:
        name, ver = src.rsplit("@", 1)
        return name, ver
    return src, ""


def font_path(font_id: str, weight: int = 400, italic: bool = False) -> Path:
    return CACHE / f"{font_id}-{weight}{'-italic' if italic else ''}.ttf"


def ensure_fonts(systems: dict, wanted: set[str]) -> list[dict]:
    """Make sure every wanted font id has regular, bold and any italic TTF cached and installed."""
    report = []
    CACHE.mkdir(parents=True, exist_ok=True)
    USER_FONTS.mkdir(parents=True, exist_ok=True)
    changed = False
    for fid in sorted(wanted):
        spec = systems["fonts"][fid]
        pkg, ver = _pkg(fid, spec)
        want = [(w, False) for w in WEIGHTS if w in spec["weights"]]
        want += [(w, True) for w in spec.get("italic", [])]
        missing = [(w, i) for (w, i) in want if not font_path(fid, w, i).exists()]
        if missing:
            slug = pkg.split("/")[-1]
            with tempfile.TemporaryDirectory() as tmp:
                target = f"{pkg}@{ver}" if ver else pkg
                subprocess.run(["npm", "pack", target, "--silent"], cwd=tmp, check=True, capture_output=True, timeout=180)
                tgz = next(Path(tmp).glob("*.tgz"))
                with tarfile.open(tgz) as t:
                    t.extractall(tmp)
                files = Path(tmp) / "package" / "files"
                for w, it in missing:
                    src = files / f"{slug}-latin-{w}-{'italic' if it else 'normal'}.woff2"
                    f = TTFont(src)
                    f.flavor = None
                    f.save(font_path(fid, w, it))
            changed = True
        for w, it in want:
            dst = USER_FONTS / font_path(fid, w, it).name
            if not dst.exists():
                shutil.copy2(font_path(fid, w, it), dst)
                changed = True
        report.append({"id": fid, "family": spec["family"], "license": spec["license"], "files": [font_path(fid, w, i).name for w, i in want]})
    if changed:
        subprocess.run(["fc-cache", "-f", str(USER_FONTS)], capture_output=True)
    return report


@lru_cache(maxsize=256)
def _font(path: str, px: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, px)


def text_width_pt(text: str, font_id: str, size_pt: float, bold: bool = False, italic: bool = False) -> float:
    """Advance width of text in points, measured with the real font file."""
    w = 700 if bold else 400
    path = font_path(font_id, w, italic)
    if not path.exists():
        path = font_path(font_id, 400, False)
    f = _font(str(path), 200)
    return f.getlength(text) / 200 * size_pt


def line_height_pt(size_pt: float, leading: float) -> float:
    return size_pt * leading


def wrap_lines(text: str, font_id: str, size_pt: float, width_pt: float, bold=False, italic=False) -> list[str]:
    """Greedy word wrap using real glyph advances. Returns lines."""
    lines: list[str] = []
    for para in text.split("\n"):
        words = para.split(" ")
        cur = ""
        for w in words:
            trial = w if not cur else cur + " " + w
            if text_width_pt(trial, font_id, size_pt, bold, italic) <= width_pt or not cur:
                cur = trial
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
    return lines
