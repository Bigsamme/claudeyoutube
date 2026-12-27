"""Print narration with frames: python night1/pipeline/say.py SLUG [from_frame to_frame]"""
import json, sys
t = json.load(open(f"night1/{sys.argv[1]}/src/timing.json", encoding="utf8")); a, b = (int(x) for x in (sys.argv[2:4] or (0, 10**9)))
line = []; cuts = {v: k for k, v in t["cuts"].items()}
for w in t["words"]:
    if not a <= w["s"] < b: continue
    if not line: st = w["s"]
    line.append(w["t"])
    if w["t"][-1] in ".?!": print(f"{st:6d} {st/30:7.2f}s  {' '.join(line)}"); line = []
