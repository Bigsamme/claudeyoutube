"""take*.mp3 + words*.json (ElevenLabs transcripts, in order) -> narration.wav + src/timing.json.   Run with Blender's Python (needs numpy).
Scene cuts come from beats.txt, which it also turns into script_storyboard.md.
usage: voice.py SLUG      reads night1/SLUG/{script.txt,video.json}; captions use the script's own words, timed by the transcript.
video.json: {"gap": seconds of extra breath before each paragraph, "gaps": {"phrase": seconds}, "tail": frames}
timing.json: {total, cuts: {scene: frame, ..., end}, words: [{t, s, e}]}  (frames at 30 fps; voice starts at frame LEAD)"""
import difflib, glob, json, re, subprocess, sys, wave
import numpy as np
slug = sys.argv[1]; D = f"night1/{slug}/"; V = D + "public/voiceover/"
cfg = json.load(open(D + "video.json", encoding="utf8"))
SR, FPS, LEAD, TAIL = 48000, 30, 15, cfg.get("tail", 75)
norm = lambda s: re.sub(r"[^\w'-]", "", s.lower())
audio, W, off, joins = [], [], 0.0, []
for mp3 in sorted(glob.glob(V + "take*.mp3") + glob.glob(V + "take*.wav")):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout, np.int16).astype(float)
    raw = json.load(open(re.sub(r"take(\w+)\.\w+$", r"words\1.json", mp3), encoding="utf8"))
    for w in (raw["words"] if isinstance(raw, dict) else raw):
        if w.get("type", "word") == "word":
            W.append([w["text"], w["start"] + off, w["end"] + off])
    audio.append(a); off += len(a) / SR; joins.append(sum(map(len, audio)))
a = np.concatenate(audio)
# time every script word from the transcript; words heard differently share the time of the block they fall in
paras = [p.split() for p in open(D + "script.txt", encoding="utf8").read().strip().split("\n\n")]
S = [w for p in paras for w in p]
starts, n = set(), 0
for p in paras:
    starts.add(n); n += len(p)
m = difflib.SequenceMatcher(None, [norm(w) for w in S], [norm(w[0]) for w in W], autojunk=False)
T = [None] * len(S)
for tag, i0, i1, j0, j1 in m.get_opcodes():
    if tag == "equal":
        for i, j in zip(range(i0, i1), range(j0, j1)): T[i] = [W[j][1], W[j][2]]
    elif i1 > i0:
        print("differs: script", S[i0:i1], "heard", [w[0] for w in W[j0:j1]])
        b = W[j0][1] if j1 > j0 else (W[j0 - 1][2] if j0 else 0); e = W[j1 - 1][2] if j1 > j0 else (W[j0][1] if j0 < len(W) else b + .3)
        L = np.cumsum([0] + [len(w) + 1 for w in S[i0:i1]]); L = L / L[-1]
        for k, i in enumerate(range(i0, i1)): T[i] = [b + (e - b) * L[k], b + (e - b) * L[k + 1]]
    elif j1 > j0:
        print("extra heard:", [w[0] for w in W[j0:j1]])
gaps = {i: cfg.get("gap", 0.7) for i in starts if i}
K = [norm(w) for w in S]
def find(ph, after=0):
    p = [norm(x) for x in ph.split()]
    for i in range(after, len(K) - len(p) + 1):
        if K[i:i + len(p)] == p: return i
    raise SystemExit(f"phrase not found: {ph!r}")
for ph, g in cfg.get("gaps", {}).items(): gaps[find(ph)] = g
out, last, shift, words = [], 0, 0.0, []
q, fd = int(.02 * SR), int(.015 * SR)
for i, w in enumerate(S):
    if gaps.get(i):
        join = [j for j in joins if T[i - 1][1] * SR - 4800 <= j <= T[i][0] * SR + 4800]  # start of a new recording: cut exactly there
        lo, hi = max(int(T[i - 1][1] * SR) - int(.12 * SR), int((T[i][0] - .6) * SR)), int((T[i][0] + .08) * SR)
        if join: lo, hi = join[0] - q, join[0] - q + 1
        rms = [np.sqrt(np.mean(a[k:k + q] ** 2)) for k in range(lo, hi, 240)]
        c = join[0] if join else lo + 240 * int(np.argmin(rms)) + q // 2
        s = a[last:c].copy(); s[-fd:] *= np.linspace(1, 0, fd)
        if last: s[:fd] *= np.linspace(0, 1, fd)
        out += [s, np.zeros(int(gaps[i] * SR))]; last = c; shift += gaps[i]
        if min(rms) > 60: print("LOUD CUT before", w, round(min(rms)))
    words.append({"t": w, "s": LEAD + round((T[i][0] + shift) * FPS), "e": LEAD + round((T[i][1] + shift) * FPS)})
s = a[last:].copy(); s[:fd] *= np.linspace(0, 1, fd); out.append(s)
x = np.concatenate(out)
with wave.open(V + "narration.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(x.astype(np.int16).tobytes())
total, cuts, after = words[-1]["e"] + TAIL, {}, 0
import os
beats, scene = [], None
if os.path.exists(D + "beats.txt"):  # "## scene | mood | gauge or - | backdrop and light | why" then "first words | what is on screen | tool"
    for line in open(D + "beats.txt", encoding="utf8"):
        line = line.strip()
        if not line or line.startswith("//"): continue
        c = [x.strip() for x in line.lstrip("# ").split("|")]
        if line.startswith("##"): scene = dict(zip(("key", "mood", "gauge", "look", "why"), c)); continue
        after = find(c[0], after)
        if scene["key"] not in cuts: cuts[scene["key"]] = 0 if not cuts else words[after]["s"] - (12 if after in starts else 2)
        beats.append({"scene": scene, "i": after, "act": c[1], "tool": c[2]}); after += 1
    names = {"R": "Remotion", "B": "Blender", "H": "Hybrid"}
    md = [f"# {cfg.get('title', slug)}\n", f"{total} frames ({total / FPS:.1f} s) at 30 fps. Voice: ElevenLabs \"Todd\". Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.\n",
          "## Looks\n", "| Scene | Starts | Backdrop and light | Why |", "|---|---|---|---|"]
    for s in {b["scene"]["key"]: b["scene"] for b in beats}.values(): md.append(f"| `{s['key']}` | {cuts[s['key']] / FPS:.1f} s | {s['look']} | {s['why']} |")
    md += ["\n## Beats\n", "| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool |", "|---|---|---|---|"]
    count = {}
    for b, nx in zip(beats, beats[1:] + [None]):
        j = nx["i"] if nx else len(words); a0, a1 = words[b["i"]]["s"], words[j]["s"] if nx else total; k = b["scene"]["key"]; count[k] = count.get(k, 0) + 1
        if a1 - a0 > 165: print(f"LONG BEAT {k} {(a1 - a0) / FPS:.1f}s: {' '.join(w['t'] for w in words[b['i']:j])[:70]}")
        md.append(f"| {int(a0 / FPS) // 60}:{a0 / FPS % 60:04.1f} ({a0}-{a1}) `{k}` {count[k]} | {' '.join(w['t'] for w in words[b['i']:j])} | {b['act']} | {names[b['tool']]} |")
    open(D + "script_storyboard.md", "w", encoding="utf8").write("\n".join(md) + "\n")
    json.dump([s for s in {b["scene"]["key"]: {"key": b["scene"]["key"], "mood": b["scene"]["mood"], "gauge": b["scene"]["gauge"] == "gauge"} for b in beats}.values()], open(D + "src/scenes.json", "w"))
cuts["end"] = total
json.dump({"total": total, "cuts": cuts, "words": words}, open(D + "src/timing.json", "w", encoding="utf8"))
print(slug, "frames", total, "seconds", round(total / FPS, 2), cuts)
