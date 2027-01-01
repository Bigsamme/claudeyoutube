"""Which sentence loses the viewers? Lays YouTube's audience curve over the words of our own films. Read-only.

  python night1/pipeline/retention.py               every film with a curve: where people leave, where they watch again, and what the films have in common
  python night1/pipeline/retention.py SLUG          one film, sentence by sentence
  python night1/pipeline/retention.py --pull        fetch fresh curves first (needs the analytics sign-in; YouTube is two to three days behind)

Curves come from the newest pull in out/analytics/ or analytics/ that has them, times from the film's src/timing.json. 100% = everyone who started; Shorts can lie above it, because people watch them again.
Read it soberly: under about 1,000 views a step of 2 points is noise, and the first two seconds also hold everyone who only swiped past."""
import datetime, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / "out/analytics"
TURN = re.compile(r"^(but|so|instead|because|except|only|then|now|no,|not|until|suddenly|nobody|here's|yet|still|and yet)\b", re.I)
read = lambda f: json.loads(Path(f).read_text(encoding="utf8"))


def pull():
    f = OUT / f"strata_live_{datetime.datetime.now():%Y-%m-%d_%H%M}.json"; r = subprocess.run([sys.executable, str(ROOT / "scripts/pull_details.py"), str(f)], cwd=ROOT, capture_output=True, text=True, encoding="utf8", errors="replace", timeout=240)
    if r.returncode or not f.exists(): sys.exit("STOPPED: no fresh numbers. " + (r.stderr.strip().splitlines() or ["unknown reason"])[-1][:200])
    print(f"fetched {f.relative_to(ROOT).as_posix()}")


def curves():
    """{video id: (points, views, the day of the pull, title)}, the newest one of each video"""
    got = {}
    files = list((ROOT / "analytics").glob("strata_2*.json")) + list(OUT.glob("strata_live_2*.json"))
    for f in sorted(files, key=lambda f: re.search(r"20\d\d.*", f.stem)[0]):  # by the date in the name: a checkout gives old files a new file time
        d = read(f); views = {v["id"]: int(v.get("viewCount") or 0) for v in d.get("videos", [])}
        titles = {v["id"]: v.get("title", "") for v in d.get("videos", [])}
        day_s = re.search(r"20\d\d-\d\d-\d\d", f.stem)[0]
        for k, r in (d.get("ret") or {}).items():
            if r: got[k] = (r, views.get(k, 0), day_s, titles.get(k, ""))
    return got


BY_HAND = {"6UJUCPiD8ME": "mponeng", "xb_5al1KxMA": "kola"}  # uploaded in the browser, so not in the log


def films(C=None):
    """{video id: (film folder, title)}: from upload_log.jsonl or title matching against night1/*/video.json"""
    dirs = sorted((d for p in (ROOT / "night1", ROOT) for d in p.iterdir() if (d / "src/timing.json").exists()), key=lambda d: -len(d.name))
    out = {k: (next(d for d in dirs if d.name == n), "") for k, n in BY_HAND.items() if any(d.name == n for d in dirs)}
    log = ROOT / "out/upload_log.jsonl"
    if log.exists():
        for l in log.read_text(encoding="utf8").splitlines():
            e = json.loads(l) if l.strip() else {}; stem = "_" + Path(e.get("file") or "").stem + "_"
            d = next((d for d in dirs if f"_{d.name}_" in stem), None)
            if d and e.get("video_id"): out[e["video_id"]] = (d, e.get("title", ""))
    if C:
        by_title = {}
        for d in dirs:
            if d.name in ("example", "methods", "tunguska30", "elevator30"): continue
            vj = d / "video.json"
            if vj.exists():
                t = json.loads(vj.read_text(encoding="utf8")).get("title", "").lower().strip()
                if t: by_title.setdefault(t, d)
        for vid, (_, _, _, title) in C.items():
            if vid in out: continue
            clean = re.sub(r"\s+#\w+", "", title).lower().strip()
            if clean in by_title: out[vid] = (by_title[clean], title)
    return out


def sentences(d):
    t = read(d / "src/timing.json"); fps, out, cur = t.get("fps", 30), [], []
    for w in t["words"]:
        cur.append(w)
        if w["t"].rstrip("\"”'").endswith((".", "?", "!")): out.append(cur); cur = []
    if cur: out.append(cur)
    end = t["total"] / fps; S = [[c[0]["s"] / fps, 0, " ".join(w["t"] for w in c)] for c in out]
    for i, s in enumerate(S): s[1] = S[i + 1][0] if i + 1 < len(S) else end
    return S, end


def at(r, u):
    """audience at share u of the film, in percent"""
    x = [p["elapsedVideoTimeRatio"] for p in r]; y = [p["audienceWatchRatio"] * 100 for p in r]
    if u <= x[0]: return y[0]
    for i in range(1, len(x)):
        if u <= x[i]: return y[i - 1] + (y[i] - y[i - 1]) * (u - x[i - 1]) / (x[i] - x[i - 1])
    return y[-1]


def act_of(d):
    f = d / "src/storyboard.json"
    if not f.exists(): return lambda t: ""
    b = read(f); return lambda t: next((f"{q['act']}, {q.get('method') or '/'.join(m.split('_')[0] for m in q['media'])}" for q in b["sequences"] if q["from"] <= t * b["fps"] < q["to"]), "")


def lay(d, r):
    """[(from, to, words, audience at its start, change over it, act)]"""
    S, end = sentences(d); act = act_of(d); return [(a, b, s, at(r, a / end), at(r, b / end) - at(r, a / end), act((a + b) / 2)) for a, b, s in S], end


def one(d, title, r, views, day, full):
    rows, end = lay(d, r); start = at(r, 0); hook = at(r, min(1, 3 / end)); mark = {}
    nar = read(d / "video.json").get("narrator", "todd") if (d / "video.json").exists() else "todd"
    late = [i for i, x in enumerate(rows) if x[0] >= 2]
    for i in sorted(late, key=lambda i: rows[i][4])[:3]:
        if rows[i][4] < -1.5: mark[i] = "<< LEAVE"
    for i in late:
        if rows[i][4] > 1.5: mark[i] = "   watch again"
    print(f"\n{d.name}: {title}  [{nar}]\n  {views:,} views, curve of {day}{'  (few views: noise)' if views < 1000 else ''}\n  start {start:.0f}%, after 3 s {hook:.0f}%, at 15% {at(r, .15):.0f}%, in the middle {at(r, .5):.0f}%, at 90% {at(r, .9):.0f}%, at the end {at(r, 1):.0f}%")
    for i, (a, b, s, y, c, act) in enumerate(rows):
        if full or i in mark: print(f"  {int(a // 60)}:{a % 60:04.1f}  {y:4.0f}% {c:+5.1f}  {s[:70]:71}{act[:26]:27}{mark.get(i, '')}")
    return rows, end


def common(all_):
    """what the leaving has in common, over all films"""
    kinds = {"first 10 s": lambda x, e: x[0] < 10, "last 10 s": lambda x, e: x[1] > e - 10, "in between": lambda x, e: x[0] >= 10 and x[1] <= e - 10,
             "with a number": lambda x, e: x[0] >= 10 and bool(re.search(r"\d|hundred|thousand|million|billion|percent", x[2], re.I)), "a turn or a question": lambda x, e: x[0] >= 10 and bool(TURN.match(x[2]) or x[2].endswith("?")),
             "longer than 7 s": lambda x, e: x[0] >= 10 and x[1] - x[0] > 7, "shorter than 3 s": lambda x, e: x[0] >= 10 and x[1] - x[0] < 3}
    print("\nChange of the audience for every second of film (points), all films together:")
    for k, f in kinds.items():
        got = [(x[4], x[1] - x[0]) for rows, e in all_ for x in rows if x[0] >= .5 and f(x, e)]; sec = sum(g[1] for g in got)
        if sec: print(f"  {k:22}{sum(g[0] for g in got) / sec:+6.2f}   ({len(got)} sentences)")
    print("  A few films and one theme: a hint for the next script, no proof.")


def main():
    a = sys.argv[1:]
    if "--pull" in a: a.remove("--pull"); pull()
    if len(a) > 1 or (a and a[0].startswith("-")): sys.exit(__doc__)
    C = curves(); F = films(C); have = [(k, F[k][0], F[k][1] or C[k][3], *C[k][:3]) for k in C if k in F and (not a or F[k][0].name == a[0])]
    if not have: sys.exit("no curve yet" + (f" for {a[0]}" if a else "") + ": YouTube needs two to three days and some views. Later: python night1/pipeline/retention.py --pull")
    done = [one(d, title, r, v, day, bool(a)) for _, d, title, r, v, day in sorted(have, key=lambda h: -h[4])]
    if not a and len(done) > 1: common([x for x, v in zip(done, sorted(have, key=lambda h: -h[4])) if v[1] and x[1] < 200])


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); main()
