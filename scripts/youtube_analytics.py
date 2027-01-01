"""Read-only YouTube Analytics pull for any of your channels.

Uses the same OAuth client as the uploader (secrets/client_secret.json) but its OWN token file,
so it never touches secrets/token.json or the upload flow.

  python scripts/youtube_analytics.py --label strata            # first run opens a browser: pick the channel
  python scripts/youtube_analytics.py --label nightbus --days 7
  python scripts/youtube_analytics.py --label strata --start 2026-12-01 --end 2026-12-27

Writes out/analytics/<label>_<end-date>.json and prints a summary.
Note: YouTube Analytics data lags about 2-3 days behind real time.
"""
import argparse
import datetime as dt
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCOPES = [
    "https://www.googleapis.com/auth/yt-analytics.readonly",
    "https://www.googleapis.com/auth/youtube.readonly",
]
CORE = "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained,subscribersLost"


def get_creds(secret: Path, token: Path):
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow

    creds = Credentials.from_authorized_user_file(str(token), SCOPES) if token.exists() else None
    if creds and creds.expired and creds.refresh_token:
        try:
            creds.refresh(Request())
        except Exception:
            creds = None  # refresh token expired/revoked (Testing-mode tokens die after 7 days)
    if not creds or not creds.valid:
        flow = InstalledAppFlow.from_client_secrets_file(str(secret), SCOPES)
        creds = flow.run_local_server(port=0, access_type="offline", prompt="select_account consent")
        token.parent.mkdir(parents=True, exist_ok=True)
        token.write_text(creds.to_json())
    return creds


def query(ya, start, end, **kw):
    r = ya.reports().query(ids="channel==MINE", startDate=start, endDate=end, **kw).execute()
    cols = [h["name"] for h in r.get("columnHeaders", [])]
    return [dict(zip(cols, row)) for row in r.get("rows", [])]


def safe(label, fn):
    try:
        return fn()
    except Exception as e:  # one unsupported report should not sink the rest
        print(f"  ! {label} skipped: {str(e).splitlines()[0][:160]}")
        return None


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--label", required=True, help="short name for this channel, e.g. strata or nightbus")
    p.add_argument("--days", type=int, default=28)
    p.add_argument("--start")
    p.add_argument("--end")
    p.add_argument("--client-secret", type=Path, default=ROOT / "secrets" / "client_secret.json")
    a = p.parse_args()

    end = a.end or dt.date.today().isoformat()
    start = a.start or (dt.date.fromisoformat(end) - dt.timedelta(days=a.days - 1)).isoformat()
    token = ROOT / "secrets" / f"analytics_token_{a.label}.json"

    from googleapiclient.discovery import build

    creds = get_creds(a.client_secret, token)
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    ya = build("youtubeAnalytics", "v2", credentials=creds, cache_discovery=False)

    ch = yt.channels().list(part="snippet,statistics", mine=True).execute()["items"][0]
    print(f"\nChannel: {ch['snippet']['title']}  ({ch['id']})   {start} -> {end}")
    print(f"Lifetime: {int(ch['statistics'].get('subscriberCount', 0)):,} subs, {int(ch['statistics'].get('viewCount', 0)):,} views, {ch['statistics'].get('videoCount')} videos")

    out = {"channel": {"id": ch["id"], "title": ch["snippet"]["title"], "lifetime": ch["statistics"]}, "range": [start, end]}
    out["totals"] = safe("totals", lambda: query(ya, start, end, metrics=CORE))
    out["daily"] = safe("daily", lambda: query(ya, start, end, metrics="views,estimatedMinutesWatched,subscribersGained", dimensions="day", sort="day"))
    out["by_format"] = safe("shorts vs long-form", lambda: query(ya, start, end, metrics="views,estimatedMinutesWatched,averageViewPercentage", dimensions="creatorContentType"))
    out["traffic_sources"] = safe("traffic sources", lambda: query(ya, start, end, metrics="views,estimatedMinutesWatched", dimensions="insightTrafficSourceType", sort="-views"))
    top = safe("top videos", lambda: query(ya, start, end, metrics=CORE, dimensions="video", sort="-views", maxResults=25)) or []

    if top:  # attach titles
        meta = yt.videos().list(part="snippet,contentDetails", id=",".join(r["video"] for r in top)).execute()["items"]
        titles = {m["id"]: m["snippet"]["title"] for m in meta}
        for r in top:
            r["title"] = titles.get(r["video"], "?")
        best = top[0]["video"]
        out["retention_top_video"] = safe("retention", lambda: query(
            ya, start, end, metrics="audienceWatchRatio,relativeRetentionPerformance",
            dimensions="elapsedVideoTimeRatio", filters=f"video=={best}"))
    out["top_videos"] = top

    t = (out["totals"] or [{}])[0]
    if t:
        print(f"\nViews {t.get('views', 0):,} | Watch {t.get('estimatedMinutesWatched', 0):,} min | Avg view {t.get('averageViewDuration', 0)} s "
              f"({t.get('averageViewPercentage', 0):.1f}%) | Subs +{t.get('subscribersGained', 0)} / -{t.get('subscribersLost', 0)}")
    if out["by_format"]:
        print("By format: " + ", ".join(f"{r['creatorContentType']}: {r['views']:,} views" for r in out["by_format"]))
    if top:
        print("\nTop videos:")
        for r in top[:10]:
            print(f"  {r['views']:>8,}  {r['averageViewPercentage']:5.1f}% viewed  {r['title'][:60]}")

    dst = ROOT / "out" / "analytics" / f"{a.label}_{end}.json"
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(out, indent=2))
    print(f"\nSaved {dst.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
