"""PPTX export. Draws the solver's primitives as native, editable shapes and text boxes."""
from __future__ import annotations

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, MSO_AUTO_SIZE, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Pt
from lxml import etree

ALIGN = {"left": PP_ALIGN.LEFT, "center": PP_ALIGN.CENTER, "right": PP_ALIGN.RIGHT}
ANCHOR = {"top": MSO_ANCHOR.TOP, "middle": MSO_ANCHOR.MIDDLE, "bottom": MSO_ANCHOR.BOTTOM}


def rgb(h: str) -> RGBColor:
    return RGBColor.from_string(h.lstrip("#").upper())


def _color(ctx, name):
    return rgb(name if name.startswith("#") else ctx.pal[name])


def _alt(shape, text: str):
    el = shape._element
    for tag in ("p:nvSpPr", "p:nvGrpSpPr", "p:nvCxnSpPr"):
        nv = el.find(qn(tag))
        if nv is not None:
            nv.find(qn("p:cNvPr")).set("descr", text)
            return


def draw(ctx, shapes, prims, dx=0.0, dy=0.0):
    for p in prims:
        k = p["k"]
        if k == "rect":
            if p.get("name") == "background":
                continue
            kind = MSO_SHAPE.ROUNDED_RECTANGLE if p.get("r") else MSO_SHAPE.RECTANGLE
            s = shapes.add_shape(kind, Pt(p["x"] + dx), Pt(p["y"] + dy), Pt(p["w"]), Pt(p["h"]))
            if p.get("r"):
                s.adjustments[0] = min(0.5, p["r"] / max(1.0, min(p["w"], p["h"])))
            if p.get("fill"):
                s.fill.solid()
                s.fill.fore_color.rgb = rgb(p["fill"])
            else:
                s.fill.background()
            if p.get("stroke"):
                s.line.color.rgb = rgb(p["stroke"])
                s.line.width = Pt(p.get("sw", 0.75))
            else:
                s.line.fill.background()
            s.shadow.inherit = False
            s.name = p.get("name") or "shape"
        elif k == "dot":
            r = p["r"]
            s = shapes.add_shape(MSO_SHAPE.OVAL, Pt(p["x"] + dx - r), Pt(p["y"] + dy - r), Pt(2 * r), Pt(2 * r))
            s.fill.solid()
            s.fill.fore_color.rgb = rgb(p["fill"])
            s.line.fill.background()
            s.shadow.inherit = False
            s.name = p.get("name") or "point"
        elif k == "line":
            c = shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Pt(p["x1"] + dx), Pt(p["y1"] + dy), Pt(p["x2"] + dx), Pt(p["y2"] + dy))
            c.line.color.rgb = rgb(p["color"])
            c.line.width = Pt(p["w"])
            if p.get("arrow"):
                ln = c.line._get_or_add_ln()
                tail = etree.SubElement(ln, qn("a:tailEnd"))
                tail.set("type", "triangle")
                tail.set("w", "med")
                tail.set("len", "med")
            c.name = p.get("name") or "line"
        elif k == "text":
            tb = shapes.add_textbox(Pt(p["x"] + dx), Pt(p["y"] + dy), Pt(p["w"]), Pt(p["h"]))
            tb.name = p.get("name") or "text"
            tf = tb.text_frame
            tf.word_wrap = True
            tf.auto_size = MSO_AUTO_SIZE.NONE
            tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
            tf.vertical_anchor = ANCHOR[p["valign"]]
            first = True
            for q in p["paras"]:
                para = tf.paragraphs[0] if first else tf.add_paragraph()
                first = False
                para.alignment = ALIGN[q["align"]]
                para.line_spacing = Pt(q["size"] * q["leading"])
                para.space_after = Pt(q["after"])
                para.space_before = Pt(0)
                for r in q["runs"]:
                    run = para.add_run()
                    run.text = r.text
                    f = run.font
                    f.name = q["family"]
                    f.size = Pt(q["size"])
                    f.bold = bool(q.get("bold") or r.bold)
                    f.italic = bool(q.get("italic") or r.italic)
                    if r.cite:
                        f.color.rgb = _color(ctx, "accent_text")
                        run._r.get_or_add_rPr().set("baseline", "30000")
                        f.name = ctx.family("mono")
                    else:
                        f.color.rgb = _color(ctx, q["color"])
        elif k == "group":
            g = shapes.add_group_shape()
            g.name = p.get("name") or "figure"
            draw(ctx, g.shapes, p["prims"], dx + p["x"], dy + p["y"])
            _alt(g, p["alt"])


def build(ctx, spec, solved: list[dict], path: str, system_display: str):
    d = spec.data
    prs = Presentation()
    prs.slide_width, prs.slide_height = Pt(960), Pt(540)
    blank = prs.slide_layouts[6]
    for s in solved:
        slide = prs.slides.add_slide(blank)
        slide.background.fill.solid()
        slide.background.fill.fore_color.rgb = rgb(ctx.pal["bg"])
        draw(ctx, slide.shapes, s["prims"])
        notes = s["notes"] or ""
        slide.notes_slide.notes_text_frame.text = notes
    cp = prs.core_properties
    cp.title = d["title"]
    cp.subject = d["brief"]["purpose"]
    cp.author = system_display
    cp.keywords = f"{spec.system_id}, {spec.kind}, publication.v1"
    cp.comments = f"Built from {spec.path.name} by the Starlight Editorial Foundry. Edit the spec to change content; edit this file for one-off layout work."
    prs.save(path)
