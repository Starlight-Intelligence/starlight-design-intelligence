"""Geometry shared by every backend: text fitting, charts, diagrams, slide layouts.

All coordinates are points (1/72 in). A slide canvas is 960 x 540 pt (13.333 x 7.5 in).
The solver returns primitives; HTML, PPTX and SVG draw the same primitives, so a slide
looks the same in every file and the fit check runs once, with real glyph widths.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field

from . import fonts as F
from . import richtext
from .systems import Palette, mix

SW, SH = 960.0, 540.0
SUP = 0.7  # superscript size ratio for citation numbers


@dataclass
class Ctx:
    spec: object
    systems: dict
    sysdef: dict
    pal: Palette
    surface: str
    findings: list = field(default_factory=list)

    @property
    def type(self) -> dict:
        return self.sysdef["type"]

    def font_id(self, role: str) -> str:
        return self.type[role]

    def family(self, role: str) -> str:
        return self.systems["fonts"][self.type[role]]["family"]

    def flag(self, where: str, msg: str, severity: str = "error"):
        from .spec import Finding
        self.findings.append(Finding("fit", severity, where, msg))


# ---- text measurement ------------------------------------------------------

def _tokens(runs, role_font, size, bold_default=False):
    """Split runs into (word, width, trailing_space_width) tokens with per-run styling."""
    toks = []
    for r in runs:
        if r.cite:
            w = F.text_width_pt(r.text, role_font, size * SUP, False, False)
            if toks:
                t = toks[-1]
                toks[-1] = (t[0] + r.text, t[1] + w, t[2])
            else:
                toks.append((r.text, w, 0))
            continue
        bold = r.bold or bold_default
        words = r.text.split(" ")
        for i, w in enumerate(words):
            if w == "" and i not in (0, len(words) - 1):
                continue
            width = F.text_width_pt(w, role_font, size, bold, r.italic)
            space = F.text_width_pt(" ", role_font, size, bold, r.italic)
            toks.append((w, width, space))
    return toks


def count_lines(runs, role_font, size, width, bold=False) -> int:
    width = width * 0.97  # slack: LibreOffice and PowerPoint wrap a little earlier than Chromium
    lines, cur = 1, 0.0
    for word, w, sp in _tokens(runs, role_font, size, bold):
        if word == "" and cur == 0:
            continue
        if cur == 0:
            cur = w
        elif cur + sp + w <= width:
            cur += sp + w
        else:
            lines += 1
            cur = w
    return lines


def para_height(ctx: Ctx, p: dict, width: float, scale: float = 1.0) -> float:
    role = p.get("role", "sans")
    size = p["size"] * scale
    runs = ctx.spec.cites.runs(p["text"])
    n = count_lines(runs, ctx.font_id(role), size, width, p.get("bold", False))
    return n * size * p.get("leading", 1.35) + p.get("after", 0) * scale


# ---- primitives -------------------------------------------------------------

def rect(x, y, w, h, fill=None, stroke=None, sw=0.75, r=0, name=""):
    return {"k": "rect", "x": x, "y": y, "w": w, "h": h, "fill": fill, "stroke": stroke, "sw": sw, "r": r, "name": name}


def line(x1, y1, x2, y2, color, w=0.75, arrow=False, name=""):
    return {"k": "line", "x1": x1, "y1": y1, "x2": x2, "y2": y2, "color": color, "w": w, "arrow": arrow, "name": name}


def text(ctx: Ctx, where: str, x, y, w, h, paras: list[dict], valign="top", name="", shrink=True) -> dict:
    """Fit paragraphs into a box. Shrinks to 80% before it reports an overflow."""
    scale = 1.0
    if shrink:  # a single word wider than the box would overflow it however many lines are free
        for p in paras:
            widest = max((t[1] for t in _tokens(ctx.spec.cites.runs(p["text"]), ctx.font_id(p.get("role", "sans")), p["size"], p.get("bold", False))), default=0)
            if widest > w * 0.97:
                scale = min(scale, w * 0.97 / widest)
    if scale < 0.7:
        ctx.flag(where, f"a word in '{paras[0]['text'][:48]}' is wider than its {w:.0f}pt box")
        scale = 0.7
    need = sum(para_height(ctx, p, w, scale) for p in paras)
    while need > h and shrink and scale > 0.8:
        scale -= 0.04
        need = sum(para_height(ctx, p, w, scale) for p in paras)
    if need > h + 0.5:
        ctx.flag(where, f"text needs {need:.0f}pt in a {h:.0f}pt box ('{paras[0]['text'][:48]}')")
    out = []
    for p in paras:
        q = dict(p)
        q["size"] = p["size"] * scale
        q["runs"] = ctx.spec.cites.runs(p["text"])
        q["font"] = ctx.font_id(p.get("role", "sans"))
        q["family"] = ctx.family(p.get("role", "sans"))
        out.append(q)
    return {"k": "text", "x": x, "y": y, "w": w, "h": h, "paras": out, "valign": valign, "name": name, "used": need}


def P(text_, size, role="sans", color="text", bold=False, italic=False, align="left", leading=1.35, after=0, track=0.0):
    return {"text": text_, "size": size, "role": role, "color": color, "bold": bold, "italic": italic,
            "align": align, "leading": leading, "after": after, "track": track}


# ---- charts -----------------------------------------------------------------

def fmt(v: float, pattern: str) -> str:
    return pattern.format(v=v)


def _nice_log_ticks(lo, hi):
    a, b = math.floor(math.log10(lo)), math.ceil(math.log10(hi))
    return [10 ** k for k in range(a, b + 1)]


def _nice_ticks(top_v: float) -> list[float]:
    step = 10 ** math.floor(math.log10(top_v / 4))
    for m in (1, 2, 2.5, 5, 10):
        if top_v / (step * m) <= 5:
            step *= m
            break
    return [round(step * k, 10) for k in range(0, int(top_v / step + 1e-9) + 1)]


def chart_primitives(ctx: Ctx, where: str, ch: dict, ds: dict, w: float, h: float, fs: float = 1.0) -> list[dict]:
    """Chart as primitives (rect, line, text) in a w x h box at origin."""
    pal = ctx.pal
    rows = ds["rows"]
    pat = ch.get("value_format", "{v:g}")
    hi = set(ch.get("highlight", []))
    log = ch.get("scale") == "log"
    out: list[dict] = []
    lab_pt, val_pt = 10.5 * fs, 10.5 * fs
    sans = ctx.font_id("sans")
    mono = ctx.font_id("mono")

    def label(x, y, ww, hh, s, size, color, align="left", role="mono", bold=False, valign="middle"):
        return text(ctx, where, x, y, ww, hh, [P(s, size, role, color, bold=bold, align=align, leading=1.1)], valign=valign, shrink=False)

    vals = [r["value"] for r in rows]
    vmax, vmin = max(vals), min(vals)
    vmax = ch.get("scale_max", vmax) if not log else vmax
    if not log and vmax <= 0:
        vmax = 1.0  # an all-zero series still needs an axis
    if ch["type"] == "bar":
        lw = max(F.text_width_pt(r["label"], sans, lab_pt) for r in rows) + 24
        lw = min(lw, w * 0.42)
        right = max(F.text_width_pt(fmt(v, pat), mono, val_pt) for v in vals) + 10
        x0, x1 = lw, w - right
        ax_h = 22
        rh = (h - ax_h) / len(rows)
        bh = rh * 0.56

        def X(v):
            if log:
                lo = 10 ** math.floor(math.log10(vmin))
                hi_ = 10 ** math.ceil(math.log10(vmax))
                return x0 + (math.log10(v) - math.log10(lo)) / (math.log10(hi_) - math.log10(lo)) * (x1 - x0)
            return x0 + v / (vmax * 1.0) * (x1 - x0)
        for t in (_nice_log_ticks(vmin, vmax) if log else _nice_ticks(vmax)):
            tx = X(t)
            if tx > x1 + 1:
                continue
            out.append(line(tx, 0, tx, h - ax_h, pal["rule"], 0.5))
            out.append(label(tx - 30, h - ax_h + 4, 60, 14, fmt(t, "{v:g}"), 9, "muted", "center"))
        out.append(line(x0, 0, x0, h - ax_h, pal["muted"], 0.75))
        for i, r in enumerate(rows):
            cy = i * rh + rh / 2
            col = pal["accent_graphic"] if r["label"] in hi else pal["neutral"]
            bx1 = X(r["value"]) if log else X(r["value"])
            out.append(rect(x0, cy - bh / 2, max(bx1 - x0, 1.5), bh, fill=col, name=f"bar {r['label']}"))
            out.append(label(0, cy - rh / 2, lw - 10, rh, r["label"], lab_pt, "text", "right", role="sans"))
            out.append(label(bx1 + 6, cy - rh / 2, right + 40, rh, fmt(r["value"], pat), val_pt, "text", "left", bold=r["label"] in hi))
        return out
    if ch["type"] == "column":
        n = len(rows)
        top, bot, left = 18, 34, 38
        pw = (w - left) / n
        bw = min(pw * 0.58, 70)
        base = h - bot
        ph = base - top

        def Y(v):
            if log:
                lo = 10 ** math.floor(math.log10(vmin))
                hi_ = 10 ** math.ceil(math.log10(vmax))
                return base - (math.log10(v) - math.log10(lo)) / (math.log10(hi_) - math.log10(lo)) * ph
            return base - v / vmax * ph
        for t in (_nice_log_ticks(vmin, vmax) if log else _nice_ticks(vmax)):
            ty = Y(t)
            if ty < top - 1:
                continue
            out.append(line(left, ty, w, ty, pal["rule"], 0.5))
            out.append(label(0, ty - 7, left - 6, 14, fmt(t, "{v:g}"), 9, "muted", "right"))
        out.append(line(left, base, w, base, pal["muted"], 0.75))
        for i, r in enumerate(rows):
            cx = left + i * pw + pw / 2
            col = pal["accent_graphic"] if r["label"] in hi else pal["neutral"]
            y = Y(r["value"])
            out.append(rect(cx - bw / 2, y, bw, base - y, fill=col, name=f"column {r['label']}"))
            out.append(label(cx - pw / 2, y - 16, pw, 14, fmt(r["value"], pat), val_pt, "text", "center", bold=r["label"] in hi))
            out.append(label(cx - pw / 2, base + 4, pw, 28, r["label"], 9.5, "muted", "center", role="sans", valign="top"))
        return out
    # line chart
    n = len(rows)
    left, right_, top, bot = 36, 18, 22, 38
    pw, ph = w - left - right_, h - top - bot
    xs = [r.get("x") for r in rows]
    numeric_x = all(isinstance(x, (int, float)) for x in xs)
    xmin, xmax = (min(xs), max(xs)) if numeric_x else (0, n - 1)

    def XX(i, r):
        v = r["x"] if numeric_x else i
        return left + (v - xmin) / (xmax - xmin or 1) * pw
    if log:
        lo = 10 ** math.floor(math.log10(vmin))
        hi_ = 10 ** math.ceil(math.log10(vmax))

        def YY(v):
            return top + ph - (math.log10(v) - math.log10(lo)) / (math.log10(hi_) - math.log10(lo)) * ph
        ticks = _nice_log_ticks(vmin, vmax)
    else:
        top_v = vmax * 1.1

        def YY(v):
            return top + ph - v / top_v * ph
        step = 10 ** math.floor(math.log10(top_v / 4))
        for m in (1, 2, 2.5, 5, 10):
            if top_v / (step * m) <= 5:
                step *= m
                break
        ticks = [step * k for k in range(0, int(top_v / step) + 1)]
    for t in ticks:
        ty = YY(t) if (t > 0 or not log) else top + ph
        out.append(line(left, ty, left + pw, ty, pal["rule"], 0.5))
        out.append(label(0, ty - 7, left - 6, 14, fmt(t, "{v:g}"), 9, "muted", "right"))
    pts = [(XX(i, r), YY(r["value"])) for i, r in enumerate(rows)]
    for a, b in zip(pts, pts[1:]):
        out.append(line(a[0], a[1], b[0], b[1], pal["accent_graphic"], 2.0))
    for (px, py), r in zip(pts, rows):
        out.append({"k": "dot", "x": px, "y": py, "r": 3.4, "fill": pal["accent_graphic"], "name": f"point {r['label']}"})
        out.append(label(px - 30, py - 20, 60, 14, fmt(r["value"], pat), 9.5, "text", "center"))
    for i, r in enumerate(rows):
        if n <= 8 or i % math.ceil(n / 8) == 0:
            px = pts[i][0]
            out.append(label(px - 34, top + ph + 6, 68, 28, r["label"], 9, "muted", "center", role="sans", valign="top"))
    return out


# ---- diagrams ---------------------------------------------------------------

def diagram_primitives(ctx: Ctx, where: str, dg: dict, w: float, h: float, fs: float = 1.0) -> list[dict]:
    pal = ctx.pal
    nodes = dg["nodes"]
    n = len(nodes)
    out: list[dict] = []
    if dg["type"] == "layers":
        gap = 8
        bh = (h - gap * (n - 1)) / n
        for i, nd in enumerate(nodes):
            y = i * (bh + gap)
            emph = nd.get("emphasis")
            fill = pal["accent_graphic"] if emph else pal["raised"]
            tcol = "on_accent" if emph else "text"
            dcol = "on_accent" if emph else "muted"
            out.append(rect(0, y, w, bh, fill=fill, stroke=None if emph else pal["rule"], r=4, name=f"layer {nd['label']}"))
            out.append(text(ctx, where, 18, y + 4, w * 0.40, bh - 8, [P(nd["label"], 14 * fs, "sans", tcol, bold=True, leading=1.15)], valign="middle"))
            if nd.get("detail"):
                out.append(text(ctx, where, w * 0.45, y + 4, w * 0.52, bh - 8, [P(nd["detail"], 12 * fs, "sans", dcol, leading=1.25)], valign="middle"))
        return out
    if dg["type"] == "flow":
        gap = 30
        bw = (w - gap * (n - 1)) / n
        cap_h = min(h, 150 if fs > 1 else 130)
        widest = 0.0
        for nd in nodes:  # one type size for every box: the longest word sets it
            widest = max(widest, F.text_width_pt(nd["label"].split()[0] if nd["label"] else "", ctx.font_id("sans"), 13.5 * fs, True))
            for wd in (nd.get("detail") or "").split():
                widest = max(widest, F.text_width_pt(wd, ctx.font_id("sans"), 11 * fs))
        fs *= min(1.0, ((w - gap * (n - 1)) / n - 20) * 0.95 / widest) if widest else 1.0

        def _need(nd):
            ps = [P(nd["label"], 13.5 * fs, "sans", "text", bold=True, leading=1.15, after=5)]
            if nd.get("detail"):
                ps.append(P(nd["detail"], 11 * fs, "sans", "muted", leading=1.25))
            return sum(para_height(ctx, q, bw - 20) for q in ps)
        bh = max(72.0 * (1.25 if cap_h > 130 else 1.0), min(cap_h, max(_need(nd) for nd in nodes) + 24))
        y0 = (h - bh) / 2
        for i, nd in enumerate(nodes):
            x = i * (bw + gap)
            emph = nd.get("emphasis")
            fill = pal["accent_graphic"] if emph else pal["raised"]
            tcol = "on_accent" if emph else "text"
            dcol = "on_accent" if emph else "muted"
            out.append(rect(x, y0, bw, bh, fill=fill, stroke=None if emph else pal["rule"], r=4, name=f"step {nd['label']}"))
            paras = [P(nd["label"], 13.5 * fs, "sans", tcol, bold=True, leading=1.15, after=5)]
            if nd.get("detail"):
                paras.append(P(nd["detail"], 11 * fs, "sans", dcol, leading=1.25))
            out.append(text(ctx, where, x + 10, y0 + 8, bw - 20, bh - 16, paras, valign="top"))
            if i < n - 1:
                out.append(line(x + bw + 4, y0 + bh / 2, x + bw + gap - 4, y0 + bh / 2, pal["muted"], 1.25, arrow=True))
        return out
    # hub: node 0 centre, others left and right
    cw, ch_ = w * 0.30, min(h * 0.34, 96)
    cx, cy = (w - cw) / 2, (h - ch_) / 2
    out.append(rect(cx, cy, cw, ch_, fill=pal["accent_graphic"], r=4, name=f"hub {nodes[0]['label']}"))
    paras = [P(nodes[0]["label"], 15 * fs, "sans", "on_accent", bold=True, leading=1.15, after=3)]
    if nodes[0].get("detail"):
        paras.append(P(nodes[0]["detail"], 11 * fs, "sans", "on_accent", leading=1.25))
    out.append(text(ctx, where, cx + 12, cy + 8, cw - 24, ch_ - 16, paras, valign="middle"))
    sides = {"L": [], "R": []}
    for i, nd in enumerate(nodes[1:]):
        sides["L" if i % 2 == 0 else "R"].append(nd)
    sw_ = w * 0.30
    for side, items in sides.items():
        m = len(items)
        if not m:
            continue
        gh = 8
        nh = min((h - gh * (m - 1)) / m, 78)
        total = m * nh + gh * (m - 1)
        y_start = (h - total) / 2
        x = 0 if side == "L" else w - sw_
        for j, nd in enumerate(items):
            y = y_start + j * (nh + gh)
            out.append(rect(x, y, sw_, nh, fill=pal["raised"], stroke=pal["rule"], r=4, name=f"node {nd['label']}"))
            paras = [P(nd["label"], 12.5 * fs, "sans", "text", bold=True, leading=1.15, after=2)]
            if nd.get("detail"):
                paras.append(P(nd["detail"], 10.5 * fs, "sans", "muted", leading=1.2))
            out.append(text(ctx, where, x + 10, y + 5, sw_ - 20, nh - 10, paras, valign="middle"))
            ex = x + sw_ if side == "L" else x
            tx = cx if side == "L" else cx + cw
            out.append(line(ex, y + nh / 2, tx, cy + ch_ / 2, pal["muted"], 1.0))
    return out
