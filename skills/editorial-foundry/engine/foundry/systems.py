"""Publication systems: palettes, contrast, and font registry."""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL_ROOT = HERE.parents[1]
SYSTEMS_PATH = SKILL_ROOT / "systems" / "systems.json"


def load_systems(path: Path | None = None) -> dict:
    return json.loads((path or SYSTEMS_PATH).read_text(encoding="utf-8"))


# ---- colour math ---------------------------------------------------------

def hex_to_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def rgb_to_hex(rgb) -> str:
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(c))) for c in rgb)


def mix(fg: str, bg: str, alpha: float) -> str:
    """fg over bg at alpha, the way CSS rgb(fg / alpha) composites."""
    f, b = hex_to_rgb(fg), hex_to_rgb(bg)
    return rgb_to_hex([alpha * f[i] + (1 - alpha) * b[i] for i in range(3)])


def _lin(c: float) -> float:
    c /= 255
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def luminance(h: str) -> float:
    r, g, b = hex_to_rgb(h)
    return 0.2126 * _lin(r) + 0.7152 * _lin(g) + 0.0722 * _lin(b)


def contrast(a: str, b: str) -> float:
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def _legible_accent(accent: str, text: str, bg: str, target: float = 4.5) -> str:
    """Pull an accent toward the text colour until it reads as text on bg."""
    if contrast(accent, bg) >= target:
        return accent
    for step in range(1, 101):
        cand = mix(text, accent, step / 100)
        if contrast(cand, bg) >= target:
            return cand
    return text


class Palette(dict):
    """Resolved colour roles for one system on one surface."""

    @property
    def hexes(self) -> set[str]:
        return {v for k, v in self.items() if isinstance(v, str) and v.startswith("#")}


def resolve_palette(systems: dict, system_id: str, surface: str) -> Palette:
    sysdef = systems["systems"][system_id]
    base = sysdef["palettes"].get(surface)
    if base is None:
        raise KeyError(f"{system_id} has no {surface} surface; it defines {sorted(sysdef['palettes'])}")
    ratios = systems["ratios"][surface]
    bg, text = base["bg"], base["text"]
    raised = base.get("raised") or mix(text, bg, ratios.get("raised", 0.04))
    p = Palette(
        surface=surface,
        bg=bg,
        raised=raised,
        text=text,
        muted=mix(text, bg, ratios["muted"]),
        rule=mix(text, bg, ratios["rule"]),
        accent=base["accent"],
        accent2=base["accent2"],
        emphasis=base["emphasis"],
    )
    p["accent_text"] = _legible_accent(p["accent"], text, bg)
    p["accent_graphic"] = _legible_accent(p["accent"], text, bg, 3.0)
    p["accent2_graphic"] = _legible_accent(p["accent2"], text, bg, 3.0)
    p["neutral"] = mix(text, bg, 0.55)
    p["on_accent"] = bg if contrast(bg, p["accent"]) >= contrast(text, p["accent"]) else text
    # Data series: restrained. Primary ink, one highlight, one cool, one neutral.
    p["series"] = [text, p["accent_graphic"], p["accent2_graphic"], p["neutral"]]
    return p


def contrast_report(p: Palette) -> list[dict]:
    pairs = [
        ("text on bg", p["text"], p["bg"], 7.0),
        ("muted on bg", p["muted"], p["bg"], 4.5),
        ("accent_text on bg", p["accent_text"], p["bg"], 4.5),
        ("text on raised", p["text"], p["raised"], 7.0),
        ("on_accent on accent", p["on_accent"], p["accent"], 4.5),
    ]
    out = []
    for name, fg, bg, need in pairs:
        ratio = contrast(fg, bg)
        out.append({"pair": name, "fg": fg, "bg": bg, "ratio": round(ratio, 2), "need": need, "pass": ratio >= need})
    return out
