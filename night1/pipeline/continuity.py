"""The storyboard of a film as thoughts carried by a camera, not as clips of a fixed length. Used by voice.py, auto.py, the renderer, the QA gate and scripts/pacing_audit.py.

  python night1/pipeline/continuity.py SLUG            dry run: seconds, camera and handoff of every beat, and what breaks the rules. Writes nothing. Before the voice exists the times are estimates.
  python night1/pipeline/continuity.py SLUG --write    the same, and writes src/storyboard.json again (voice.py does that by itself)

beats.txt, one line per beat under the act it belongs to:
  ## scene | mood | gauge or - | backdrop and light | why | act | method
  first words | what is on screen | media_mode | camera_axis | entry_anchor > exit_anchor | text

A beat is one thought: a 1.5 s punch, or 7 to 9 s of one push or pull. Its length is never typed in: duration_s comes from the voice's own word times.
mood         picks the music: low, tense, warm, bright or alien (sound.mjs).
act          what this part does for the story: hook, scale, mechanism, evidence, payoff... (left out: the scene's name). One scene = one act = ONE camera in one world with one light.
             Two scenes with the same act never follow each other: they are one scene. Another world (a real photo after the 3D shot) is another act, with a name of its own.
method       how the act is made (python night1/pipeline/methods.py lists them): scene_3d, map_dive, simulation, versus... May be left out.
media_mode   blender_3d | archival_plate | continuous_camera_rig (a drawn 2.5D world with a moving camera) | remotion_overlay (something drawn onto the shot that is
             running in this act: a ghost, a ruler, a route; an act of nothing else is a drawn card, which gives a warning)
camera_axis  zoom_out | zoom_in | pan_left | pan_right | tilt_up | tilt_down | orbit | match_cut (the picture changes, the shape in the eye stays)
anchors      what the beat starts on and what it ends on: blast_ring_center > tree_line_horizon. One name alone: the beat stays with that thing. When a beat starts on the
             thing the one before ended on, the picture is handed over (one camera inside an act, a transition between acts). Otherwise it is a hard cut.
             A match_cut can only begin an act.
text         the beat's ONE text layer. Nothing: the captions. Words: this label in the picture (several: A / B), captions off. A dash: no text at all.
"loop": 12 in video.json: when the last beat ends on the anchor the first one starts on, the last 12 frames fly into the first picture, so the Short repeats without a seam.
A film is 1080x1920, or 1920x1080 when video.json says "format": "long".
Films made before 28 December 2026 have three columns (first words | what is on screen | R, B or H). They still work: cuts between scenes, captions always on."""
import json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import engage, methods, niches, roles

ACTS = ("hook", "scale", "mechanism", "evidence", "payoff")  # the usual ones; any short name will do
MOODS = ("low", "tense", "warm", "bright", "alien")  # the music loops of sound.mjs
AXES = ("zoom_out", "zoom_in", "pan_left", "pan_right", "tilt_up", "tilt_down", "orbit", "match_cut")
MEDIA = {"blender_3d": "Blender", "remotion_overlay": "Remotion", "archival_plate": "Real picture", "continuous_camera_rig": "Remotion rig"}
OLD = {"R": "Remotion", "B": "Blender", "H": "Hybrid"}
SHORT, LONG = (1080, 1920), (1920, 1080)
FPS, PACE = 30, 185                              # script words a minute, for estimates before the voice exists
THOUGHT, BLINK = 9.0, 0.8                        # seconds: longer than one thought, too short to be one
WINDOW, SWITCHES = 15.0, 3                       # this many changes of medium without a handoff within so many seconds feel like zapping
FRAMES = {"scale_through": 14, "pan": 10, "anchor_lock": 12}  # length of a handoff; templates/remotion/Handoff.tsx draws them
norm = lambda s: re.sub(r"[^\w'-]", "", s.lower())


def stop(m): raise SystemExit(f"STOPPED: {m}")


def parse(text):
    """The beats of beats.txt in order, still without times."""
    out, scene = [], None
    for n, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("//"): continue
        c = [x.strip() for x in line.lstrip("# ").split("|")]; bad = lambda m: stop(f"beats.txt line {n}: {m}")
        if line.startswith("##"):
            scene = dict(zip(("key", "mood", "gauge", "look", "why"), c)); scene["act"] = c[5] if len(c) > 5 and c[5] else re.sub(r"\d+$", "", c[0])
            if len(c) > 5 and not re.fullmatch(r"[a-z][a-z_]{2,19}", scene["act"]): bad(f"the act is one short name in small letters, such as {', '.join(ACTS)}, not {scene['act']!r}")
            if len(c) > 5 and scene["mood"] not in MOODS: bad(f"mood {scene['mood']!r}: use {', '.join(MOODS)}")
            if len(c) > 6 and c[6]:
                if c[6] not in methods.METHODS: bad(f"method {c[6]!r}: use {', '.join(methods.METHODS)}")
                scene["method"] = c[6]
            continue
        if scene is None: bad("a beat before the first ## line")
        if len(c) < 3: bad("a beat needs: first words | what is on screen | media_mode | camera_axis | entry_anchor > exit_anchor | text")
        beat = {"scene": scene, "first": c[0], "act": c[1]}
        if c[2] in OLD:
            real = re.search(r"\breal (photo|picture|clip|footage)\b|\barchiv", c[1], re.I)
            out.append(beat | {"tool": OLD[c[2]], "declared": False, "text": {"layer": "caption"},
                               "continuity": {"act": scene["act"], "camera_axis": None, "entry_anchor": None, "exit_anchor": None, "media_mode": "archival_plate" if real else "remotion_overlay" if c[2] == "R" else "blender_3d"}}); continue
        if c[2] not in MEDIA: bad(f"media_mode {c[2]!r}: use {', '.join(MEDIA)}")
        if len(c) not in (5, 6): bad(f"{len(c)} columns instead of 5 or 6: first words | what is on screen | media_mode | camera_axis | entry_anchor > exit_anchor | text")
        if c[3] not in AXES: bad(f"camera_axis {c[3]!r}: use {', '.join(AXES)}")
        a = [x.strip() for x in c[4].split(">")]; a = a * 2 if len(a) == 1 else a
        if len(a) != 2 or not all(re.fullmatch(r"[a-z][a-z0-9_]{2,39}", x) for x in a): bad(f"anchors {c[4]!r}: write entry_anchor > exit_anchor, names such as blast_ring_center")
        t = c[5] if len(c) == 6 else ""
        out.append(beat | {"tool": MEDIA[c[2]], "declared": True, "text": {"layer": "none"} if t == "-" else {"layer": "label", "show": [x.strip() for x in t.split(" / ")]} if t and t != "caption" else {"layer": "caption"},
                           "continuity": {"act": scene["act"], "camera_axis": c[3], "entry_anchor": a[0], "exit_anchor": a[1], "media_mode": c[2]}})
    return out


def same_world(m, n):
    """An overlay lies on the shot that runs under it. Any other two media are two worlds."""
    return m == n or "remotion_overlay" in (m, n)


def carries(a, b):
    """The movement that takes beat a over into beat b: a zoom before a pan or tilt, and the new beat's before the old one's. match_cut is how a beat comes in, not how it goes out."""
    axes = [b["continuity"]["camera_axis"], a["continuity"]["camera_axis"]]
    return "match_cut" if axes[0] == "match_cut" else next((x for kind in ("zoom", "pan", "tilt") for x in axes if x.startswith(kind)), "orbit")


def enters(a, b):
    """How the picture gets from beat a to beat b: 'camera' (the same shot goes on), 'scale_through', 'pan', 'anchor_lock' or 'cut'."""
    if a is None: return "opening"
    p, q = a["continuity"], b["continuity"]
    if not q["entry_anchor"] or q["entry_anchor"] != p["exit_anchor"]: return "cut"
    if a["scene"]["key"] == b["scene"]["key"] and same_world(p["media_mode"], q["media_mode"]) and q["camera_axis"] != "match_cut": return "camera"
    axis = carries(a, b); return "scale_through" if axis.startswith("zoom") else "pan" if axis.startswith(("pan", "tilt")) else "anchor_lock"


def locate(beats, words):
    """Index of the word each beat starts with."""
    K, at, out = [norm(w["t"]) for w in words], 0, []
    for b in beats:
        p = [norm(x) for x in b["first"].split()]; i = next((i for i in range(at, len(K) - len(p) + 1) if K[i:i + len(p)] == p), None)
        if i is None: stop(f"phrase not found: {b['first']!r}")
        out.append(i); at = i + 1
    return out


def board(beats, words, cuts, total, film="", timed_by="voice", size=SHORT):
    """The storyboard with real times. words: [{t, s, e}] in frames, cuts: {scene: frame}, size: [width, height] of the film."""
    at, out, seqs = locate(beats, words), [], []; how = {b["scene"]["key"]: b["scene"].get("method") for b in beats}
    for k, b in enumerate(beats):
        i, j = at[k], at[k + 1] if k + 1 < len(beats) else len(words); last = beats[k - 1] if k else None; key = b["scene"]["key"]; first = last is None or last["scene"]["key"] != key
        s, e = words[i]["s"], words[j]["s"] if j < len(words) else total; n = 1 if first else out[-1]["n"] + 1
        if out: out[-1]["to"] = cuts.get(key, s) if first else s
        out.append({"id": f"{key}-{n}", "n": n, "scene": key, "from": cuts.get(key, s) if first else s, "to": total, "start_s": round(s / FPS, 2), "end_s": round(e / FPS, 2), "duration_s": round((e - s) / FPS, 2),
                    "say": " ".join(w["t"] for w in words[i:j]), "visual": b["act"], "text": b["text"], "continuity": b["continuity"], "enters": enters(last, b)})
    for a, b in zip([None, *out], out):
        if a is None or a["scene"] != b["scene"]: seqs.append({"scene": b["scene"], "act": b["continuity"]["act"], "from": b["from"], "to": b["to"], **({"method": how[b["scene"]]} if how.get(b["scene"]) else {}), "beats": [], "media": [], "enter": {"kind": "cut" if b["enters"] == "opening" else b["enters"]}})
        q = seqs[-1]; q["to"] = b["to"]; q["beats"].append(b["id"]); m = b["continuity"]["media_mode"]
        if m not in q["media"]: q["media"].append(m)
        if a and a["scene"] != b["scene"] and q["enter"]["kind"] in FRAMES:
            q["enter"] |= {"frames": min(FRAMES[q["enter"]["kind"]], max(4, (b["to"] - b["from"]) // 2)), "anchor": b["continuity"]["entry_anchor"], "axis": carries(a, b)}
    for b in out: del b["n"]
    return {"schema": 2, "film": film, "fps": FPS, "size": list(size), "total": total, "timed_by": timed_by, "declared": all(b["declared"] for b in beats), "sequences": seqs, "beats": out}


def size_of(folder):
    """[width, height] of a film, by the same rule as roles.py."""
    f = Path(folder) / "video.json"; return LONG if f.exists() and roles.is_long(Path(folder), json.loads(f.read_text(encoding="utf8"))) else SHORT


def with_loop(b, folder):
    """The flight from the last picture into the first (Film.tsx draws it), if video.json asks for it and both hold the same thing."""
    f = Path(folder) / "video.json"; n = int(json.loads(f.read_text(encoding="utf8")).get("loop") or 0) if f.exists() else 0
    if n and b["declared"] and engage.loops(b): b["loop"] = min(n, 24, (b["beats"][-1]["to"] - b["beats"][-1]["from"]) // 2)
    return b


def load(folder):
    """The board of night1/SLUG from beats.txt and src/timing.json; without a voice from script.txt, at 185 words a minute."""
    folder = Path(folder); file = folder / "beats.txt"; timing = folder / "src/timing.json"
    if not file.exists(): stop(f"{folder.name} has no beats.txt")
    beats = parse(file.read_text(encoding="utf8")); size = size_of(folder)
    if not beats: stop("beats.txt has no beats")
    if timing.exists():
        t = json.loads(timing.read_text(encoding="utf8")); return with_loop(board(beats, t["words"], t["cuts"], t["total"], folder.name, size=size), folder)
    if not (folder / "script.txt").exists(): stop(f"{folder.name} has neither a voice (src/timing.json) nor a script.txt")
    said = re.sub(r"\[\s*voice_role[^\]]*\]", " ", niches.TAG.sub("", (folder / "script.txt").read_text(encoding="utf8"))).split(); f = lambda k: round(k * 60 * FPS / PACE)
    words = [{"t": w, "s": f(k), "e": f(k + 1)} for k, w in enumerate(said)]
    return with_loop(board(beats, words, {}, f(len(said)), folder.name, "estimate", size), folder)


def resets(beats):
    """[(from second, to second, how many, [media])]: changes of medium that no anchor hands over, piling up."""
    hard = [(b["start_s"], a["continuity"]["media_mode"], b["continuity"]["media_mode"]) for a, b in zip(beats, beats[1:]) if a["continuity"]["media_mode"] != b["continuity"]["media_mode"] and b["enters"] == "cut"]; spans = []
    for i in range(len(hard)):
        j = max(k for k in range(i, len(hard)) if hard[k][0] - hard[i][0] < WINDOW)
        if j - i + 1 < SWITCHES: continue
        if spans and i <= spans[-1][1]: spans[-1][1] = max(spans[-1][1], j)
        else: spans.append([i, j])
    return [(hard[i][0], hard[j][0], j - i + 1, [hard[i][1], *(h[2] for h in hard[i:j + 1])]) for i, j in spans]


clock = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
short = {"blender_3d": "3D", "remotion_overlay": "drawn card", "archival_plate": "real picture", "continuous_camera_rig": "drawn world"}


def problems(b, hook=None):
    """[(FAIL or WARN, what is wrong and what to do)]. FAIL stops an automatic film."""
    out, beats, seqs = [], b["beats"], b["sequences"]; bad, look = (lambda m: out.append(("FAIL", m))), (lambda m: out.append(("WARN", m)))
    if not b["declared"]:
        old = [x["id"] for x in beats if not x["continuity"]["camera_axis"]]
        look(f"{len(old)} of {len(beats)} beats have no camera and no anchors ({', '.join(old[:4])}{', ...' if len(old) > 4 else ''}): every scene starts with a hard cut")
    for p, q in zip(beats, beats[1:]):
        c, d = p["continuity"], q["continuity"]
        if not (c["exit_anchor"] and d["entry_anchor"]) or c["exit_anchor"] == d["entry_anchor"]: continue
        if p["scene"] == q["scene"]: bad(f"{q['id']} starts on {d['entry_anchor']}, but {p['id']} ended on {c['exit_anchor']}: one act has one camera, it cannot jump. Start on {c['exit_anchor']} or begin a new act")
        elif d["camera_axis"] == "match_cut": bad(f"{q['id']} is a match_cut, but it starts on {d['entry_anchor']} and {p['id']} ended on {c['exit_anchor']}: both need the same anchor")
    for q in seqs if b["declared"] else ():
        mine = [x for x in beats if x["id"] in q["beats"]]; worlds = [m for m in q["media"] if m != "remotion_overlay"]
        if len(worlds) > 1:
            x = next(x for x in mine if x["continuity"]["media_mode"] == worlds[1]); bad(f"{q['scene']} mixes {' and '.join(short[m] for m in worlds)}: one act is one world with one camera. Give {x['id']} a ## line and an act of its own; the shared anchor hands the picture over")
        if not worlds: look(f"{q['scene']} is a drawn card with no world under it: let it stand in the scene before it as a ghost, ruler or outline at true size (templates/remotion/Scale.tsx), or draw it as a continuous_camera_rig")
        for x in mine[1:]:
            if x["continuity"]["camera_axis"] == "match_cut": bad(f"{x['id']} is a match_cut in the middle of an act: begin a new act here, or let the camera move there")
    for p, q in zip(seqs, seqs[1:]):
        if b["declared"] and p["act"] == q["act"]: bad(f"{p['scene']} and {q['scene']} are both '{p['act']}' and follow each other: make them one scene, so that one camera carries both")
    if hook and b["declared"] and hook not in beats[0]["text"].get("show", []): bad(f"the first beat must carry the hook's text: write {hook} in its text column")
    for x in beats:
        if x["duration_s"] > THOUGHT: look(f"{x['id']} runs {x['duration_s']:.1f} s, longer than one thought: split it where the idea turns")
        elif x["duration_s"] < BLINK and b["declared"]: look(f"{x['id']} lasts {x['duration_s']:.1f} s: join it to its neighbour")
    hard = [q["enter"]["kind"] == "cut" for q in seqs[1:]]
    if b["declared"]:
        for i in range(1, len(hard)):
            if hard[i - 1] and hard[i] and not (i > 1 and hard[i - 2]): look(f"hard cuts into {seqs[i]['scene']} and {seqs[i + 1]['scene']}, one after the other: let one of them start on the thing the act before it ended on")
    for q in seqs:
        if (m := q.get("method")) and (want := methods.METHODS[m][0]) != "remotion_overlay" and want not in q["media"]: look(f"{q['scene']} is made as {m}, which is {want}, but its beats say {' and '.join(q['media'])}")
    for s, e, n, media in resets(beats): look(f"{n} changes of medium without a handoff from {clock(s)} to {clock(e)} ({' > '.join(short[m] for m in media)}): stay in one world, or give both sides the same anchor")
    for m in engage.hints(b): look(m)
    return out


def plates(b):
    """{scene: frames} for acts with Blender shots: one plate per act, with the frames its last handoff still needs."""
    out = {}
    for q, nx in zip(b["sequences"], [*b["sequences"][1:], None]):
        if "blender_3d" in q["media"]: out[q["scene"]] = q["to"] - q["from"] + (nx["enter"].get("frames", 0) if nx else 0)
    return out


def table(b):
    n = [x["duration_s"] for x in b["beats"]]
    L = [f"{b['film']}: {b['total'] / FPS:.1f} s, {len(b['sequences'])} acts, {len(n)} beats of {min(n):.1f} to {max(n):.1f} s ({'from the voice' if b['timed_by'] == 'voice' else 'estimated, no voice yet'}), {engage.pace(b):.1f} beats in 10 s (Blast 3.9)" + (f", loops in {b['loop']} frames" if b.get("loop") else "")]
    for q in b["sequences"]:
        e = q["enter"]; L.append(f"\n  {q['act'].upper()} ({q['scene']}{', ' + q['method'] if q.get('method') else ''}), {clock(q['from'] / FPS)} to {clock(q['to'] / FPS)}: " + ("the opening" if q is b["sequences"][0] else "enters with a hard cut" if e["kind"] == "cut" else f"{e['kind'].replace('_', ' ')} on {e['anchor']}, {e['frames']} frames"))
        for x in (x for x in b["beats"] if x["id"] in q["beats"]):
            c = x["continuity"]; t = x["text"]; L.append(f"    {x['duration_s']:4.1f} s  {(c['camera_axis'] or '-'):9} {(c['entry_anchor'] or '-') + ' > ' + (c['exit_anchor'] or '-'):42} {short[c['media_mode']]:12} {'captions' if t['layer'] == 'caption' else ' / '.join(t.get('show', ['no text'])):24} {x['say'][:44]}")
    if b["declared"] and plates(b): L.append("\n  Blender, one plate per act: " + " ".join(f"{k}={v}" for k, v in plates(b).items()))
    return "\n".join(L)


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if len(a) != 1: sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf8"); d = Path(__file__).resolve().parents[1] / a[0]; b = load(d); q = d / "qa.json"
    found = problems(b, json.loads(q.read_text(encoding="utf8")).get("hook") if q.exists() else None); print(table(b)); print()
    for s, m in found: print(f"{s}  {m}")
    print(f"{'BLOCKED' if any(s == 'FAIL' for s, _ in found) else 'OK'}: {sum(s == 'FAIL' for s, _ in found)} to fix, {sum(s == 'WARN' for s, _ in found)} to look at")
    if "--write" in sys.argv:
        if b["timed_by"] != "voice": stop("no voice yet: nothing written")
        (d / "src/storyboard.json").write_text(json.dumps(b, indent=1, ensure_ascii=False) + "\n", encoding="utf8"); print(f"night1/{a[0]}/src/storyboard.json written")
    sys.exit(any(s == "FAIL" for s, _ in found))
