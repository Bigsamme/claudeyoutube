"""Joins the six chapter recordings into one narration of exactly TOTAL frames and writes gps/src/timing.json.

Extra silence goes only between paragraphs, so sentences keep their natural pace. Words are the script's own words;
their times come from the ElevenLabs transcript, snapped to where the voice really resumes after a pause.
"""
import difflib
import json
import os
import re
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
VO = os.path.join(ROOT, "public/voiceover")
FPS, TOTAL = 30, 18000
CH = [("hook", "gps_0_hook"), ("ch1", "gps_1_light"), ("ch2", "gps_2_spheres"), ("ch3", "gps_3_clock"), ("ch4", "gps_4_relativity"), ("ch5", "gps_5_errors")]
LEAD = {"hook": 1.0}      # seconds of picture before the voice; the other chapters open with a title
TITLE, TAIL, OUTRO = 3.3, 1.0, 6.0
WEIGHT = {  # breaks that need a longer look at the picture, keyed by the words that end the paragraph
    "at a single point": 2.6, "all of that just to draw one small blue dot": 1.8, "line up is the travel time": 1.0,
    "right where you're standing": 1.8, "correct time": 1.5, "microseconds a day": 1.4, "every day": 1.4, "around": 1.3, "a ruler": 1.4,
}
norm = lambda s: re.sub(r"[^\w' ]", "", s.lower().replace("-", " ")).strip()


def sh(*a):
    return subprocess.run(a, capture_output=True, text=True, check=True)


script = {m[1]: [p.split() for p in m[2].strip().split("\n\n")] for m in re.finditer(r"# (\w+)\n(.*?)(?=\n# |\Z)", open(os.path.join(ROOT, "gps/script.md")).read(), re.S)}
chapters, breaks = [], []
for cid, base in CH:
    mp3 = f"{VO}/{base}.mp3"
    dur = float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3).stdout)
    heard = [w for w in json.load(open(f"{VO}/{base}.words.json"))["words"] if w.get("type", "word") == "word"]
    log = sh("ffmpeg", "-hide_banner", "-i", mp3, "-af", "silencedetect=n=-36dB:d=0.12", "-f", "null", "-").stderr
    quiet = list(zip(map(float, re.findall(r"silence_start: (-?[\d.]+)", log)), map(float, re.findall(r"silence_end: ([\d.]+)", log))))
    for a, b in quiet:
        near = min(heard, key=lambda w: abs(w["start"] - b))
        if abs(near["start"] - b) < 0.25:
            near["start"] = b
    said = [w for p in script[cid] for w in p]
    a, b = [norm(w) for w in said], [norm(w["text"]) for w in heard]
    t = [None] * len(said)
    for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "delete":
            continue
        if op == "replace":
            print(f"{cid}: script {said[i0:i1]} heard {[w['text'] for w in heard[j0:j1]]}")
        for i in range(i0, i1):
            k = j0 + (i - i0) * (j1 - j0) / (i1 - i0)
            w = heard[int(k)]
            s = w["start"] + (k % 1) * (w["end"] - w["start"])
            t[i] = [s, max(s + 0.05, w["end"])]
    miss = [said[i] for i in range(len(said)) if t[i] is None]
    if miss:
        sys.exit(f"{cid}: words missing from the recording: {miss}")
    cuts, i = [], 0
    for n, p in enumerate(script[cid][:-1]):
        i += len(p)
        e, s = t[i - 1][1], t[i][0]
        gap = [q for q in quiet if abs(q[1] - s) < 0.3]
        cut = (gap[0][0] + gap[0][1]) / 2 if gap else (e + s) / 2
        tail = norm(" ".join(p))
        w = next((v for k, v in WEIGHT.items() if tail.endswith(k)), 1.0)
        cuts.append((i, cut, w))
        breaks.append(w)
        if not gap:
            print(f"{cid}: no clear pause before '{said[i]}'")
    chapters.append(dict(id=cid, mp3=mp3, dur=dur, said=said, t=t, cuts=cuts))

fixed = LEAD["hook"] + TITLE * 5 + TAIL * 5 + OUTRO + sum(c["dur"] for c in chapters)
unit = (TOTAL / FPS - fixed) / sum(breaks)
print(f"voice {sum(c['dur'] for c in chapters):.1f}s, extra pause per paragraph {unit:.2f}s")
assert 0.2 < unit < 1.6

at, out, fc, n, srt = 0, [], [], 0, []
inputs = [x for c in chapters for x in ("-i", c["mp3"])]
for ci, c in enumerate(chapters):
    lead = LEAD.get(c["id"], TITLE)
    start = at
    voice = start / FPS + lead
    shift, prev, words, para = 0.0, 0.0, [], [0]
    edges = [(e[1], e[2]) for e in c["cuts"]] + [(c["dur"], 0)]
    for cut, w in edges:
        fc.append(f"[{ci}:a]aresample=48000,pan=mono|c0=c0,atrim={prev:.4f}:{cut:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={cut - prev - 0.008:.4f}:d=0.008,adelay={round((voice + shift + prev) * 1000)}[s{n}]")
        n += 1
        shift += w * unit
        prev = cut
    ks = [e[0] for e in c["cuts"]]
    for i, (w, (s, e)) in enumerate(zip(c["said"], c["t"])):
        d = lead + sum(c["cuts"][j][2] * unit for j in range(len(ks)) if i >= ks[j])
        words.append([w, round((s + d) * FPS), round((e + d) * FPS)])
        srt.append((w, start / FPS + s + d, start / FPS + e + d, i + 1 in ks or i + 1 == len(c["said"])))
    end = TOTAL if ci == len(chapters) - 1 else start + round((lead + c["dur"] + sum(e[2] for e in c["cuts"]) * unit + TAIL) * FPS)
    out.append(dict(id=c["id"], start=start, frames=end - start, voice=round(lead * FPS), paragraphs=[0, *ks], words=words))
    at = end
json.dump(dict(fps=FPS, total=TOTAL, chapters=out), open(f"{ROOT}/gps/src/timing.json", "w"), separators=(",", ":"))
sh("ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc) + ";" + "".join(f"[s{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,apad=whole_dur={TOTAL / FPS},atrim=0:{TOTAL / FPS}[o]", "-map", "[o]", "-c:a", "pcm_s16le", f"{VO}/gps_narration.wav")

os.makedirs(f"{ROOT}/out", exist_ok=True)
ts = lambda s: f"{int(s // 3600):02d}:{int(s // 60) % 60:02d}:{int(s) % 60:02d},{int(s * 1000) % 1000:03d}"
lines, cur = [], []
for w, s, e, last in srt:
    cur.append((w, s, e))
    text = " ".join(q[0] for q in cur)
    if last or re.search(r"[.?!]$", w) or len(text) > 72 or (len(text) > 42 and w.endswith((",", ":"))):
        lines.append((cur[0][1], cur[-1][2], text))
        cur = []
with open(f"{ROOT}/out/gps_explainer_10min.srt", "w") as f:
    for i, (s, e, text) in enumerate(lines):
        e = min(max(e + 0.25, s + 0.9), lines[i + 1][0] - 0.02 if i + 1 < len(lines) else 1e9)
        f.write(f"{i + 1}\n{ts(s)} --> {ts(e)}\n{text}\n\n")
for c in out:
    print(f"{c['id']}: {c['start'] / FPS:7.1f}s  {c['frames']} frames ({c['frames'] / FPS:.1f}s)")
