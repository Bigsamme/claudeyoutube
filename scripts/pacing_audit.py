"""Pacing and silence audit of a finished StrataCurious film: stagnation, medium resets, dead air, loudness, voice rhythm, places for a sound.

  python scripts/pacing_audit.py out/film.mp4                     saves out/audits/audit_film.md and .json
  python scripts/pacing_audit.py out/film.mp4 --words words.json  word times from WhisperX, ElevenLabs or a film's src/timing.json, counted from the start of the film
  python scripts/pacing_audit.py out/film.mp4 --read-only         shows the same report and saves nothing

The film is only ever read, never changed. For films made by night1/pipeline the word times, planned silences and existing sounds are found by themselves.
PASS: all good. WARN: look at it. FAIL: fix it before uploading. Exit code 0, 0 and 1; 2 for a wrong input.

Stagnation: there is no longest allowed clip. A shot may run as long as its thought does, as long as something carries it. A stretch only counts as stagnant while it has none of these:
  a cut        timed to the frame
  a change     1.5% of the picture, in coarse blocks and without the caption band, clearly changes colour and stays changed (timed to about 0.1 s)
  the camera   the whole picture zooms by 1% a second or more, or pans, tilts or turns as fast as that (parallax counts); a slower drift does not
  a callout    a line, ruler, route, bar or label that keeps growing and stays
Flames, water, grain, snow and captions are ignored on purpose. Medium resets are read from the film's storyboard (night1/pipeline/continuity.py): changes between 3D, drawn cards and real
pictures that no common anchor hands over, three or more within 15 s.
"""
import argparse
import json
import math
import re
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from subprocess import run as execute

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parents[1] / "night1" / "pipeline")]
import continuity
from hook_lab import BIG, OURS, SUPERLATIVE, number_at
from thumbnail import ROOT, off_limits, probe

AUDITS = ROOT / "out" / "audits"
HOLD = {"short": 4.0, "long": 7.0}  # seconds in which nothing at all may happen: no cut, no change, no camera, no growing callout
CUT, LEVEL, AREA, FPS, SMOOTH = 0.25, 32, 0.015, 10, 8  # scene score; colour levels of 255; share of the blocks; frames looked at per second; frames averaged
DRIFT, AGREE, STEP = 0.006, 0.30, 5  # a moving camera: share of the width a second, share of the difference it explains; looks a second
OPENING, PAUSE, QUIET = 0.10, 0.35, -40  # seconds, seconds, dB
LUFS, LUFS_ROOM, PEAK = -14.0, 0.5, -1.0
WPM = (165, 205)  # Shorts aim at 185 script words a minute
TWIST = r"(but|and here's|here's|nobody|no one|until|except|instead|only|suddenly|and then|then)\b"


def ffmpeg(*args):
    """(stdout, log). Raises with ffmpeg's own words."""
    r = execute(["ffmpeg", "-hide_banner", "-nostats", *map(str, args)], capture_output=True); log = r.stderr.decode(errors="ignore")
    if r.returncode: raise RuntimeError(log.strip()[-300:] or "ffmpeg failed")
    return r.stdout, log


def shorten(text, most):
    """The first words of a sentence, without its last full stop."""
    w = text.split(); return " ".join(w[:most]).rstrip(".,;:") + ("..." if len(w) > most else "")


def clock(t):
    return f"{int(t // 60)}:{t % 60:05.2f}"


# ---------- picture ----------
def picture(film, seconds, vertical, captions):
    """(times of the cuts, tiny pictures at 10 a second, blocks per picture, grey pictures at 5 a second and their width) from one pass over the film; long films in four parallel parts.
    Each tiny picture comes twice: averaged over 0.8 s, so that flames and grain vanish, and as it is. The grey ones are finer, for the motion."""
    gw, gh = (27, 40) if vertical else (48, 24); mw = 72 if vertical else 112; mh = round(mw * (16 / 9 if vertical else 9 / 16) * (1 - captions)); size = gw * gh * 3 * 2; parts = max(1, min(4, round(seconds / 100))); step = round(seconds / parts)
    look = (f"[0:v]split=2[c][m];[c]scale=270:-2,select='gt(scene,{CUT})',metadata=print,nullsink;"
            f"[m]fps={FPS},crop=iw:floor(ih*{1 - captions}):0:0,split=2[p][q];[p]scale={gw}:{gh}:flags=area,format=gbrp,split=2[a][b];[a]tmix=frames={SMOOTH}[calm];[calm][b]vstack,format=rgb24[tiny];"
            f"[q]scale={mw}:{mh}:flags=area,format=gray,tmix=frames=4,fps={STEP}[grey]")

    def part(k):
        start = max(0, k * step - 1); length = [] if k == parts - 1 else ["-t", k * step + step - start]  # one second of overlap, dropped again below
        with tempfile.TemporaryDirectory() as d:
            raw, log = ffmpeg("-hwaccel", "auto", "-ss", start, *length, "-i", film, "-filter_complex", look, "-map", "[tiny]", "-f", "rawvideo", "-", "-map", "[grey]", "-f", "rawvideo", Path(d) / "grey"); fine = (Path(d) / "grey").read_bytes()
        cuts = [round(float(t) + start, 2) for t in re.findall(r"pts_time:([\d.]+)", log)]
        return [t for t in cuts if t >= k * step], [raw[i:i + size] for i in range(0, len(raw) - size + 1, size)][FPS if k else 0:], [fine[i:i + mw * mh] for i in range(0, len(fine) - mw * mh + 1, mw * mh)][STEP if k else 0:]
    with ThreadPoolExecutor(parts) as pool: done = list(pool.map(part, range(parts)))
    return sorted(t for c, _, _ in done for t in c), [f for _, fs, _ in done for f in fs], gw * gh, [g for _, _, gs in done for g in gs], mw


def changes(pictures, blocks, cuts):
    """[[from, to]] in seconds: single changes (from = to) and stretches of movement. A change is a picture that clearly differs from how it looked at the last change."""
    half = len(pictures[0]) // 2; calm, sharp = [p[:half] for p in pictures], [p[half:] for p in pictures]; last, ref, runs = len(pictures) - 1, calm[0], []
    for i, now in enumerate(calm):
        far = [abs(a - b) >= LEVEL for a, b in zip(ref, now)]
        if sum(map(any, zip(far[0::3], far[1::3], far[2::3]))) < AREA * blocks: continue
        ref = now
        if runs and i - runs[-1][1] <= FPS / 2: runs[-1][1] = i
        else: runs.append([i, i])

    def when(i):
        """The averaged picture trails the real one: take the first real picture around i that is nearer to what follows than to what was there before."""
        old, new = calm[max(0, i - SMOOTH)], calm[min(last, i + SMOOTH - 1)]; moved = [k for k, (a, b) in enumerate(zip(old, new)) if abs(a - b) >= LEVEL / 2]
        t = next((j for j in range(max(0, i - SMOOTH + 1), min(last, i + SMOOTH - 1) + 1) if sum(abs(sharp[j][k] - old[k]) - abs(sharp[j][k] - new[k]) for k in moved) > 0), i) / FPS
        return next((c for c in cuts if abs(c - t) <= 0.2), t)
    out = []
    for a, b in sorted([*([when(a), when(b)] for a, b in runs), *([c, c] for c in cuts)]):
        if out and a - out[-1][1] <= (0.5 if a != b or out[-1][0] != out[-1][1] else 0): out[-1][1] = max(out[-1][1], b)
        else: out.append([a, max(a, b)])
    return out


def shift(a, b, w, box=None):
    """(speed, agreement, difference) between two grey pictures, or one cell of them: the zoom, turn and slide that explain their difference best (least squares over every second pixel).
    speed: share of the picture's width, averaged over the cell. agreement 0..1: how much of the difference that one movement explains. A camera gives a high value, flames, water and grain a low one.
    difference: average, in colour levels."""
    h = len(a) // w; x0, y0, x1, y1 = box or (0, 0, w, h); cx, cy = (x0 + x1 - 1) / 2, (y0 + y1 - 1) / 2; M = [[0.0] * 4 for _ in range(4)]; v = [0.0] * 4; total = 0.0; count = 0
    for y in range(max(1, y0), min(h - 1, y1), 2):
        o = y * w; Y = y - cy
        for x in range(max(1, x0) + (y // 2) % 2, min(w - 1, x1), 2):
            i = o + x; d = b[i] - a[i]; gx = (a[i + 1] - a[i - 1] + b[i + 1] - b[i - 1]) / 4; gy = (a[i + w] - a[i - w] + b[i + w] - b[i - w]) / 4; total += d * d; count += 1
            if gx or gy:
                X = x - cx; q = (gx, gy, gx * X + gy * Y, gy * X - gx * Y)
                for m in range(4):
                    qm = q[m]; v[m] -= qm * d; row = M[m]
                    for n in range(m, 4): row[n] += qm * q[n]
    if total < 1e-6: return 0.0, 0.0, 0.0
    A = [[M[min(m, n)][max(m, n)] + (1e-6 + 1e-4 * M[m][m] if m == n else 0) for n in range(4)] + [v[m]] for m in range(4)]
    for m in range(4):
        p = max(range(m, 4), key=lambda r: abs(A[r][m])); A[m], A[p] = A[p], A[m]
        if abs(A[m][m]) < 1e-9: return 0.0, 0.0, math.sqrt(total / count)
        for r in range(4):
            if r != m: k = A[r][m] / A[m][m]; A[r] = [s - k * t for s, t in zip(A[r], A[m])]
    tx, ty, z, r = (A[m][4] / A[m][m] for m in range(4)); far = (((x1 - x0) ** 2 + (y1 - y0) ** 2) / 12) * (z * z + r * r)
    return math.sqrt(tx * tx + ty * ty + far) / w, max(0.0, min(1.0, sum(t * u for t, u in zip((tx, ty, z, r), v)) / total)), math.sqrt(total / count)


def cells(w, h):
    """The picture cut into twelve cells: near things move faster than far ones, so a flight shows in the cells and not in one movement of the whole."""
    nx, ny = (3, 4) if h > w else (4, 3); return [(w * i // nx, h * j // ny, w * (i + 1) // nx, h * (j + 1) // ny) for j in range(ny) for i in range(nx)]


def carried(grey, i, w, boxes):
    """"camera", "callout" or None: what carries the picture in the second after look i."""
    n = len(grey); pace = lambda k, box=None: shift(grey[i], grey[i + k], w, box)
    for k in (STEP, 2, 1):  # one movement for the whole picture; slow ones show after a second, fast ones after 0.2 s
        if i + k < n:
            speed, agree, _ = pace(k)
            if speed * STEP / k >= DRIFT and agree >= AGREE: return "camera"
    moved = going = 0
    for box in boxes:
        looks = [pace(k, box) for k in (1, 2) if i + k < n]
        if not looks or max(d for *_, d in looks) < 1.5: continue
        moved += 1; going += any(speed * STEP / k >= DRIFT and agree >= AGREE for k, (speed, agree, _) in enumerate(looks, 1))
    if going >= 3 and going >= 0.5 * moved: return "camera"
    if i < 3 or i + STEP + 3 >= n: return None
    o, a, b, c = grey[i - 3], grey[i], grey[i + STEP], grey[i + STEP + 3]
    for x0, y0, x1, y1 in boxes:  # drawn on: new after a second, still before and still afterwards, and next to nothing else moves in that cell
        new = stay = 0
        for y in range(y0, y1):
            q = y * w
            for k in range(q + x0, q + x1):
                if abs(b[k] - a[k]) >= 22: new += 1; stay += abs(a[k] - o[k]) <= 6 and abs(c[k] - b[k]) <= 6
        if stay >= 3 and stay >= 0.6 * new: return "callout"
    return None


def alive(grey, w, still):
    """[[from, to, "camera" or "callout"]]: what carries the stretches without a cut or a bigger change. Stretches under a second are not looked at."""
    spans, boxes = [], cells(w, len(grey[0]) // w)
    for a, b in still:
        for i in range(math.ceil(a * STEP), min(len(grey) - 1, math.floor(b * STEP) - STEP + 1)):
            kind = carried(grey, i, w, boxes)
            if not kind: continue
            s, e = round(max(a, i / STEP), 2), round(min(b, i / STEP + 1), 2)
            if spans and spans[-1][2] == kind and s <= spans[-1][1]: spans[-1][1] = max(spans[-1][1], e)
            else: spans.append([s, e, kind])
    return spans


def together(*spans):
    """All stretches of time joined where they touch."""
    out = []
    for a, b in sorted([s[0], s[1]] for many in spans for s in many):
        if out and a <= out[-1][1]: out[-1][1] = max(out[-1][1], b)
        else: out.append([a, b])
    return out


def holds(moves, seconds):
    """[(from, to)] stretches in which nothing changes."""
    edges = [0, *(t for m in moves for t in m), seconds]; return [(a, b) for a, b in zip(edges[0::2], edges[1::2]) if b > a]


# ---------- sound ----------
def sound(film, seconds):
    """([(from, to)] silences, loudness in LUFS, true peak in dBTP) or None when the film has no sound."""
    if not execute(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(film)], capture_output=True).stdout.strip(): return None
    _, log = ffmpeg("-i", film, "-vn", "-af", f"silencedetect=n={QUIET}dB:d=0.02,ebur128=peak=true:framelog=quiet", "-f", "null", "-")
    starts = [max(0.0, float(t)) for t in re.findall(r"silence_start: (-?[\d.]+)", log)]; ends = [float(t) for t in re.findall(r"silence_end: (-?[\d.]+)", log)]
    summary = log[log.rfind("Summary:"):]; number = lambda rx: float(re.search(rx, summary)[1])
    return list(zip(starts, [*ends, seconds])), number(r"I:\s+(-?[\d.]+|-inf) LUFS"), number(r"Peak:\s+(-?[\d.]+|-inf) dBFS")


# ---------- words ----------
def read_words(path):
    """[(word, from, to)] in seconds. Knows WhisperX, ElevenLabs and a film's src/timing.json (frames at 30 a second)."""
    data = json.loads(Path(path).read_text(encoding="utf-8-sig"))
    try: return word_rows(data)
    except (AttributeError, KeyError, TypeError): raise ValueError(f"{Path(path).name} holds no word times") from None


def word_rows(data):
    if isinstance(data, dict) and "cuts" in data: return [(w["t"], w["s"] / 30, w["e"] / 30) for w in data["words"]]
    rows = data if isinstance(data, list) else [w for s in data.get("segments") or [] for w in s.get("words") or []] or data.get("word_segments") or data.get("words") or []
    rows = [[str(w.get("word") or w.get("text") or "").strip(), w.get("start"), w.get("end")] for w in rows if w.get("type", "word") == "word"]; rows = [r for r in rows if r[0]]
    if not any(r[1] is not None for r in rows): raise TypeError
    for i, r in enumerate(rows):  # WhisperX gives no time for words such as "1958": fill the gap between their neighbours
        if r[1] is None:
            n = next((k for k in range(i, len(rows)) if rows[k][1] is not None), None); before = rows[i - 1][2] if i else 0.0; after = rows[n][1] if n is not None else before + 0.3 * (len(rows) - i)
            r[1] = before; r[2] = before + max(0.05, (after - before) / ((n if n is not None else len(rows)) - i))
        if r[2] is None: r[2] = r[1] + 0.2
    return [(w, float(a), float(b)) for w, a, b in rows]


def sentences(words):
    """[(first word, last word)]. Without punctuation, a pause of more than 0.35 s ends a sentence."""
    dots = any(re.search(r"[.?!]", w) for w, *_ in words); out, first = [], 0
    for i, (w, _, end) in enumerate(words):
        stop = (re.search(r"[.?!][\"')\]]*$", w) and not re.match(r"(st|mt|dr|mr|mrs|vs|no|[ap]\.m)\.$", w.lower())) if dots else i + 1 < len(words) and words[i + 1][1] - end > PAUSE
        if stop or i == len(words) - 1: out.append((first, i)); first = i + 1
    return out


def flat(lengths):
    """[(first sentence, last sentence)]: three or more in a row that differ by one word at most. Lists of single words are left alone."""
    out, i = [], 0
    while i < len(lengths):
        j = i
        while j + 1 < len(lengths) and max(lengths[i:j + 2]) - min(lengths[i:j + 2]) <= 1: j += 1
        if j - i >= 2 and sum(lengths[i:j + 1]) / (j - i + 1) > 2: out.append((i, j)); i = j + 1
        else: i += 1
    return out


bare = lambda w: re.sub(r"[^\w'-]", "", w.lower())  # the same rule as night1/pipeline/sound.mjs


def spoken_at(words, phrase, after=0.0):
    """Index of the first word of a phrase, or None."""
    q = [bare(p) for p in phrase.split()]; plain = [bare(w) for w, *_ in words]
    return next((i for i in range(len(plain) - len(q) + 1) if words[i][1] >= after and plain[i:i + len(q)] == q), None)


def project(film):
    """What night1/pipeline knows about this film: its folder, word times, planned silences and the sounds already in it. None for other films."""
    for m in sorted((ROOT / "out" / "night1").glob("*.json")):
        folder = ROOT / "night1" / m.stem; timing = folder / "src" / "timing.json"
        try: made = json.loads(m.read_text(encoding="utf8"))
        except ValueError: continue  # another program is writing it
        if film.parent != ROOT / "out" or not isinstance(made, dict) or made.get("file") != film.name or not timing.is_file(): continue
        plan = json.loads(timing.read_text(encoding="utf8")); words = read_words(timing); cues, hush = [("thump", f / 30) for k, f in plan["cuts"].items() if f and k != "end"], []
        load = lambda f: json.loads(f.read_text(encoding="utf8")) if f.is_file() else None
        for kind, say, _, *more in load(folder / "sound.json") or []:
            i = spoken_at(words, say, (more[1] if len(more) > 1 else 0) / 30)
            if i is None: continue
            if kind == "hush": hush.append((words[i][1] - (more[0] if more else 0.8), words[i][1]))
            cues.append(({"rise": "riser", "boom": "thump", "rumble": "thump", "hush": "drop"}.get(kind, kind), words[i][1]))
        for q in sorted(folder.glob("qa*.json")):
            for c in load(q).get("checks") or []:
                i = spoken_at(words, c["say"], c.get("from", 0) / 30)
                if i is not None and re.search(r"\d", str(c.get("show", ""))): cues.append(("thump", words[i + len(c["say"].split()) - 1][2]))
        try: board = load(folder / "src" / "storyboard.json") or continuity.load(folder)
        except (SystemExit, KeyError, ValueError): board = None  # a film from before the storyboards had cameras
        return {"words": words, "hush": hush, "cues": cues, "board": board, "qa": load(folder / "qa.json") or {}, "others": [i for i, w in enumerate(plan["words"]) if w.get("by")]}
    return None


def ideas(words, said, cuts, still, known, seconds):
    """Two or three spots, of different kinds and at least 5 s apart, where a sound would sharpen a reveal. Spots that already have one are skipped."""
    cues, raw, found = known["cues"] if known else [], [bare(w) for w, *_ in words], []
    free = lambda t, room, *kinds: not any(k in kinds and abs(c - t) <= room for k, c in cues)

    def add(weight, at, kind, why, sort, i, volume, *more):
        """i is the word the sound belongs to. Films of night1/pipeline also get the ready line for sound.json, with a start frame when the phrase is spoken earlier too."""
        phrase = " ".join(raw[i:i + 3]); again = known and spoken_at(words, phrase) != i
        if again: more = [*(more or [{"whoosh": 0.5, "boom": 2}[sort]]), max(0, math.floor(words[i][1] * 30) - 1)]
        found.append((weight, at, kind, why, json.dumps([sort, phrase, volume, *more], ensure_ascii=False) if known else None))
    for (a, b), (i, j) in zip(said, said[1:]):  # the twist, and short punches after a long sentence
        t, text, n = words[i][1], " ".join(w for w, *_ in words[i:j + 1]), j - i + 1; turn = re.match(TWIST, text.lower()); punch = n <= 4 and b - a + 1 >= 8; quote = shorten(text, 8)
        if not (turn or punch) or not 3 < t < 0.95 * seconds: continue
        if not (known and known["hush"]) and 0.25 * seconds < t < 0.92 * seconds:
            add(4 + (n <= 6) + bool(turn) + 0.5 * (t - words[b][2] >= 0.3), t - 0.7, "music drop", f'0.7 s of silence, right before "{quote}"; let the voice pause there too', "hush", i, 1, 0.7)
        if free(t, 1.5, "riser", "thump", "drop"): add(2.2 + 0.5 * bool(turn), t - 2, "riser", f'2 s long, peaking at {clock(t)} on "{quote}"', "rise", i, 0.08, 2)
        if punch and free(words[j][1], 1.0, "thump"): add(2, words[j][1], "sub-bass thump", f'on the last word of "{quote}"', "boom", j, 0.2)
    i = 0
    while i < len(raw):  # numbers and superlatives
        n = number_at(raw, i) if raw[i] else None
        if n is None and re.fullmatch(r"\d[\d,.]*", words[i][0].strip(".,;:?!")): v = float(re.sub(r"[^\d.]", "", words[i][0]).strip(".") or 0); n = (v, i, 1000 <= v <= 2100 and v == int(v) and "," not in words[i][0].strip(".,;:?!"))
        t = words[i][1]
        if n and not n[2] and n[0] >= 10:
            end = n[1]; unit = next((u for u in raw[end + 1:end + 3] if u in BIG), None); big = n[0] >= 1000 or (unit and n[0] >= BIG[unit]); size = min(2.0, math.log10(n[0]) / 4) + (3 if big else 1.6)
            what = " ".join(w for w, *_ in words[i:end + 1]).strip(".,;:?!") + (f" {unit}" if unit else ""); after = end + 1 if end + 1 < len(words) and words[end + 1][1] - words[end][2] < 0.3 else end  # the sound.json line names the word that follows the number
            if free(words[end][2], 1.0, "thump"): add(size, words[after][1] if after > end else words[end][2], "sub-bass thump", f'as "{what}" lands', "boom", after, 0.2)
            if big and t > 3 and free(t, 1.5, "riser", "thump"): add(size + 0.5, t - 2, "riser", f'2 s long, peaking at {clock(t)} on "{what}"', "rise", i, 0.08, 2)
        elif re.fullmatch(SUPERLATIVE, raw[i]) and raw[i] not in ("only", "first", "most") and t > 3 and free(t, 1.5, "riser", "thump"):
            add(3.2, t - 2, "riser", f'2 s long, peaking at {clock(t)} on "{shorten(words[i][0], 1)}"', "rise", i, 0.08, 2)
        i = n[1] + 1 if n else i + 1
    for weight, t, why in [*((2.5, c, "on the cut") for c in cuts), *((1.5, b, f"as the picture changes after {b - a:.1f} s") for a, b in still if b - a >= 1 and b not in cuts)]:
        if 1 < t < seconds - 1 and free(t, 0.5, "whoosh", "thump", "riser", "water", "wind"):
            i = min(range(len(words)), key=lambda k: abs(words[k][1] - t)); add(weight, t, "whoosh", f'{why}, near "{" ".join(raw[i:i + 3])}"', "whoosh", i, 0.14)
    chosen = []
    for once in (True, False):  # first one of each kind, then a second of a kind if there is only one spot
        for f in sorted(found, key=lambda f: (-f[0], f[1])):
            if len(chosen) < (3 if once else 2) and all(abs(f[1] - g[1]) >= 5 for g in chosen) and not (f[2] in [g[2] for g in chosen] and (once or f[2] == "music drop")): chosen.append(f)
    return [{"at": round(max(0, t), 2), "sound": kind, "why": reason, "sound_json": ready} for _, t, kind, reason, ready in sorted(chosen, key=lambda f: f[1])]


# ---------- the audit ----------
def audit(film, words_file=None):
    _, w, h, seconds = probe(film); vertical = h > w; kind = "short" if vertical else "long"; limit = HOLD[kind]; known = project(film); zone = (known or {}).get("qa", {})
    top = (zone.get("zone") or {}).get("captions") or (zone.get("safe") or [None] * 5)[4:5]; top = top[0] if isinstance(top, list) and top else top
    captions = 1 - top / h if isinstance(top, (int, float)) and 0.5 * h < top < h else 0.18 if vertical else 0.12
    words = read_words(words_file) if words_file else known["words"] if known else None; said = sentences(words) if words else []
    if words and words[-1][2] > seconds + 1: raise ValueError(f"the word times run to {clock(words[-1][2])}, past the end of the film: wrong words file?")
    with ThreadPoolExecutor(2) as pool:
        eyes, ears = pool.submit(picture, film, seconds, vertical, captions), pool.submit(sound, film, seconds); heard = ears.result(); cuts, tiny, blocks, grey, wide = eyes.result()
    if len(tiny) < 2: raise RuntimeError("the film has no moving picture")
    moves = changes(tiny, blocks, cuts); still = holds(moves, seconds); motion = alive(grey, wide, still); dead = holds(together(moves, motion), seconds) or [(0.0, 0.0)]; longest = max(dead, key=lambda s: s[1] - s[0]); checks, notes = [], []

    def check(name, status, measured, rule, *fix): checks.append({"check": name, "status": status, "measured": measured, "limit": rule, "fix": list(fix)})

    def during(a, b):  # the spot in the script
        text = " ".join(x for x, s, e in words or [] if e > a and s < b); return f' while the voice says "{shorten(text, 14)}"' if text else ""
    # 1 stagnation: long shots are fine, dead ones are not
    over = [(a, b) for a, b in dead if round(b - a, 1) > limit]; worst = longest[1] - longest[0]
    check("Stagnation", "FAIL" if worst > 1.5 * limit else "WARN" if over else "PASS", f"longest {worst:.1f} s, at {clock(longest[0])}", f"{limit:.1f} s without cut, change, camera or callout",
          *(f"{clock(a)} to {clock(b)}: no cut, no camera move and no growing callout for {b - a:.1f} s{during(a, b)}. Let the camera travel on to the next anchor, or build the callout up step by step." for a, b in over))
    board = known["board"] if known else None
    if board:
        jumps = continuity.resets(board["beats"]); name = lambda m: continuity.short[m]
        check("Medium resets", "WARN" if jumps else "PASS", "; ".join(f"{n} from {clock(a)} to {clock(b)}" for a, b, n, _ in jumps) or "none", f"under {continuity.SWITCHES} in {continuity.WINDOW:.0f} s",
              *(f"{clock(a)} to {clock(b)}: {' > '.join(map(name, m))}, and nothing in the picture carries over. Stay in one world, or give both sides the same anchor in beats.txt." for a, b, n, m in jumps))
    else: notes.append("Medium resets were not checked: this film has no storyboard with its media (night1/pipeline/continuity.py).")
    # 2 dead air
    if heard is None: check("Sound", "FAIL", "the film has no sound", "a voice and music", "Mix the narration in.")
    else:
        quiet, loud, peak = heard; early = next(((a, b) for a, b in quiet if a < OPENING), None)
        check("Opening", "PASS" if not early else "FAIL" if early[1] >= OPENING else "WARN", f"silent from {clock(early[0])} to {clock(early[1])}" if early else "sound from the first moment", f"no silence in 0.00-{OPENING:.2f} s", *([f"Cut the first {early[1]:.2f} s or start a sound at 0.00." if early[1] >= OPENING else f"The first {early[1]:.2f} s are silent, too short to hear. Start a sound at 0.00 next time."] if early else []))
        hush = known["hush"] if known else []; planned, gaps = [], []
        for a, b in quiet:
            if (early and (a, b) == early) or b - a <= PAUSE: continue
            if b >= seconds - 0.06: notes.append(f"The film ends with {b - a:.2f} s of silence.")
            elif any(p - 0.15 <= a and b <= q + 0.15 for p, q in hush): planned.append((a, b))
            else: gaps.append((a, b))
        guess = not known and len(gaps) == 1 and 0.5 <= gaps[0][1] - gaps[0][0] <= 1.0  # the one planned drop, in a film whose sound plan is unknown
        text = lambda s: ", ".join(f"{b - a:.2f} s at {clock(a)}" for a, b in s)
        check("Pauses", "PASS" if not gaps else "FAIL" if max(b - a for a, b in gaps) >= 1.0 else "WARN", "; ".join(x for x in (f"silent: {text(gaps)}" if gaps else "", f"planned drop: {text(planned)}" if planned else "") if x) or "none", f"{PAUSE:.2f} s",
              *(f"{clock(a)} to {clock(b)} is silent for {b - a:.2f} s. " + ("Fine if this is the planned drop before the twist." if guess else "Close the gap or run music under it.") for a, b in gaps))
        off = abs(loud - LUFS) > LUFS_ROOM + 0.001
        check("Loudness", "FAIL" if off else "PASS", f"{loud:.1f} LUFS" if math.isfinite(loud) else "silent", f"{LUFS:.1f} ±{LUFS_ROOM}", *([f"Turn it {'up' if loud < LUFS else 'down'} by {abs(loud - LUFS):.1f} dB" + (" and limit the peaks." if loud < LUFS and peak + LUFS - loud > PEAK else ".")] if off and math.isfinite(loud) else ["The sound track is silent."] if off else []))
        check("True peak", "FAIL" if peak > PEAK else "PASS", f"{peak:.1f} dBTP" if math.isfinite(peak) else "silent", f"{PEAK:.1f} or lower", *([f"Limit the peaks to {PEAK - 0.5:.1f} dBTP."] if peak > PEAK else []))
    # 3 voice
    voice = None
    if words:
        lengths = [b - a + 1 for a, b in said]; guests = set(known["others"]) if known and not words_file else set()  # people quoted in the film speak at their own pace
        away = sum((words[i + 1][1] if i + 1 < len(words) else words[i][2]) - (words[i][1] if i - 1 in guests or not i else words[i - 1][2]) for i in guests)
        pace = (len(words) - len(guests)) / max(0.1, words[-1][2] - words[0][1] - away) * 60; same = flat(lengths); rests = [(e, s) for (_, _, e), (_, s, _) in zip(words, words[1:]) if s - e > PAUSE]
        slow = kind == "short" and not WPM[0] <= round(pace) <= WPM[1]
        check("Voice speed", "WARN" if slow else "PASS", f"{pace:.0f} words a minute", f"{WPM[0]}-{WPM[1]}" if kind == "short" else "only reported for long films", *([f"Aim at 185: {'tighten the pauses or cut words that add nothing' if pace < WPM[0] else 'give the big moments a pause'}."] if slow else []))
        check("Sentence rhythm", "WARN" if same else "PASS", f"{sum(lengths) / len(lengths):.1f} words on average, {min(lengths)} to {max(lengths)}", "no 3 alike in a row",
              *(f"{clock(words[said[i][0]][1])} to {clock(words[said[j][1]][2])}: {j - i + 1} sentences of {'/'.join(map(str, lengths[i:j + 1]))} words in a row, from \"{shorten(' '.join(x for x, *_ in words[said[i][0]:said[i][1] + 1]), 5)}\". Join two or cut one to 3 words." for i, j in same))
        voice = {"words": len(words), "words_per_minute": round(pace, 1), "sentences": len(said), "average_sentence_words": round(sum(lengths) / len(lengths), 1), "sentence_lengths": lengths, "first_word_at": round(words[0][1], 2), "pauses_over_0.35_s": [[round(a, 2), round(b, 2)] for a, b in rests]}
        notes.append(f"The voice starts at {words[0][1]:.2f} s." + (" In the outlier Shorts we studied it starts at 0.0 s." if kind == "short" and words[0][1] > 0.25 else ""))
        if guests: notes.append(f"Other voices say {len(guests)} of the {len(words)} words. The speed is the narrator's alone.")
        if rests: big = max(rests, key=lambda r: r[1] - r[0]); notes.append(f"The voice rests {len(rests)} times for more than {PAUSE} s, longest {big[1] - big[0]:.2f} s at {clock(big[0])}. Silence is judged on the whole mix, so rests with music under them are fine.")
    else: notes.append("The voice was not checked: no word times. Add --words FILE.")
    status = max((c["status"] for c in checks), key=["PASS", "WARN", "FAIL"].index); r2 = lambda ps: [[round(a, 2), round(b, 2)] for a, b in ps]
    return {"film": film.name, "status": status, "format": kind, "seconds": round(seconds, 2), "size": f"{w}x{h}", "checks": checks, "notes": notes, "sound_ideas": ideas(words, said, cuts, still, known, seconds) if words else [],
            "cuts": cuts, "changes": r2(moves), "motion": motion, "held_over_limit": r2(over), "longest_hold": r2([longest])[0], "silences": r2(heard[0]) if heard else None, "planned_silences": r2(known["hush"]) if known else None,
            "integrated_lufs": heard[1] if heard and math.isfinite(heard[1]) else None, "true_peak_dbtp": heard[2] if heard and math.isfinite(heard[2]) else None, "voice": voice}


def report(r):
    bad = {s: sum(c["status"] == s for c in r["checks"]) for s in ("FAIL", "WARN")}; count = ", ".join(f"{n} {'to fix' if s == 'FAIL' else 'to look at'}" for s, n in bad.items() if n) or "nothing to fix"
    L = [f"# Audit: {r['film']}", "", f"**{r['status']}**: {count}. {'Short' if r['format'] == 'short' else 'Long film'}, {clock(r['seconds'])}, {r['size']}.", "", "| Check | Result | Measured | Limit |", "|---|---|---|---|"]
    L += [f"| {c['check']} | {'**' * (c['status'] != 'PASS')}{c['status']}{'**' * (c['status'] != 'PASS')} | {c['measured']} | {c['limit']} |" for c in r["checks"]]
    fixes = [f"- **{c['check']}:** {f}" for c in r["checks"] for f in c["fix"]]; L += ["", "## To look at", "", *fixes] if fixes else []
    if r["voice"]: L += ["", "## Where a sound would sharpen a reveal", ""] + ([f"- **{clock(i['at'])}, {i['sound']}:** {i['why']}." + (f" `{i['sound_json']}`" if i["sound_json"] else "") for i in r["sound_ideas"]] or ["- No free spot: every reveal already has one."])
    L += ["", "## Notes", "", *(f"- {n}" for n in r["notes"]), "", "## Every cut and change", "", f"- **Cuts ({len(r['cuts'])}):** {', '.join(map(clock, r['cuts'])) or 'none'}",
          f"- **Changes ({len(r['changes'])}):** " + (", ".join(clock(a) if a == b else f"{clock(a)}-{clock(b)}" for a, b in r["changes"]) or "none"),
          *(f"- **{title}:** " + (", ".join(f"{clock(a)}-{clock(b)}" for a, b, k in r["motion"] if k == kind) or "none") for title, kind in (("In between, carried by the camera", "camera"), ("In between, carried by a growing callout", "callout")))]
    return "\n".join(L) + "\n"


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("film"); p.add_argument("--words", help="word times (JSON)"); p.add_argument("--read-only", action="store_true", help="show the report, save nothing"); a = p.parse_args(); film = Path(a.film).resolve()

    def wrong(m): print("STOPPED:", m, file=sys.stderr); sys.exit(2)
    if off_limits(film) or (a.words and off_limits(a.words)): wrong("AfterHoursLore is not handled here")
    trial = a.read_only and film.parent in (ROOT / "out/staging/blender_upgrade", ROOT / "out/staging/remotion_upgrade")  # test clips of our own templates: the report is shown, nothing is saved
    if not trial and film.is_relative_to(ROOT) and (film.relative_to(ROOT).parts[0] not in OURS or (film.relative_to(ROOT).parts[0] == "out" and film.parent != ROOT / "out")): wrong(f"{a.film} does not belong to StrataCurious")
    if film.suffix.lower() != ".mp4" or not film.is_file() or not film.stat().st_size: wrong(f"{a.film} is not a finished MP4")
    if a.words and not Path(a.words).is_file(): wrong(f"no words file {a.words}")
    try: r = audit(film, a.words)
    except (RuntimeError, ValueError, OSError) as e: wrong(f"{film.name}: {e}")
    text = report(r)
    if a.read_only: print(text)
    else:
        AUDITS.mkdir(parents=True, exist_ok=True); out = AUDITS / f"audit_{film.stem}.md"
        out.write_text(text, encoding="utf8"); out.with_suffix(".json").write_text(json.dumps(r, indent=1, ensure_ascii=False) + "\n", encoding="utf8")
        print(f"{r['status']} {film.name}: " + ("; ".join(f"{c['check'].lower()} {c['measured']}" for c in r["checks"] if c["status"] != "PASS") or "nothing to fix") + f"\n  {out.relative_to(ROOT).as_posix()}")
    sys.exit(r["status"] == "FAIL")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); sys.stderr.reconfigure(encoding="utf8")
    main()
