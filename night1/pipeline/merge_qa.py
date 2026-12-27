"""Merge night1/SLUG/qa.A.json .. qa.E.json into one night1/SLUG/qa.json for the whole film.

    python night1/pipeline/merge_qa.py center Center ABCDE
Fails if a part is missing, so a film can never be gated with half its checks.
"""
import json, sys
from pathlib import Path

slug, comp, parts = sys.argv[1:4]
base = Path(__file__).resolve().parents[1] / slug
missing = [p for p in parts if not (base / f"qa.{p}.json").exists()]
if missing:
    sys.exit(f"missing check lists for parts: {', '.join(missing)}")

checks = []
for p in parts:
    q = json.loads((base / f"qa.{p}.json").read_text(encoding="utf-8"))
    print(f"part {p}: {len(q['checks'])} checks")
    if not q["checks"]:
        sys.exit(f"part {p} has no checks")
    checks += q["checks"]

out = {
    "entry": f"night1/{slug}/src/index.ts", "composition": comp, "publicDir": f"night1/{slug}/public",
    "timing": f"night1/{slug}/src/timing.json", "storyboard": f"night1/{slug}/script_storyboard.md",
    "every": 3, "checks": checks,
}
(base / "qa.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"{len(checks)} checks -> night1/{slug}/qa.json")
