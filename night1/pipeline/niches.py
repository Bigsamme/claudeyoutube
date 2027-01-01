"""Two tests, one after the other. First the Blast-style test: 12 Shorts, four for each of three themes, then the 48-hour numbers side by side (rules: CLAUDE.md section 10).
Then the length test: 12 more in the same themes, six of 35 to 45 s and six of the usual length (PLAN below, rules: CLAUDE.md section 12).
It replaced the test of six niches on 29 December 2026; the tag kept its name, NICHE_N.

  python night1/pipeline/niches.py            what is done, what comes next, and the 48-hour comparison so far (reads files only)

The planned videos are the lines of night1/TOPICS.md that start with [NICHE_1] to [NICHE_3]. A video counts once auto.py has uploaded it.
`auto.py start` saves the public view, like and comment counts of the test videos in out/night1/niche_counts.jsonl on every run (06:00 and 18:00),
because YouTube keeps no count "after 48 hours": the comparison reads it from the counts before and after that hour.
"""
import json, re, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TOPICS, LOG, COUNTS = ROOT / "night1/TOPICS.md", ROOT / "out/night1/auto_log.jsonl", ROOT / "out/night1/niche_counts.jsonl"
NAMES = {1: "Impossible scale", 2: "Survival against the odds", 3: "Disasters that make no sense"}
ORDER = [1, 2, 3] * 4  # odd number of themes, so each one gets two midnight and two noon slots by itself
LENGTHS = {"short": (35, 45), "usual": (65, 95)}  # seconds of a film in the length test
# Two Shorts a day, so even and odd places are the two slots: every theme gets each length once at noon and once at midnight, and neither length comes later on average
PLAN = [(1, "short"), (2, "usual"), (3, "usual"), (1, "short"), (2, "short"), (3, "usual"), (1, "usual"), (2, "short"), (3, "short"), (1, "usual"), (2, "usual"), (3, "short")]
TAG = re.compile(r"\A\ufeff?\s*\[NICHE_([1-3])\]\s*")  # first line of script.txt: never spoken
rows = lambda p: [json.loads(x) for x in p.read_text(encoding="utf8").splitlines() if x.strip()] if p.exists() else []


def number(tag):
    """3 for "NICHE_3", "[NICHE_3]" or "3"; None for anything else"""
    m = re.fullmatch(r"\[?(?:NICHE_)?([1-3])\]?", str(tag or "").strip().upper()); return int(m[1]) if m else None


def made():
    """the uploaded videos of the theme test, oldest first"""
    return [r for r in rows(LOG) if r.get("video_id") and number(r.get("niche")) and not r.get("length")]


def timed():
    """the uploaded videos of the length test, oldest first"""
    return [r for r in rows(LOG) if r.get("video_id") and number(r.get("niche")) and r.get("length") in LENGTHS]


def coming():
    """(theme, None) during the theme test, (theme, "short" or "usual") during the length test, None when both are done"""
    if n := upcoming(): return n, None
    have = [(number(r["niche"]), r["length"]) for r in timed()]
    return next((p for i, p in enumerate(PLAN) if PLAN[:i + 1].count(p) > have.count(p)), None)


def upcoming(done=None):
    """the theme whose turn it is in the theme test, or None when its 12 videos are made"""
    have = [number(r["niche"]) for r in made()] if done is None else done
    return next((n for i, n in enumerate(ORDER) if ORDER[:i + 1].count(n) > have.count(n)), None)


def topics(n):
    """the unused lines of TOPICS.md for niche n"""
    return re.findall(rf"^- (\[NICHE_{n}\] .+)$", TOPICS.read_text(encoding="utf8"), re.M)


def save_counts(yt):
    """Read-only: today's public counts of the test videos. A problem here never stops a Short."""
    ids = [r["video_id"] for r in made() + timed()]
    if not ids: return
    try:
        got = yt.videos().list(part="statistics,status", id=",".join(ids)).execute(num_retries=3)["items"]
        now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        with open(COUNTS, "a", encoding="utf8") as f:
            for v in got:
                if v["status"]["privacyStatus"] == "public": f.write(json.dumps({"at": now, "id": v["id"], **{k: int(v["statistics"].get(k, 0)) for k in ("viewCount", "likeCount", "commentCount")}}) + "\n")
    except Exception as e: print(f"  (the counts of the niche test could not be saved: {type(e).__name__})")


def after(r, counts, hours=48):
    """{views, likes} of a video that many hours after it went public, read between the two nearest counts; None until there is a count on the far side"""
    t = lambda s: datetime.fromisoformat(s.replace("Z", "+00:00")); start = t(r["publish_at"]); goal = start + timedelta(hours=hours)
    seen = [(start, 0, 0)] + sorted((t(c["at"]), c["viewCount"], c["likeCount"]) for c in counts if c["id"] == r["video_id"] and t(c["at"]) > start)
    a, b = next(((a, b) for a, b in zip(seen, seen[1:]) if a[0] <= goal <= b[0]), (None, None))
    if not a or (b[0] - a[0]).total_seconds() > 30 * 3600: return None  # counts too far apart to say
    k = (goal - a[0]) / (b[0] - a[0]); return {"views": round(a[1] + k * (b[1] - a[1])), "likes": round(a[2] + k * (b[2] - a[2]))}


def narrator(r):
    """who reads this video: from the log, for older ones from the film's own video.json"""
    f = ROOT / "night1" / str(r.get("slug")) / "video.json"
    return r.get("narrator") or (json.loads(f.read_text(encoding="utf8")).get("narrator") if f.exists() else None) or "todd"


def report():
    vids, counts = made(), rows(COUNTS); n = upcoming()
    print(f"Blast-style test: {len(vids)} of {len(ORDER)} videos made. " + (f"Next: [NICHE_{n}] {NAMES[n]}" if n else "All 12 are made."))
    for k, name in NAMES.items():
        mine = [(r, after(r, counts)) for r in vids if number(r["niche"]) == k]; ok = [a for _, a in mine if a]
        print(f"\n[NICHE_{k}] {name}: {len(mine)} of {ORDER.count(k)}" + (f", {sum(a['views'] for a in ok) / len(ok):,.0f} views on average after 48 h" if ok else ""))
        for r, a in mine: print(f"   {r['title']}: " + (f"{a['views']:,} views, {a['likes']} likes ({100 * a['likes'] / max(a['views'], 1):.1f}%) after 48 h" if a else "no 48-hour count yet"))
    long = timed(); c = coming(); print(f"\nLength test: {len(long)} of {len(PLAN)} videos made." + (f" Next: {c[1]}, [NICHE_{c[0]}]" if c and c[1] else " It starts when the first test is complete." if c else " All 12 are made."))
    for k, (lo, hi) in LENGTHS.items() if long else ():
        mine = [(r, after(r, counts)) for r in long if r["length"] == k]; v = sorted(a["views"] for _, a in mine if a)
        print(f"\n{k} ({lo} to {hi} s): {len(mine)} of {sum(p[1] == k for p in PLAN)}" + (f", after 48 h {sum(v) / len(v):,.0f} views on average, {v[0]:,} to {v[-1]:,}" if v else ""))
        for r, a in mine: print(f"   [NICHE_{number(r['niche'])}] {r.get('duration', 0):.0f} s  {r['title']}: " + (f"{a['views']:,} views, {a['likes']} likes after 48 h" if a else "no 48-hour count yet"))
    by = {}
    for r in vids + long: by.setdefault(narrator(r), []).append(after(r, counts))
    if len(by) > 1:
        print("\nBy narrator (later videos meet a bigger channel, and the topics differ: a hint, no proof)")
        for k, got in by.items(): v = sorted(a["views"] for a in got if a); print(f"   {k}: {len(got)} videos" + (f", after 48 h {sum(v) / len(v):,.0f} views on average, {v[0]:,} to {v[-1]:,} ({len(v)} measured)" if v else ", no 48-hour count yet"))


if __name__ == "__main__":
    if len(sys.argv) > 1: sys.exit(__doc__)
    report()
