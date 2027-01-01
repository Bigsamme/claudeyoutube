"""take*.mp3 + words*.json (ElevenLabs transcripts, in order) -> narration.wav + src/timing.json.   Run with Blender's Python (needs numpy).
Scene cuts come from beats.txt (format: continuity.py), which it also turns into script_storyboard.md and src/storyboard.json: the real seconds, camera and handoff of every beat.
usage: voice.py SLUG      reads night1/SLUG/{script.txt,video.json}; captions use the script's own words, timed by the transcript.
video.json: {"gap": seconds of extra breath before each paragraph, "gaps": {"phrase": seconds}, "lead": frames before the voice, "tail": frames}
  "lead": 0 starts the voice with the first picture: the take's own silence before its first word is cut. Without "lead" (older films) it is 15 frames and nothing is cut.
  "pause": the longest natural pause to keep, in seconds: the silent middle of longer ones is cut (a slow take gets closer to 185 words a minute this way). Without it nothing is cut, and never in or beside another voice.
  "narrator": who reads the film (narrators.py): "documentary_dry", or without it "todd".
  "cast": other voices than the narrator. script.txt says who speaks a paragraph with [voice_role: quote NAME] or [voice_role: secondary NAME]; roles.py has the format and the rules for Shorts and long films.
    Then every speaker has one recording of their own paragraphs, public/voiceover/cast/NAME.mp3 + NAME.json (the narrator's is narrator.mp3), instead of take*.mp3.
    They are cut at the paragraphs and put in the order of the script.
Every clip, a whole recording or one speaker's turn, is brought to -14 LUFS (within 0.5) and -1 dBTP at most BEFORE it is joined to the others (loudness.py). The levels are written to voice_levels.json.
timing.json: {total, voice_lufs, cuts: {scene: frame, ..., end}, words: [{t, s, e, by}]}  (frames at 30 fps; voice starts at frame LEAD; by: the speaker, only for other voices)"""
import difflib, glob, json, os, re, subprocess, sys, wave
import numpy as np
import continuity, loudness, narrators, roles
slug = sys.argv[1]; D = f"night1/{slug}/"; V = D + "public/voiceover/"
cfg = json.load(open(D + "video.json", encoding="utf8"))
SR, FPS, LEAD, TAIL = 48000, 30, cfg.get("lead", 15), cfg.get("tail", 75)
teller = narrators.of(cfg)
norm = lambda s: re.sub(r"[^\w'-]", "", s.lower())
def load(file, words):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", file, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout, np.int16).astype(float)
    raw = json.load(open(words, encoding="utf8"))
    return a, [[w["text"], w["start"], w["end"]] for w in (raw["words"] if isinstance(raw, dict) else raw) if w.get("type", "word") == "word"]
def match(S, W):
    """[from, to] in seconds of every script word S, from the transcript W; words heard differently share the time of the block they fall in"""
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
    return T
cast, spoken = roles.load(D); by, paras = [n for n, _ in spoken], [p.split() for _, p in spoken]
audio, loud, levels, W, off, joins = [], [], [], [], 0.0, []
def add(a, words, who, name):
    """a: the clip as recorded, which decides where to cut; the levelled copy is what is heard"""
    global off
    x, was = loudness.even(a / 32768, name, teller["tone"] if who == "narrator" else loudness.TONE); loud.append(x * 32767); levels.append({"clip": name, "voice": who, "from_s": round(off, 2), "seconds": round(len(a) / SR, 2), **was}); print(f"{name}: {was['raw_lufs']} -> {was['lufs']} LUFS, {was['dbtp']} dBTP")
    W.extend([t, b + off, e + off] for t, b, e in words); audio.append(a); off += len(a) / SR; joins.append(sum(map(len, audio)))
if cast:
    part = {}
    for name in dict.fromkeys(by):
        a, heard = load(V + f"cast/{name}.mp3", V + f"cast/{name}.json"); a = np.concatenate([a, np.zeros(SR // 2)]); mine = [i for i, b in enumerate(by) if b == name]; T = match([w for i in mine for w in paras[i]], heard); k = 0
        for i in mine: part[i] = (a, T[k:k + len(paras[i])]); k += len(paras[i])
    i = 0
    while i < len(paras):
        j = i
        while j + 1 < len(paras) and by[j + 1] == by[i]: j += 1  # paragraphs that follow each other keep the breath between them
        a = part[i][0]; same = [k for k, b in enumerate(by) if b == by[i]]; before = [k for k in same if k < i]; later = [k for k in same if k > j]; b, e = part[i][1][0][0], part[j][1][-1][1]
        b0 = max(0, b - .12, (part[before[-1]][1][-1][1] + b) / 2 if before else 0); e0 = min(len(a) / SR, e + .25, (e + part[later[0]][1][0][0]) / 2 if later else 1e9)
        x = a[int(b0 * SR):int(e0 * SR)]; x = x.copy(); x[:480] *= np.linspace(0, 1, 480); x[-480:] *= np.linspace(1, 0, 480)
        add(x, [[w, s0 - b0, e1 - b0] for k in range(i, j + 1) for w, (s0, e1) in zip(paras[k], part[k][1])], by[i], f"{len(audio) + 1:02}-{by[i]}"); i = j + 1
else:
    for mp3 in sorted(glob.glob(V + "take*.mp3") + glob.glob(V + "take*.wav")): add(*load(mp3, re.sub(r"take(\w+)\.\w+$", r"words\1.json", mp3)), "narrator", os.path.splitext(os.path.basename(mp3))[0])
a, loud = np.concatenate(audio), np.concatenate(loud)
S = [w for p in paras for w in p]; speaker = [b for p, b in zip(paras, by) for _ in p]
starts, n = set(), 0
for p in paras:
    starts.add(n); n += len(p)
T = match(S, W)
gaps = {i: cfg.get("gap", 0.7) for i in starts if i}
K = [norm(w) for w in S]
def find(ph, after=0):
    p = [norm(x) for x in ph.split()]
    for i in range(after, len(K) - len(p) + 1):
        if K[i:i + len(p)] == p: return i
    raise SystemExit(f"phrase not found: {ph!r}")
cfg_gaps = {find(ph): g for ph, g in cfg.get("gaps", {}).items()}; gaps |= cfg_gaps
out, words, trimmed = [], [], 0
last = int(max(0, T[0][0] - .05) * SR) if "lead" in cfg else 0; shift = -last / SR
q, fd = int(.02 * SR), int(.015 * SR)
for i, w in enumerate(S):
    long = T[i][0] - T[i - 1][1] - cfg["pause"] if i and "pause" in cfg and i not in cfg_gaps and speaker[i - 1] == speaker[i] == "narrator" else 0
    if long > .03:
        lo, hi = int((T[i - 1][1] + .02) * SR), int((T[i][0] - .02) * SR); at = list(range(lo, hi, 240))
        rms = [np.sqrt(np.mean(a[k:k + q] ** 2)) for k in at]; m0 = m1 = int(np.argmin(rms)); calm = max(90, 3 * min(rms))
        while m0 and rms[m0 - 1] < calm: m0 -= 1
        while m1 + 1 < len(at) and rms[m1 + 1] < calm: m1 += 1
        cut = min(int(long * SR), at[m1] - at[m0]); c = (at[m0] + at[m1] + q) // 2 - cut // 2
        if cut > .03 * SR:
            s = loud[last:c].copy(); n = min(fd, len(s)); s[len(s) - n:] *= np.linspace(1, 0, n)
            if last: s[:n] *= np.linspace(0, 1, n)  # a cut pause next to a gap can leave less than one fade
            out.append(s); last = c + cut; shift -= cut / SR; trimmed += cut / SR
    if gaps.get(i):
        join = [j for j in joins if T[i - 1][1] * SR - 4800 <= j <= T[i][0] * SR + 4800]  # start of a new recording: cut exactly there
        lo, hi = max(int(T[i - 1][1] * SR) - int(.12 * SR), int((T[i][0] - .6) * SR)), int((T[i][0] + .08) * SR)
        if join: lo, hi = join[0] - q, join[0] - q + 1
        rms = [np.sqrt(np.mean(a[k:k + q] ** 2)) for k in range(lo, hi, 240)]
        c = join[0] if join else lo + 240 * int(np.argmin(rms)) + q // 2
        s = loud[last:c].copy(); n = min(fd, len(s)); s[len(s) - n:] *= np.linspace(1, 0, n)
        if last: s[:n] *= np.linspace(0, 1, n)  # a cut pause next to a gap can leave less than one fade
        out += [s, np.zeros(int(gaps[i] * SR))]; last = c; shift += gaps[i]
        if min(rms) > 60: print("LOUD CUT before", w, round(min(rms)))
    words.append({"t": w, "s": LEAD + round((T[i][0] + shift) * FPS), "e": LEAD + round((T[i][1] + shift) * FPS)} | ({"by": speaker[i]} if speaker[i] != "narrator" else {}))
s = loud[last:].copy()
if len(s) >= fd and last: s[:fd] *= np.linspace(0, 1, fd)
if cfg.get("loop"):
    end_cut = int((T[-1][1] + 0.05) * SR) - last
    if 0 < end_cut < len(s):
        s = s[:end_cut]
        n_fd = min(fd, len(s))
        if n_fd: s[len(s) - n_fd:] *= np.linspace(1, 0, n_fd)
out.append(s)
x = np.concatenate(out)
with wave.open(V + "narration.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(x.astype(np.int16).tobytes())
json.dump({"target_lufs": loudness.TARGET, "most_dbtp": loudness.PEAK, "clips": levels}, open(D + "voice_levels.json", "w", encoding="utf8"), indent=1)
if trimmed: print(f"pauses shortened by {trimmed:.2f} s in all")
eff_tail = min(TAIL, 2) if cfg.get("loop") and "tail" not in cfg else TAIL
total, cuts, after = words[-1]["e"] + eff_tail, {}, 0
if os.path.exists(D + "beats.txt"):
    beats = continuity.parse(open(D + "beats.txt", encoding="utf8").read())
    cam = all(b["declared"] for b in beats)  # every beat names its camera and its anchors: then no act begins while the last word before it is still being said
    for b, i in zip(beats, continuity.locate(beats, words)):
        b["i"] = i
        if b["scene"]["key"] not in cuts: cuts[b["scene"]["key"]] = 0 if not cuts else words[i]["s"] - (2 if i not in starts else max(2, min(12, words[i]["s"] - words[i - 1]["e"])) if cam else 12)
    board = continuity.with_loop(continuity.board(beats, words, cuts, total, slug, size=continuity.size_of(D)), D)
    others = "".join(f" Other voice: {c['who']} (`{k}`, a synthetic voice, words from {c['source']})." for k, c in cast.items())
    md = [f"# {'[' + cfg['niche'] + '] ' if cfg.get('niche') else ''}{cfg.get('title', slug)}\n", f"{total} frames ({total / FPS:.1f} s) at 30 fps. Voice: ElevenLabs \"{teller['name']}\".{others} Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.\n",
          "## Looks\n", "| Scene | Starts | Backdrop and light | Why |", "|---|---|---|---|"]
    for s in {b["scene"]["key"]: b["scene"] for b in beats}.values(): md.append(f"| `{s['key']}` | {cuts[s['key']] / FPS:.1f} s | {s['look']} | {s['why']} |")
    md += ["\n## Beats\n", "| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool |" + (" Camera | From > to | Enters by | Text layer |" if cam else ""), "|---|---|---|---|" + "---|" * (4 * cam)]
    count = {}
    for b, nx, x in zip(beats, beats[1:] + [None], board["beats"]):
        j = nx["i"] if nx else len(words); a0, a1 = words[b["i"]]["s"], words[j]["s"] if nx else total; k = b["scene"]["key"]; count[k] = count.get(k, 0) + 1
        if a1 - a0 > 165 and not b["declared"]: print(f"LONG BEAT {k} {(a1 - a0) / FPS:.1f}s: {' '.join(w['t'] for w in words[b['i']:j])[:70]}")
        said = f"**{words[b['i']]['by']}:** " if "by" in words[b["i"]] else ""
        md.append(f"| {int(a0 / FPS) // 60}:{a0 / FPS % 60:04.1f} ({a0}-{a1}) `{k}` {count[k]} | {said}{' '.join(w['t'] for w in words[b['i']:j])} | {b['act']} | {b['tool']} |" + (f" {x['continuity']['camera_axis']} | {x['continuity']['entry_anchor']} > {x['continuity']['exit_anchor']} | {x['enters'].replace('_', ' ')} | {'captions' if x['text']['layer'] == 'caption' else ' / '.join(x['text'].get('show', ['none']))} |" if cam else ""))
    open(D + "script_storyboard.md", "w", encoding="utf8").write("\n".join(md) + "\n")
    json.dump([s for s in {b["scene"]["key"]: {"key": b["scene"]["key"], "mood": b["scene"]["mood"], "gauge": b["scene"]["gauge"] == "gauge"} for b in beats}.values()], open(D + "src/scenes.json", "w"))
    json.dump(board, open(D + "src/storyboard.json", "w", encoding="utf8"), indent=1, ensure_ascii=False)
    for how, what in continuity.problems(board, json.load(open(D + "qa.json", encoding="utf8")).get("hook") if os.path.exists(D + "qa.json") else None) if cam else (): print(how, what)
cuts["end"] = total
json.dump({"total": total, "voice_lufs": loudness.TARGET, "cuts": cuts, "words": words}, open(D + "src/timing.json", "w", encoding="utf8"))
print(slug, "frames", total, "seconds", round(total / FPS, 2), cuts)
