"""Upload a finished film to the StrataCurious YouTube channel (YouTube Data API v3, OAuth 2.0, resumable).

One-time sign-in:  python scripts/upload_youtube.py --auth
Upload:            python scripts/upload_youtube.py --file out/film.mp4 --qa film/qa.json --title "..." --description "..." --tags "a,b"
Overnight:         add --morning-drop (private now, public at the next free 09:00 local time)
Every 12 hours:    add --noon-midnight (private now, public at the next free 12:00 or 00:00 local time)
Fix a thumbnail:   --set-thumbnail --file out/film.mp4 (only for a video in the upload log)
Check only:        add --dry-run (runs every guard, never contacts YouTube)

Thumbnail: scripts/thumbnail.py writes out/film.thumb.jpg beside the video; it is set right after the upload.
A thumbnail problem is a warning (console and log) and never fails the upload.

Only --auth opens a browser, so an unattended queue fails with a message instead of hanging.
Install once: python -m pip install --user -r scripts/requirements-youtube.txt
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import thumbnail

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
LOG = OUT / "upload_log.jsonl"
TEST_CLIP = OUT / "test_clip.mp4"
# upload = send videos; readonly = see which channel this sign-in belongs to before sending anything
SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]


def die(msg):
    sys.exit(f"BLOCKED: {msg}")


def utc(t):
    return t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def parse_time(s):
    try:
        t = datetime.fromisoformat(s.replace("Z", "+00:00"))
    except ValueError:
        die(f"--publish-at {s!r} is not ISO 8601, e.g. 2027-01-05T14:00:00Z")
    if t.tzinfo is None:
        die("--publish-at needs a time zone; end it with Z for UTC")
    return t


def log_rows():
    return [json.loads(x) for x in LOG.read_text(encoding="utf8").splitlines() if x.strip()] if LOG.exists() else []


def next_morning(hour):
    """Next HH:00 local time at least an hour away, skipping days that already have a scheduled drop."""
    taken = {parse_time(r["publish_at"]).astimezone().date() for r in log_rows() if r.get("publish_at")}
    now = datetime.now()
    day = now.date()
    while True:
        t = datetime(day.year, day.month, day.day, hour)
        if day not in taken and t > now + timedelta(hours=1):
            return t.astimezone()
        day += timedelta(days=1)


def next_twelve(now=None):
    """Next free 00:00 or 12:00 local time, at least 30 minutes away."""
    taken = {parse_time(r["publish_at"]) for r in log_rows() if r.get("publish_at")}
    now = now or datetime.now()
    t = datetime(now.year, now.month, now.day)
    while t <= now + timedelta(minutes=30) or t.astimezone() in taken:
        t += timedelta(hours=12)
    return t.astimezone()


def probe(file):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", str(file)], capture_output=True, text=True)
    if r.returncode:
        die(f"{file.name} is not a readable video: {r.stderr.strip()[:200]}")
    d = json.loads(r.stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None) or die(f"{file.name} has no picture")
    return {"w": v["width"], "h": v["height"], "secs": float(d["format"]["duration"]), "audio": any(s["codec_type"] == "audio" for s in d["streams"])}


def check_qa(file, info, qa):
    """The gate must have passed this film, and nothing it is built from may have changed between the gate and the render."""
    if not qa:
        die("--qa <video>/qa.json is required: only films that passed the QA gate can be uploaded")
    qa = Path(qa).resolve()
    if not qa.exists():
        die(f"no such QA config: {qa}")
    cfg = json.loads(qa.read_text(encoding="utf8"))
    folder = ROOT / "render-queue" / "qa" / cfg["composition"]
    result = folder / "pass.json"
    again = f"run: node templates/qa/qa.mjs {qa.relative_to(ROOT).as_posix()}"
    if not result.exists():
        die(f"no QA result for {cfg['composition']}; {again}")
    p = json.loads(result.read_text(encoding="utf8"))
    if not p.get("passed"):
        die(f"the QA gate did not pass {cfg['composition']}; fix it and {again}")
    if not p.get("sheets") or not all((folder / f"sheet-{i + 1}.png").exists() for i in range(p["sheets"])):
        die(f"the contact sheets are missing; {again}")
    want = p["frames"] / p["fps"]
    if abs(info["secs"] - want) > 0.5 or abs(info["w"] / info["h"] - p["width"] / p["height"]) > 0.01:
        die(f"{file.name} ({info['w']}x{info['h']}, {info['secs']:.1f}s) is not the film that passed QA ({p['width']}x{p['height']}, {want:.1f}s)")
    if not info["audio"]:
        die(f"{file.name} has no sound")
    lo, hi = sorted((result.stat().st_mtime, file.stat().st_mtime))
    parts = [qa, ROOT / cfg["timing"]]
    for d in (ROOT / Path(cfg["entry"]).parent, ROOT / cfg["publicDir"], ROOT / "templates" / "remotion"):
        parts += [f for f in d.rglob("*") if f.is_file()]
    changed = [f for f in parts if lo < f.stat().st_mtime < hi]
    if changed:
        die(f"{changed[0].relative_to(ROOT).as_posix()} changed between the QA gate and the render; {again}, then render again")


def check_channel(file, qa, channel):
    """This tool is for StrataCurious only: nothing from out/test_channel_* or AfterHoursLore, not even a copy of it."""
    if thumbnail.off_limits(file) or (qa and thumbnail.off_limits(qa)) or "afterhourslore" in re.sub(r"[\W_]", "", channel).lower():
        die("AfterHoursLore and out/test_channel_* videos are never uploaded by this tool")
    size, sha = file.stat().st_size, None
    for f in OUT.glob("test_channel_*/**/*.mp4"):
        if f.stat().st_size == size:
            sha = sha or digest(file)
            if digest(f) == sha:
                die(f"{file.name} is a copy of {f.relative_to(ROOT).as_posix()}, which is never uploaded by this tool")


def digest(file):
    h = hashlib.sha256()
    with open(file, "rb") as f:
        for part in iter(lambda: f.read(1 << 20), b""):
            h.update(part)
    return h.hexdigest()


def set_thumbnail(yt, video_id, file):
    """Set the film's thumbnail. Returns what to log; never raises, because the video is already up."""
    try:
        from googleapiclient.http import MediaFileUpload
        path, problem, text = thumbnail.check(file)
        if problem:
            raise RuntimeError(f"{path.name}: {problem}")
        yt.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(str(path), mimetype="image/jpeg", resumable=False)).execute(num_retries=2)
        print(f"thumbnail set: {path.name} ({text})")
        return {"thumbnail": "set", "thumbnail_file": f"out/{path.name}"}
    except Exception as e:
        why = f"{e.status_code} {e.reason}" if hasattr(e, "status_code") else f"{type(e).__name__}: {e}"
        print(f"WARNING: the video is up, but its thumbnail was not set: {why}", file=sys.stderr)
        return {"thumbnail": "failed", "thumbnail_warning": why[:300]}


def log_thumbnail(video_id, result):
    """Add the thumbnail result to the video's own log line."""
    try:
        rows = log_rows()
        for r in rows:
            if r.get("video_id") == video_id:
                r.update(result)
        tmp = LOG.with_suffix(".tmp")
        tmp.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf8")
        tmp.replace(LOG)
    except Exception as e:
        print(f"WARNING: could not log the thumbnail result: {e}", file=sys.stderr)


def check_ignored(path):
    """Refuse to keep a credential anywhere git could commit it."""
    if ROOT in path.parents and subprocess.run(["git", "check-ignore", "-q", str(path)], cwd=ROOT).returncode:
        die(f"{path.name} is not covered by .gitignore")


def youtube(secret, token, auth, channel):
    try:
        from google.auth.exceptions import RefreshError
        from google.auth.transport.requests import Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow
        from googleapiclient.discovery import build
    except ImportError:
        die("missing libraries; run: python -m pip install --user -r scripts/requirements-youtube.txt")
    check_ignored(token)
    how = "run once: python scripts/upload_youtube.py --auth"
    fresh = False
    if auth:
        if not secret.exists():
            die(f"no client secret at {secret}")
        check_ignored(secret)
        creds = InstalledAppFlow.from_client_secrets_file(str(secret), SCOPES).run_local_server(port=0, access_type="offline", prompt="select_account consent")
        fresh = True
    else:
        if not token.exists():
            die(f"not signed in; {how}")
        creds = Credentials.from_authorized_user_file(str(token), SCOPES)
        if not creds.valid:
            try:
                creds.refresh(Request())
            except RefreshError:
                die(f"the sign-in has expired or was revoked; {how}\n(While the Google Cloud app is in 'Testing', sign-ins last 7 days. Publish it to 'In production', then sign in again.)")
            fresh = True
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    items = yt.channels().list(part="snippet", mine=True).execute(num_retries=5).get("items", [])
    if not items:
        die("this Google account has no YouTube channel; sign in again and pick the channel, not the personal profile")
    s = items[0]["snippet"]
    norm = lambda x: re.sub(r"[\W_]", "", x).lower()
    if norm(channel) not in (norm(s["title"]), norm(s.get("customUrl", ""))):
        die(f"signed in to '{s['title']}', not '{channel}'. Nothing was uploaded or saved. {how} and pick {channel}")
    if fresh:  # saved only once the channel is known to be the right one
        token.parent.mkdir(parents=True, exist_ok=True)
        tmp = token.with_name("tmp-" + token.name)
        check_ignored(tmp)
        tmp.write_text(creds.to_json(), encoding="utf8")
        os.chmod(tmp, 0o600)
        tmp.replace(token)
    print(f"channel: {s['title']} ({s.get('customUrl', items[0]['id'])})")
    return yt


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--file", type=Path)
    p.add_argument("--qa", help="the film's qa.json")
    p.add_argument("--title")
    p.add_argument("--description", default="")
    p.add_argument("--tags", default="", help="comma separated")
    p.add_argument("--category", default="28", help="28 = Science & Technology")
    p.add_argument("--privacy", choices=["private", "unlisted", "public"], help="default: private")
    p.add_argument("--publish-at", help="ISO 8601 UTC; stays private until then")
    p.add_argument("--morning-drop", action="store_true", help="unless --privacy or --publish-at is given: private, public at the next free morning")
    p.add_argument("--morning-hour", type=int, default=9, choices=range(24), metavar="0-23", help="local hour for --morning-drop (9)")
    p.add_argument("--noon-midnight", action="store_true", help="private, public at the next free 12:00 or 00:00 local time")
    p.add_argument("--set-thumbnail", action="store_true", help="only set the thumbnail of a film already in the upload log")
    p.add_argument("--client-secret", type=Path, default=ROOT / "secrets" / "client_secret.json")
    p.add_argument("--token", type=Path, default=ROOT / "secrets" / "token.json")
    p.add_argument("--channel", default="StrataCurious", help="refuse to upload to any other channel")
    p.add_argument("--auth", action="store_true", help="sign in through the browser first")
    p.add_argument("--test", action="store_true", help="private upload of out/test_clip.mp4 only; skips the QA gate")
    p.add_argument("--again", action="store_true", help="allow a file that is already in the upload log")
    p.add_argument("--dry-run", action="store_true", help="run the guards, upload nothing")
    a = p.parse_args()
    secret, token = a.client_secret.resolve(), a.token.resolve()

    if a.test:
        a.file, a.title = a.file or TEST_CLIP, a.title or "Upload test"
    if not a.file:
        if a.auth and not a.dry_run:
            youtube(secret, token, True, a.channel)
            print(f"signed in; saved {token}")
            return
        p.error("--file is required")

    # guards
    file = a.file.resolve()
    if file.parent != OUT or file.suffix.lower() != ".mp4":
        die("only out/*.mp4 can be uploaded")
    if not file.is_file() or file.stat().st_size == 0:
        die(f"{file.name} is missing or empty")
    if a.set_thumbnail:
        check_channel(file, a.qa, a.channel)
        sha = digest(file)
        row = next((r for r in reversed(log_rows()) if r.get("sha256") == sha), None) or die(f"{file.name} is not in the upload log")
        if a.dry_run:
            print(f"dry run: would set the thumbnail of {row['url']}: {thumbnail.check(file)[1:]}")
            return
        result = set_thumbnail(youtube(secret, token, a.auth, a.channel), row["video_id"], file)
        log_thumbnail(row["video_id"], result)
        sys.exit(result["thumbnail"] != "set")
    if a.noon_midnight and (a.morning_drop or a.privacy or a.publish_at):
        die("--noon-midnight picks the time itself: leave out --morning-drop, --privacy and --publish-at")
    if not a.title or len(a.title) > 100 or re.search("[<>]", a.title + a.description):
        die("--title is required, up to 100 characters; no < or > in the title or description")
    if len(a.description.encode()) > 5000:
        die("--description is over 5000 bytes")
    tags = [t.strip() for t in a.tags.split(",") if t.strip()]
    if sum(len(t) + (2 if " " in t else 0) for t in tags) + max(0, len(tags) - 1) > 500:
        die("--tags add up to more than 500 characters")
    when = parse_time(a.publish_at) if a.publish_at else None
    if a.morning_drop and not a.privacy and not when:
        when = next_morning(a.morning_hour)
    if a.noon_midnight:
        when = next_twelve()
    privacy = a.privacy or "private"
    if when and privacy != "private":
        die("--publish-at only works with --privacy private (YouTube makes it public at that time)")
    if when and when <= datetime.now(timezone.utc) + timedelta(minutes=10):
        die("--publish-at must be at least 10 minutes ahead; YouTube publishes at once if the time has passed")
    check_channel(file, a.qa, a.channel)
    info = probe(file)
    if a.test:
        if file != TEST_CLIP or privacy != "private" or when or info["secs"] > 10:
            die("--test only uploads out/test_clip.mp4 (10 s or less), private and unscheduled")
    else:
        check_qa(file, info, a.qa)
    sha = digest(file)
    before = next((r for r in log_rows() if r.get("sha256") == sha), None)
    if before and not a.again and not a.test:
        die(f"already uploaded as {before['url']}; use --again to upload it twice")
    publish_at = utc(when) if when else None
    print(f"{file.name}: {file.stat().st_size / 1e6:.1f} MB, {info['secs']:.1f}s, {privacy}" + (f", public at {publish_at} ({when.astimezone():%a %d %b %H:%M} local)" if when else ""))
    if a.dry_run:
        if not a.test:
            path, problem, text = thumbnail.check(file)
            print(f"WARNING: thumbnail {path.name}: {problem}. The video would go up without it; make one with: python scripts/thumbnail.py out/{file.name}" if problem
                  else f"thumbnail: would upload {path.name} ({text}, limit {thumbnail.MAX_BYTES:,})")
            blank = thumbnail.blank_opening(file)
            if blank:
                print(f"WARNING: opening of {file.name}: {blank}")
        print("dry run: all guards passed, nothing uploaded")
        return

    yt = youtube(secret, token, a.auth, a.channel)
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    status = {"privacyStatus": privacy, **({"publishAt": publish_at} if when else {})}
    body = {"snippet": {"title": a.title, "description": a.description, "tags": tags, "categoryId": a.category}, "status": status}
    req = yt.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(str(file), mimetype="video/mp4", chunksize=16 << 20, resumable=True))
    res, t0 = None, time.time()
    try:
        while res is None:
            prog, res = req.next_chunk(num_retries=8)  # retries dropped connections and server errors, waiting longer each time
            if prog:
                print(f"  {prog.progress():.0%}", flush=True)
    except HttpError as e:
        die(f"YouTube refused the upload: {e.status_code} {e.reason}")
    got = res.get("status", {})
    row = {
        "timestamp": utc(datetime.now(timezone.utc)), "video_id": res["id"], "url": f"https://youtu.be/{res['id']}",
        "privacy": got.get("privacyStatus", privacy), "publish_at": got.get("publishAt", publish_at),
        "file": f"out/{file.name}", "title": a.title, "channel": res.get("snippet", {}).get("channelTitle"), "sha256": sha,
    }
    with open(LOG, "a", encoding="utf8") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")
    print(f"uploaded in {time.time() - t0:.0f}s: {row['url']} ({row['privacy']}) on {row['channel']}\nmanage: https://studio.youtube.com/video/{res['id']}/edit", flush=True)
    if not a.test:
        log_thumbnail(res["id"], set_thumbnail(yt, res["id"], file))


if __name__ == "__main__":
    main()
