"""Night batch: at most CAP videos, long one first. Each is gated, rendered, checked and posted before the next may start.

  python night1/pipeline/batch.py plan                 list the batch and its state
  python night1/pipeline/batch.py release SLUG         QA gate -> frames -> NVENC -> final checks -> upload (public) -> log
  python night1/pipeline/batch.py release SLUG --hold  the same without the upload
  python night1/pipeline/batch.py report               end-of-batch table

release needs night1/SLUG/sheets_ok.txt newer than the last source change: written after somebody has LOOKED at the contact sheets.
Manifests: out/night1/SLUG.json. Log: out/night1/batch_log.jsonl. One release at a time (lock file)."""
import json, os, subprocess, sys, time
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]; os.chdir(ROOT)
sys.path.insert(0, str(ROOT / "scripts"))
import fetch_3d_asset as assets3d, fetch_archival_media as archive

CAP = 6
ORDER = ["center", "krakatoa", "nyos", "naica", "medsea", "oklo"]  # posting order; the user wants the long one first
LIMITS = {"center": (540, 720), "krakatoa": (45, 90), "nyos": (45, 90), "naica": (100, 150), "medsea": (100, 160), "oklo": (150, 179)}
B = ROOT / "out" / "night1"; LOG = B / "batch_log.jsonl"; LOCK = B / "lock"
NODE = "C:/Program Files/nodejs"
if Path(NODE).exists(): os.environ["PATH"] += os.pathsep + NODE
assert len(ORDER) <= CAP and len(set(ORDER)) == len(ORDER), "more than 6 videos: refused"

rows = lambda p: [json.loads(x) for x in p.read_text(encoding="utf8").splitlines() if x.strip()] if p.exists() else []
manifest = lambda s: json.loads((B / f"{s}.json").read_text(encoding="utf8"))
def posted(): return {r["slug"]: r for r in rows(LOG) if r.get("video_id")}
def die(m): sys.exit(f"STOPPED: {m}")
def sh(cmd, log, **kw):
    with open(log, "ab") as f:
        f.write(f"\n$ {' '.join(map(str, cmd))}\n".encode()); f.flush()
        return subprocess.run([str(c) for c in cmd], stdout=f, stderr=subprocess.STDOUT, **kw).returncode

def make(slug, m, cfg, limits, log):
    """QA gate -> frames -> NVENC -> checks on the finished file -> thumbnail. Returns the log row."""
    t0 = time.time()
    if sh(["node", "templates/qa/qa.mjs", f"night1/{slug}/qa.json"], log): die(f"QA gate blocked {slug}, see {log}")
    frames = Path(os.environ.get("LOCALAPPDATA", "/tmp")) / "night1-frames" / slug / "final"; frames.mkdir(parents=True, exist_ok=True)
    for f in frames.glob("*.jpeg"): f.unlink()
    t1 = time.time(); npx = "npx.cmd" if os.name == "nt" else "npx"
    if sh([npx, "remotion", "render", cfg["entry"], cfg["composition"], frames, "--sequence", "--image-format=jpeg", "--jpeg-quality=95",
           "--image-sequence-pattern=[frame].[ext]", f"--public-dir={cfg['publicDir']}", "--concurrency=6", "--log=error"], log): die(f"render failed, see {log}")
    want = json.loads(Path(cfg["timing"]).read_text(encoding="utf8"))["total"]; got = sorted(frames.glob("*.jpeg"))
    if len(got) != want: die(f"{len(got)} of {want} frames")
    t2 = time.time(); out = ROOT / "out" / m["file"]
    if sh(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", int(got[0].stem), "-i", frames / f"%0{len(got[0].stem)}d.jpeg", "-i", f"night1/{slug}/public/mix.wav",
           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "h264_nvenc", "-preset", "p6", "-tune", "hq", "-rc", "vbr", "-cq", "21", "-b:v", "0", "-maxrate", "30M", "-bufsize", "60M",
           "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", out], log): die(f"encode failed, see {log}")
    t3 = time.time()
    # the finished file itself: length, sound level, black frames
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], capture_output=True, text=True).stdout)
    lo, hi = limits
    if abs(dur - want / 30) > 0.2 or not lo <= dur <= hi: die(f"{dur:.1f}s is outside {lo}-{hi}s")
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-vf", "scale=160:-2,blackdetect=d=0.03:pix_th=0.06:pic_th=0.995", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="ignore").stderr
    black = [x.split("]")[1].strip() for x in e.splitlines() if "black_start" in x]
    lufs = float([x for x in e.splitlines() if x.strip().startswith("I:")][-1].split()[1])
    if black: die(f"black frames: {black[:4]}")
    if not -16 <= lufs <= -12: die(f"loudness {lufs} LUFS")
    if sh([sys.executable, "scripts/thumbnail.py", out, "--qa", f"night1/{slug}/qa.json"], log): print(f"WARNING: no thumbnail for {slug}, see {log}")  # never stops a release
    row = {"slug": slug, "title": m["title"], "file": f"out/{m['file']}", "duration": round(dur, 1), "render_seconds": round(t3 - t0), "frames_seconds": round(t2 - t1), "lufs": lufs, "format_cohort": "short_under_60s" if dur < 60 else "short_1_to_3m" if dur <= 180 else "longform_10m", "qa": "pass", "finished": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
    for f in got: f.unlink()
    return row

def release(slug, hold):
    if slug not in ORDER: die(f"{slug} is not one of the {len(ORDER)} videos in this batch")
    done = posted()
    if slug in done: die(f"{slug} is already posted: {done[slug]['url']}")
    if len(done) >= CAP: die(f"{CAP} videos are already posted: that is the cap")
    if not hold and slug != ORDER[0] and ORDER[0] not in done: die(f"{ORDER[0]} has to be posted first")
    m = manifest(slug); d = ROOT / "night1" / slug; cfg = json.loads((d / "qa.json").read_text(encoding="utf8"))
    for k in ("title", "description", "tags", "categoryId", "privacy"):
        if not m.get(k): die(f"manifest is missing {k}")
    if wrong := archive.problems(slug): die("real photos and clips: " + "; ".join(wrong))
    if wrong := assets3d.problems(slug): die("3D models: " + "; ".join(wrong))
    m["description"] = assets3d.with_credits(slug, archive.with_credits(slug, m["description"]))  # the credit of every real picture (real.json) and 3D model (assets_3d.json)
    if len(m["description"].encode()) > 4900: die("the description is over 4,900 bytes with the credits of the real pictures: shorten the text")
    ok = d / "sheets_ok.txt"
    src = max(f.stat().st_mtime for p in (d / "src", d / "public") for f in p.rglob("*") if f.is_file())
    if not ok.exists() or ok.stat().st_mtime < src: die("the contact sheets have not been looked at since the last change")
    try: os.close(os.open(LOCK, os.O_CREAT | os.O_EXCL))
    except FileExistsError: die("another release is running (or crashed: check, then delete out/night1/lock)")
    try:
        log = B / f"{slug}.log"; log.unlink(missing_ok=True)
        row = make(slug, m, cfg, LIMITS[slug], log); out = ROOT / "out" / m["file"]
        if not hold:
            sha_before = len(rows(ROOT / "out/upload_log.jsonl"))
            c = sh([sys.executable, "scripts/upload_youtube.py", "--file", out, "--qa", f"night1/{slug}/qa.json", "--title", m["title"], "--description", m["description"], "--tags", ",".join(m["tags"]),
                    "--category", m["categoryId"], "--privacy", m["privacy"]], log)
            up = rows(ROOT / "out/upload_log.jsonl")
            if len(up) > sha_before and up[-1]["file"] == row["file"]:
                row |= {k: up[-1][k] for k in ("video_id", "url", "privacy", "timestamp", "thumbnail", "thumbnail_warning") if k in up[-1]}
            else: row["upload_error"] = f"exit {c}, see {log}"
        with open(LOG, "a", encoding="utf8") as f: f.write(json.dumps(row, ensure_ascii=False) + "\n")
        print(json.dumps(row, indent=1, ensure_ascii=False))
        if row.get("upload_error"): sys.exit(1)
    finally: LOCK.unlink(missing_ok=True)

if __name__ == "__main__":
    a = sys.argv[1:] or ["plan"]
    if a[0] == "release": release(a[1], "--hold" in a)
    elif a[0] in ("plan", "report"):
        last = {r["slug"]: r for r in rows(LOG)}
        print(f"{'video':10} {'secs':>6} {'render':>7}  {'qa':5} {'published (UTC)':21} url / file")
        for s in ORDER:
            r = last.get(s, {}); print(f"{s:10} {r.get('duration', '-'):>6} {r.get('render_seconds', '-'):>7}  {r.get('qa', '-'):5} {r.get('timestamp', '-'):21} {r.get('url', '-')}  {r.get('file', '')}")
        print(f"posted {len(posted())} of {len(ORDER)}, cap {CAP}")
    else: die(__doc__)
