"""CLI: python3 -m foundry <check|build|systems> ..."""
from __future__ import annotations

import argparse
import json
import sys

from . import render
from .systems import contrast_report, load_systems, resolve_palette


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="foundry")
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check", help="run the deterministic gates on a spec")
    c.add_argument("spec")
    b = sub.add_parser("build", help="gates, render, post-checks, receipt")
    b.add_argument("spec")
    b.add_argument("--out", default="out")
    b.add_argument("--formats", default="")
    s = sub.add_parser("systems", help="list the six publication systems and their contrast checks")
    a = ap.parse_args(argv)

    if a.cmd == "systems":
        S = load_systems()
        for sid, d in S["systems"].items():
            for surf in d["palettes"]:
                rep = contrast_report(resolve_palette(S, sid, surf))
                print(f"{sid:34s} {surf:6s} contrast {'ok' if all(r['pass'] for r in rep) else 'FAIL'}  status={d['status']}")
        return 0
    if a.cmd == "check":
        spec, f = render.check(a.spec)
        for x in f:
            print(f"{x.severity.upper():5s} [{x.gate}] {x.where}: {x.message}")
        errs = [x for x in f if x.severity == "error"]
        print(f"{len(errs)} errors, {len(f) - len(errs)} warnings")
        return 1 if errs else 0
    fm = [x for x in a.formats.split(",") if x] or None
    res = render.build(a.spec, a.out, fm)
    for x in res["findings"]:
        print(f"{x['severity'].upper():5s} [{x['gate']}] {x['where']}: {x['message']}")
    if res.get("receipt"):
        r = res["receipt"]
        print(f"{'OK' if res['ok'] else 'BLOCKED'}  {res['out']}  {r['gates']['errors']} errors, {r['gates']['warnings']} warnings, {r['timings_s']['total']}s")
        for o in r["outputs"]:
            print(f"  {o['path']:44s} {o['bytes']:>9,d} B  {o['sha256'][:12]}")
    return 0 if res["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
