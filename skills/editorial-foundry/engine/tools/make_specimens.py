"""Generate one specimen publication per canonical system from systems.json and a pinned brand-pack line.

Each specimen is a normal publication.v1 spec, so it passes through the same gates and renderers as any
other publication. It proves that a system resolves its palette, fonts and required elements.

    python3 tools/make_specimens.py --revision <pack commit> --out ../../../examples/editorial-foundry/system-specimens
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from foundry import systems as S  # noqa: E402

REPO = "Starlight-Intelligence/starlight-design-intelligence"
# Verbatim first-party lines from the pinned packs. A specimen asserts nothing beyond what the pack says.
PACK_LINES = {
    "sis": ("brand-packs/sis/DESIGN.md", "Starlight should feel like a future institution that already deserves to exist.", "Opening paragraph"),
    "frankx": ("brand-packs/frankx/DESIGN.md", "FrankX makes ambitious systems legible and usable.", "Experience Thesis"),
    "arcanea": ("brand-packs/arcanea/COPY.md", "Arcanea copy should feel like invitation plus mechanism.", "Opening line"),
}
DISPLAY_FACTS = {
    "starlight-private-office": "A discreet working document for principals and their offices.",
    "starlight-research-institute": "A dated, hedged document where every number sits beside its source.",
    "starlight-intelligence-systems": "The protocol and reference-build voice: exact, structural, inspectable.",
    "starlight-academy": "A teaching document that states what the reader can do afterwards.",
    "frankx-editorial": "A founder-voice document: results first, proof beside the claim.",
    "arcanea-publishing": "A world-building document on the dark surface, grounded in canon files.",
}


def build(sid, sysdef, systems, revision, date):
    surface = sysdef["surfaces"]["document"]
    pal = S.resolve_palette(systems, sid, surface)
    pack = sysdef["brand_pack"].split("/")[-1]
    path, quote, locator = PACK_LINES[pack]
    fonts = systems["fonts"]
    ty = sysdef["type"]

    rows = [[r, pal[k], u] for r, k, u in (
        ("Page", "bg", "Background"), ("Text", "text", "Body copy"), ("Muted", "muted", "Captions, running heads and hairlines"),
("Accent text", "accent_text", "Labels and links on this surface"),
        ("Accent graphic", "accent_graphic", "Bars and highlights"))]
    policy = sysdef["claim_policy"]
    if any(t.lower() in policy.lower() for t in sysdef.get("forbidden_terms", [])):
        policy = "The claim policy names terms this system forbids in its own output, so it is not repeated here. It is recorded in systems.json."
    blocks = [
        {"t": "kicker", "text": "System specimen  ·  " + surface + " surface"},
        {"t": "h1", "text": sysdef["display"]},
        {"t": "lede", "text": DISPLAY_FACTS[sid] + " The system takes its tokens from the " + pack + " brand pack, which says: " + quote + " {C01}"},
        {"t": "facts", "items": [
            {"k": "Owner", "v": sysdef["owner_company"]},
            {"k": "Brand pack", "v": sysdef["brand_pack"]},
            {"k": "Display", "v": fonts[ty["display"]]["family"]},
            {"k": "Text", "v": fonts[ty["sans"]]["family"]},
            {"k": "Data", "v": fonts[ty["mono"]]["family"]},
        ]},
        {"t": "h2", "text": "Palette roles on this surface"},
        {"t": "table", "columns": ["Role", "Value", "Use"], "widths": [1.2, 1.2, 3.0], "rows": rows,
         "caption": "Roles are resolved from the pack tokens. Accent roles are adjusted until they reach the contrast target on this surface."},
        {"t": "h2", "text": "Voice and claims"},
        {"t": "p", "text": sysdef["voice"]},
    ]
    if "references" not in sysdef.get("required_elements", []):
        blocks.append({"t": "p", "text": policy})
    if sysdef.get("open_decisions"):
        blocks.append({"t": "callout", "label": "Open decision", "text": sysdef["open_decisions"][0]})
    if "limitations" in sysdef.get("required_elements", []):
        blocks.append({"t": "h2", "text": "Limitations"})
        blocks.append({"t": "p", "text": "A specimen shows tokens and structure. It carries no research finding."})
    if "references" in sysdef.get("required_elements", []):
        blocks.append({"t": "h3", "text": "Sources"})
        blocks.append({"t": "references"})

    spec = {
        "schema": "starlight.publication.v1",
        "id": "specimen-" + sid,
        "system": sid,
        "kind": "brief",
        "title": sysdef["display"],
        "subtitle": "System specimen",
        "date": date,
        "version": "0.1.0",
        "status": "internal draft" if "publication_status" in sysdef.get("required_elements", []) else "specimen",
        "brief": {
            "audience": "Editors and agents who build publications in this system.",
            "purpose": "Show the palette, type and required elements this system resolves to.",
            "decision": "Whether the system tokens are ready to use for a first publication.",
            "decision_owner": "Frank",
            "action": "Approve or amend the open decision on the specimen.",
            "constraints": ["One page.", "No claim beyond the pinned pack line."],
        },
        "evidence": {
            "sources": [{
                "id": "S01", "title": path.split("/")[-1] + " in the " + pack + " brand pack", "publisher": "Starlight Design Intelligence repository",
                "type": "repo-file", "path": path, "revision": revision,
                "url": f"https://github.com/{REPO}/blob/{revision}/{path}", "retrieved_on": date,
            }],
            "claims": [{
                "id": "C01", "source": "S01", "text": quote, "quote": quote, "locator": locator,
                "verification": "repo-fact", "verified_on": date,
            }],
        },
        "narrative": {
            "thesis": "The system resolves to a legible palette, a font stack and its required elements.",
            "arc": [{"id": "A1", "role": "situation", "message": "Tokens and type for this system", "pages": ["p1"]},
                    {"id": "A2", "role": "next", "message": "Resolve the open decision", "pages": ["p1"]}],
        },
        "pages": [{"id": "p1", "blocks": blocks}],
    }
    if "confidentiality_label" in sysdef.get("required_elements", []):
        spec["confidentiality"] = sysdef["confidentiality_label"]
    if "learning_outcome" in sysdef.get("required_elements", []):
        spec["outcome"] = "Choose the Academy palette and type roles for a lesson handout."
    if "canon_reference" in sysdef.get("required_elements", []):
        spec["canon_refs"] = ["brand-packs/arcanea/SOURCE_AUTHORITY.md"]
    return spec


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--revision", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--date", required=True)
    a = ap.parse_args()
    systems = S.load_systems()
    for sid, sysdef in systems["systems"].items():
        spec = build(sid, sysdef, systems, a.revision, a.date)
        d = Path(a.out) / sid
        d.mkdir(parents=True, exist_ok=True)
        (d / "publication.json").write_text(json.dumps(spec, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(sid)


if __name__ == "__main__":
    main()
