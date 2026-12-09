"""Write a review record into a build receipt.

    python3 tools/record_review.py out/<id>/receipt.json --provider anthropic --harness claude-code \
        --verdict "..." --independent no --note "..."

`--independent no` records the gap: the reviewer shares the maker's provider.
"""
import argparse
import json
from pathlib import Path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("receipt")
    ap.add_argument("--provider", required=True)
    ap.add_argument("--harness", required=True)
    ap.add_argument("--verdict", required=True)
    ap.add_argument("--independent", choices=["yes", "no"], required=True)
    ap.add_argument("--rounds", type=int, default=1)
    ap.add_argument("--note", default="")
    a = ap.parse_args()
    p = Path(a.receipt)
    r = json.loads(p.read_text())
    r["independent_review"] = {
        "provider": a.provider, "harness": a.harness, "rounds": a.rounds, "verdict": a.verdict,
        "different_provider_from_maker": a.independent == "yes",
        "gap": None if a.independent == "yes" else "Reviewer shares the maker's provider. Not counted as independent sign-off.",
        "note": a.note,
    }
    p.write_text(json.dumps(r, indent=2) + "\n")


if __name__ == "__main__":
    main()
