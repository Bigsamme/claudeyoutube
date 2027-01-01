"""Posts one question under a public StrataCurious video, as the channel. YouTube has no way to pin through an app: pin it by hand.

  python scripts/post_comments.py --auth          once a week at this PC: opens a browser, pick StrataCurious
  python scripts/post_comments.py due             the automatic Shorts that are public and have no comment yet
  python scripts/post_comments.py live            the older videos written down in night1/comments.json
  add --dry-run to either: shows what would be posted, posts nothing

Its sign-in is its own file (secrets/comments_token.json), so the uploader's is never touched. Google has no permission for
"comments only": this one also allows managing videos, but this script only reads videos and adds comments.
A video never gets a second comment from the channel: out/comments_log.jsonl and the video itself are both checked.
"""
import json, re, sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import upload_youtube as up

ROOT = Path(__file__).resolve().parents[1]
TOKEN, SECRET = ROOT / "secrets/comments_token.json", ROOT / "secrets/client_secret.json"
LOG, AUTO, OLDER = ROOT / "out/comments_log.jsonl", ROOT / "out/night1/auto_log.jsonl", ROOT / "night1/comments.json"
HOW = "run once at the PC: python scripts/post_comments.py --auth"


def problem(text):
    """Why this is not a good first comment, or None"""
    if not isinstance(text, str) or not text.strip(): return "there is no comment"
    if len(text) > 200: return f"{len(text)} characters, 200 at most"
    if text.count("?") != 1: return "ask exactly one question"
    if re.search(r"https?:|www\.|[<>#@]", text): return "no links, hashtags, mentions or < >"
    if re.search(r"\b(subscribe|like and|smash|follow (me|us)|niche)\b", text, re.I): return "ask about the video, not for a subscribe or like"


def lines(f): return [json.loads(x) for x in f.read_text(encoding="utf8").splitlines() if x.strip()] if f.exists() else []


def client(auth=False):
    if not auth and not TOKEN.exists(): sys.exit(f"SIGN-IN NEEDED: {HOW}")
    up.SCOPES = ["https://www.googleapis.com/auth/youtube.force-ssl"]  # only in this process
    try: return up.youtube(SECRET, TOKEN, auth, "StrataCurious")
    except SystemExit as e: sys.exit(f"SIGN-IN NEEDED or wrong channel: {str(e).replace('upload_youtube.py', 'post_comments.py')}")


def main():
    a = sys.argv[1:]; dry = "--dry-run" in a; a = [x for x in a if x != "--dry-run"]
    if a == ["--auth"]: client(True); return print("signed in for comments")
    if a not in (["due"], ["live"]): sys.exit(__doc__)
    done = {r["video_id"] for r in lines(LOG)}
    if a == ["due"]:
        now = datetime.now(timezone.utc)
        want = {r["video_id"]: r["comment"] for r in lines(AUTO) if r.get("video_id") and r.get("comment") and r.get("publish_at") and up.parse_time(r["publish_at"]) <= now}
    else: want = json.loads(OLDER.read_text(encoding="utf8"))
    want = {v: t for v, t in want.items() if v not in done}
    if not want: return print("nothing to post")
    for v, t in want.items():
        if p := problem(t): sys.exit(f"STOPPED: {v}: {p}")
    if dry: return print("DRY RUN, nothing posted:", *(f"https://youtu.be/{v}  {t}" for v, t in want.items()), sep="\n  ")
    yt = client(); me = yt.channels().list(part="id", mine=True).execute(num_retries=5)["items"][0]["id"]; failed = 0
    info = {x["id"]: x for x in yt.videos().list(part="snippet,status", id=",".join(want)).execute(num_retries=5)["items"]}
    for v, t in want.items():
        x = info.get(v)
        if not x or x["snippet"]["channelId"] != me or x["status"]["privacyStatus"] != "public": print(f"skipped {v}: not a public video of this channel (yet)"); continue
        try:
            threads = yt.commentThreads().list(part="snippet", videoId=v, maxResults=100).execute(num_retries=5)["items"]
            mine = [c for c in threads if c["snippet"]["topLevelComment"]["snippet"].get("authorChannelId", {}).get("value") == me]
            if mine: cid, how = mine[0]["id"], "already there"
            else:  # no retry: a second try could post it twice
                cid, how = yt.commentThreads().insert(part="snippet", body={"snippet": {"videoId": v, "topLevelComment": {"snippet": {"textOriginal": t}}}}).execute()["id"], "posted"
        except Exception as e: failed += 1; print(f"FAILED {v}: {type(e).__name__}: {str(e)[:200]}"); continue
        with open(LOG, "a", encoding="utf8") as f: f.write(json.dumps({"video_id": v, "comment_id": cid, "how": how, "text": t if how == "posted" else None, "at": datetime.now(timezone.utc).isoformat(timespec="seconds")}, ensure_ascii=False) + "\n")
        print(f"{how}: {x['snippet']['title']}\n  {t if how == 'posted' else ''}\n  pin it here: https://www.youtube.com/watch?v={v}&lc={cid}")
    if failed: sys.exit(1)


if __name__ == "__main__": main()
