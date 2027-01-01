"""Estimated times instead of a voice, only for this example: python night1/methods/timing.py"""
import json, sys
from pathlib import Path
D = Path(__file__).resolve().parent; sys.path.insert(0, str(D.parents[0] / "pipeline")); import continuity as c
said = (D / "script.txt").read_text(encoding="utf8").split(); at, words = 0, []
for w in said:
    n = 7 + 1.1 * len(w) * .6; words.append({"t": w, "s": round(at), "e": round(at + n - 1)}); at += n + (7 if w[-1] in ".?!" else 3 if w[-1] in "," else 0)
beats = c.parse((D / "beats.txt").read_text(encoding="utf8")); idx = c.locate(beats, words); cuts = {}
for b, i in zip(beats, idx): cuts.setdefault(b["scene"]["key"], words[i]["s"])
(D / "src/timing.json").write_text(json.dumps({"fps": 30, "total": round(at) + 24, "cuts": cuts, "words": words}) + "\n", encoding="utf8")
b = c.load(D); (D / "script_storyboard.md").write_text("# Ways to make a picture (worked example, estimated times)\n\n| Beat | Voice | On screen | Way |\n|---|---|---|---|\n" + "\n".join(f"| {x['id']} | {x['say']} | {x.get('picture') or x.get('visual') or x.get('screen') or ''} | {next(q.get('method') for q in b['sequences'] if q['scene'] == x['scene'])} |" for x in b["beats"]) + "\n", encoding="utf8")
seen = []; [seen.append(b["scene"]) for b in beats if b["scene"] not in seen]; (D / "src/scenes.json").write_text(json.dumps([{"key": s["key"], "mood": s["mood"], "gauge": False} for s in seen]) + "\n", encoding="utf8")
