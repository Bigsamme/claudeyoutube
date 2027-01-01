"""Find outlier videos on reference channels and study how they open and how fast they talk. Free and read-only.

  python scripts/competitor_intel.py --niche stratacurious --dry-run   check the setup, contact nobody
  python scripts/competitor_intel.py --niche stratacurious             scan and write the report
  python scripts/competitor_intel.py --niche afterhourslore --top 3
  python scripts/competitor_intel.py --niche stratacurious --resolve @fern-tv @VisualVenture
                                                                       look up their channel IDs once (1 quota unit each) and save them

Needs YOUTUBE_API_KEY in .env (or the environment) and channels in scripts/reference_channels.json.
Install once: python -m pip install --user google-api-python-client youtube-transcript-api

Writes only inside out/research/: outliers_<niche>.json (raw data) and winning_patterns.md (every niche scanned so far). --resolve writes the IDs into "_channels" of
scripts/reference_channels.json; what a person or Claude saw when looking at a channel's pictures stands there too ("visual_beats") and goes into the report.
Cuts cannot be counted: that would mean downloading other people's videos. Instead: how fast the opening talks, how long one idea lasts, and where the voice leaves the picture alone.
Quota: about 3 units per channel of the free 10,000 a day; search.list is never used.
Use the report for pacing and hook structure. Never copy a script.
"""
import argparse
import json
import os
import re
import statistics
import sys
import time
from datetime import datetime, timezone
from importlib.util import find_spec
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "scripts" / "reference_channels.json"
OUT = ROOT / "out" / "research"
NICHES = ("stratacurious", "afterhourslore")
SHORT_MAX = 180      # seconds
MIN_GROUP = 5        # fewer videos than this give no useful median
BEST = 3             # videos studied from a channel without outliers (all its videos do about equally well)
SNIPPET_WORDS = 120  # transcript words quoted in the report
ALONE = 1.5          # seconds without a word that count as a beat carried by picture and sound
FORMATS = ("Short", "Long-form")
NUMBER = r"\d|^(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(thir|four|fif|six|seven|eigh|nine)teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundreds?|thousands?|millions?|billions?|trillions?|half|twice)\W*$"


def die(msg):
    sys.exit(f"STOPPED: {msg}")


def api_key():
    """From the environment, else .env. Never printed."""
    key = os.environ.get("YOUTUBE_API_KEY", "")
    env = ROOT / ".env"
    if not key and env.exists():
        for line in env.read_text(encoding="utf-8-sig").splitlines():
            m = re.match(r"\s*(?:export\s+)?YOUTUBE_API_KEY\s*=\s*(.*?)\s*$", line)
            if m:
                key = m.group(1).strip("'\"")
    return key.strip()


def config():
    try:
        return json.loads(CONFIG.read_text(encoding="utf-8-sig"))
    except FileNotFoundError:
        die(f"{CONFIG.name} is missing")
    except json.JSONDecodeError as e:
        die(f"{CONFIG.name} is not valid JSON (line {e.lineno}: {e.msg})")


def channels(niche):
    good, bad = [], []
    for c in config().get(niche, []):
        c = str(c).strip()
        if c.upper().startswith("PASTE") or not c:
            continue
        (good if re.fullmatch(r"UC[\w-]{22}|@[\w.·-]{3,30}", c) else bad).append(c)
    return list(dict.fromkeys(good)), bad


def api_error(e):
    """The error text of the Google library contains the request address with the key in it, so only its reason is shown."""
    status = getattr(e, "status_code", None)
    return f"YouTube API error {status}: {getattr(e, 'reason', '')}" if status else type(e).__name__


def seconds(iso):
    m = re.fullmatch(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", iso or "")
    d, h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0, 0)
    return d * 86400 + h * 3600 + mi * 60 + s


def resolve(yt, handles):
    """Channel IDs of the handles, saved under "_channels" in the config: 1 quota unit each. Returns the handles that do not exist."""
    cfg, missing = config(), []
    for h in handles:
        items = yt.channels().list(part="id,snippet", forHandle=h).execute(num_retries=2).get("items", [])
        if not items or not re.fullmatch(r"UC[\w-]{22}", items[0]["id"]):
            missing.append(h)
            continue
        known = cfg.setdefault("_channels", {}).setdefault(h, {})
        cfg["_channels"][h] = {**known, "id": items[0]["id"], "name": items[0]["snippet"]["title"]}
        print(f"{h}: {items[0]['id']}  {items[0]['snippet']['title']}")
    CONFIG.write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    return missing


def chapters(text):
    """Seconds at which the chapters in a description start. YouTube wants the first at 0:00 and three at least."""
    at = [sum(int(x) * 60 ** k for k, x in enumerate(reversed(m.split(":")))) for m in re.findall(r"(?m)^\W*((?:\d+:)?\d?\d:\d\d)\b", text or "")]
    return at if len(at) >= 3 and at[0] == 0 and at == sorted(set(at)) else []


def recent_videos(yt, channel):
    """Up to 50 latest uploads of one channel: 3 quota units."""
    who = {"forHandle": channel} if channel.startswith("@") else {"id": channel}
    items = yt.channels().list(part="snippet,contentDetails", **who).execute(num_retries=2).get("items", [])
    if not items:
        raise LookupError("no such channel")
    name, uploads = items[0]["snippet"]["title"], items[0]["contentDetails"]["relatedPlaylists"]["uploads"]
    page = yt.playlistItems().list(part="snippet,contentDetails", playlistId=uploads, maxResults=50).execute(num_retries=2)
    info = {i["contentDetails"]["videoId"]: i for i in page.get("items", [])}
    if not info:
        return name, []
    stats = yt.videos().list(part="statistics,contentDetails", id=",".join(info)).execute(num_retries=2)
    out = []
    for v in stats.get("items", []):
        secs, n = seconds(v["contentDetails"].get("duration")), v.get("statistics", {})
        if not secs or "viewCount" not in n:  # live, upcoming or hidden counts
            continue
        i = info[v["id"]]
        out.append({
            "video_id": v["id"], "url": f"https://youtu.be/{v['id']}", "title": i["snippet"]["title"], "channel": name,
            "published": i["contentDetails"].get("videoPublishedAt"), "duration_s": secs, "format": FORMATS[secs > SHORT_MAX],
            "views": int(n["viewCount"]), "likes": int(n.get("likeCount", 0)), "comments": int(n.get("commentCount", 0)),
            "chapters_s": chapters(i["snippet"].get("description")),
        })
    return name, out


def find_outliers(videos, times):
    """Shorts and long-form are judged apart, each against its own channel median. A channel without outliers still gives its best videos, marked "steady"."""
    medians, every = {}, []
    for fmt in FORMATS:
        group = [v for v in videos if v["format"] == fmt]
        if len(group) < MIN_GROUP:
            continue
        med = medians[fmt] = statistics.median(v["views"] for v in group)
        every += [{**v, "channel_median": med, "outlier_multiplier": round(v["views"] / med, 1)} for v in group if med]
    every.sort(key=lambda v: -v["views"] / v["channel_median"])
    return medians, [v for v in every if v["views"] >= times * v["channel_median"]] or [{**v, "steady": True} for v in every[:BEST]]


def speech(entries):
    """Hook, pace and length from raw caption entries ({text, start, duration})."""
    words = []
    for i, e in enumerate(entries):
        text = re.sub(r"\[[^\]]*\]|\([A-Za-z ]*(?:music|applause|laughter)[A-Za-z ]*\)|[♪♫]|>>", " ", e["text"]).split()
        end = e["start"] + e["duration"]
        if i + 1 < len(entries):  # automatic captions overlap: a line ends when the next one starts
            end = min(end, max(entries[i + 1]["start"], e["start"]))
        # captions only time whole lines, so words are spread evenly over their line
        words += [(e["start"] + (end - e["start"]) * k / len(text), w) for k, w in enumerate(text)]
        last = end
    if not words:
        return None
    span = max(last - words[0][0], 1)
    alone = [(round(a["start"] + a["duration"], 1), round(b["start"] - a["start"] - a["duration"], 1)) for a, b in zip(entries, entries[1:]) if b["start"] - a["start"] - a["duration"] >= ALONE]
    ends = [t for t, w in words if re.search(r"[.?!][\"'”’)]*$", w)]  # only captions written by a person have full stops
    ideas = [b - a for a, b in zip([words[0][0], *ends], ends) if b <= 60]
    first = lambda rx: next((round(t, 1) for t, w in words if re.search(rx, w.lower())), None)
    return {
        "cold_open": {"words_15s": sum(t < 15 for t, _ in words), "words_30s": sum(t < 30 for t, _ in words), "first_number_s": first(NUMBER), "first_question_s": first(r"\?") if ends else None,
                      "seconds_per_sentence": round(statistics.median(ideas), 1) if len(ideas) >= 4 else None},
        "picture_alone": {"times": len(alone), "per_minute": round(len(alone) / span * 60, 2), "longest_s": max((n for _, n in alone), default=0), "first_at_s": alone[0][0] if alone else None},
        "hook_0_3s": " ".join(w for t, w in words if t < 3.0), "wpm": round(len(words) / span * 60), "word_count": len(words),
        "first_word_at_s": round(words[0][0], 2), "snippet": " ".join(w for _, w in words[:SNIPPET_WORDS]) + (" ..." if len(words) > SNIPPET_WORDS else ""),
    }


def add_transcripts(videos, delay, known):
    """known: transcripts of the last scan by video id. They are used again, so a day on which YouTube refuses requests loses nothing."""
    from youtube_transcript_api import YouTubeTranscriptApi
    api, blocked, asked = YouTubeTranscriptApi(), None, False
    for v in videos:
        v["transcript"], v["speech"] = known.get(v["video_id"]), None
        if v["transcript"]:
            v["speech"], v["transcript_note"] = speech(v["transcript"]), None
            continue
        if blocked:
            v["transcript_note"] = blocked
            continue
        if asked:
            time.sleep(delay)
        asked = True
        try:
            v["transcript"] = api.fetch(v["video_id"], languages=["en", "en-US", "en-GB"]).to_raw_data()
            v["speech"] = speech(v["transcript"])
            v["transcript_note"] = None if v["speech"] else "no spoken words"
        except Exception as e:  # disabled, missing, other language, private...
            kind = type(e).__name__
            v["transcript_note"] = f"no transcript ({kind})"
            if kind in ("IpBlocked", "RequestBlocked", "TooManyRequests"):
                blocked = f"not fetched: YouTube is refusing transcript requests for now ({kind})"
                print(f"  WARNING: {blocked}; try again in a few hours")
        print(f"  {v['outlier_multiplier']:>6}x  {v['title'][:60]}  {v['transcript_note'] or str(v['speech']['wpm']) + ' wpm'}")


def clean(s):
    return re.sub(r"\s+", " ", str(s)).replace("|", "\\|").replace("<", "&lt;").strip()


def middle(xs):
    xs = [x for x in xs if x is not None]
    return round(statistics.median(xs), 1) if xs else None


def beats(said):
    """One sentence about the first half minute and about the moments without a voice, from several videos."""
    o, p = [s["cold_open"] for s in said], [s["picture_alone"] for s in said]
    idea, num, ask = middle(x["seconds_per_sentence"] for x in o), middle(x["first_number_s"] for x in o), middle(x["first_question_s"] for x in o)
    return (f"Cold open: {middle(x['words_15s'] for x in o):g} words by 0:15, {middle(x['words_30s'] for x in o):g} by 0:30" + (f", first number at {num:g} s" if num is not None else "")
            + (f", first question at {ask:g} s" if ask is not None else "") + (f", a new sentence every {idea:g} s in the first minute" if idea is not None else "")
            + (f". The voice leaves the picture alone for {ALONE} s or more {n:g} times a minute, {middle(x['longest_s'] for x in p):g} s at the longest." if (n := middle(x["per_minute"] for x in p)) else f". The voice almost never leaves the picture alone for {ALONE} s."))


def channel_table(chans, vids):
    """How every channel opens and builds its picture beats. "-": not measured, never guessed."""
    about = config().get("_channels", {})
    md = ["", "**Cold opens and picture beats, channel by channel** (medians of the videos studied; \"-\" means YouTube gave no transcript)", "",
          "| Channel | Format | Studied | With transcript | Words by 0:15 | Words by 0:30 | First number | One sentence lasts | Picture alone, per minute | Chapter length |", "|---|---|---|---|---|---|---|---|---|---|"]
    show = lambda x, unit="": "-" if x is None else f"{x:g}{unit}"
    for c in chans:
        for fmt in FORMATS:
            mine = [v for v in vids if v["channel"] == c["name"] and v["format"] == fmt]; said = [v["speech"] for v in mine if v.get("speech")]
            if mine:
                o = [s["cold_open"] for s in said]; parts = [b - a for v in mine for a, b in zip(v.get("chapters_s", []), [*v.get("chapters_s", [])[1:], v["duration_s"]])]; long = middle(parts)
                md.append(f"| {clean(c['name'])} | {fmt} | {len(mine)} | {len(said)} | {show(middle(x['words_15s'] for x in o))} | {show(middle(x['words_30s'] for x in o))} | {show(middle(x['first_number_s'] for x in o), ' s')} | "
                          f"{show(middle(x['seconds_per_sentence'] for x in o), ' s')} | {show(middle(s['picture_alone']['per_minute'] for s in said))} | {'-' if long is None else f'{int(long) // 60}:{int(long) % 60:02}'} |")
    for c in chans:
        seen = about.get(c["id"], {})
        if seen.get("visual_beats"):
            open_ = [v for v in vids if v["channel"] == c["name"] and v.get("speech")]
            md += ["", f"**How {clean(c['name'])} builds its pictures** ({clean(seen.get('looked_at', 'date unknown'))}):", ""] + [f"- {clean(x)}" for x in seen["visual_beats"]]
            if not open_: md.append("- Its spoken cold open is not measured yet: YouTube gave no transcript. The next scan tries again.")
    return md


def report():
    """One report from every niche scanned so far, so scanning one does not wipe the other."""
    md = ["# Winning patterns", "", "Study the pacing and the way they open. Never copy a script. Titles and transcripts below belong to their channels.", "",
          "The hook is estimated from caption line times. A multiplier compares a video with the median of the same channel and format."]
    for niche in NICHES:
        f = OUT / f"outliers_{niche}.json"
        if not f.exists():
            continue
        d = json.loads(f.read_text(encoding="utf8"))
        vids = d["outliers"]
        md += ["", f"## {niche}", "", f"Scanned {d['scanned_at'][:10]}: {len(d['channels'])} channels, {sum(c['videos'] for c in d['channels'])} videos, {sum(not v.get('steady') for v in vids)} outliers at {d['threshold']}x or more."
               + (f" No outliers, so their best {BEST} are listed instead: {', '.join(dict.fromkeys(clean(v['channel']) for v in vids if v.get('steady')))}." if any(v.get("steady") for v in vids) else "")]
        for fmt in FORMATS:
            said = [v["speech"] for v in vids if v["format"] == fmt and v.get("speech")]
            if said:
                med = lambda k: round(statistics.median(s[k] for s in said))
                hook = round(statistics.median(len(s["hook_0_3s"].split()) for s in said))
                md += ["", f"**{fmt} outliers with a transcript ({len(said)}):** median {med('wpm')} words per minute, {med('word_count')} words in all, {hook} words in the first 3 seconds. {beats(said)}"]
        md += channel_table(d["channels"], vids)
        if vids:
            md += ["", "| Title | Channel | Format | Length | Views | x median | WPM |", "|---|---|---|---|---|---|---|"]
            md += [f"| [{clean(v['title'])}]({v['url']}) | {clean(v['channel'])} | {v['format']} | {v['duration_s'] // 60}:{v['duration_s'] % 60:02} | {v['views']:,} | {v['outlier_multiplier']} | {v['speech']['wpm'] if v.get('speech') else '-'} |" for v in vids]
        for v in vids:
            md += ["", f"### {clean(v['title'])}", "", f"{clean(v['channel'])}, {v['format']}, {v['duration_s'] // 60}:{v['duration_s'] % 60:02}, {v['views']:,} views, **{v['outlier_multiplier']}x** the channel median. {v['url']}", ""]
            s = v.get("speech")
            md += [f"- **0-3 s hook:** {clean(s['hook_0_3s']) or '(nothing spoken yet)'}", f"- **Pace:** {s['wpm']} words per minute, {s['word_count']} words, first word at {s['first_word_at_s']} s", f"- **Opening of the transcript:** {clean(s['snippet'])}"] if s else [f"- {v.get('transcript_note')}"]
    (OUT / "winning_patterns.md").write_text("\n".join(md) + "\n", encoding="utf8")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--niche", choices=NICHES, required=True, help="which list of reference_channels.json to scan")
    p.add_argument("--top", type=int, default=5, help="outliers per channel to study (5)")
    p.add_argument("--times", type=float, default=3.0, help="outlier = this many times the channel median (3.0)")
    p.add_argument("--delay", type=float, default=1.0, help="seconds between transcript requests (1.0, never less)")
    p.add_argument("--dry-run", action="store_true", help="check key, channels and libraries; contact nobody")
    p.add_argument("--resolve", nargs="*", metavar="@HANDLE", help="only look up the channel IDs of these handles (none named: every handle without one) and save them")
    a = p.parse_args()
    if a.top < 1 or a.times <= 1:
        p.error("--top must be 1 or more and --times above 1")

    key, (ids, bad) = api_key(), channels(a.niche)
    libs = [n for n, m in (("google-api-python-client", "googleapiclient"), ("youtube-transcript-api", "youtube_transcript_api")) if not find_spec(m)]
    todo = []
    if not key:
        todo.append("add YOUTUBE_API_KEY=... to the .env file in the project folder")
    if not ids:
        todo.append(f"add channel IDs to '{a.niche}' in scripts/{CONFIG.name}")
    if bad:
        todo.append(f"fix these entries (need UC... with 24 characters, or @handle): {', '.join(bad)}")
    if libs:
        todo.append("run: python -m pip install --user " + " ".join(libs))
    if a.dry_run:
        print(f"niche: {a.niche}\nAPI key: {'found' if key else 'missing'}\nchannels: {len(ids)}\nlibraries: {'ok' if not libs else 'missing ' + ', '.join(libs)}\nquota: about {3 * len(ids)} of 10,000 free units, up to {a.top * len(ids)} transcripts\nwould write: out/research/outliers_{a.niche}.json, out/research/winning_patterns.md")
        print("ready" if not todo else "to do:\n" + "\n".join(f"  - {t}" for t in todo))
        sys.exit(bool(todo))
    if todo:
        die("; ".join(todo))

    from googleapiclient.discovery import build
    from googleapiclient.errors import HttpError
    yt = build("youtube", "v3", developerKey=key, cache_discovery=False)
    saved = {h: x["id"] for h, x in config().get("_channels", {}).items() if x.get("id")}
    if a.resolve is not None:
        if strange := [h for h in a.resolve if h not in ids]:
            die(f"not in the '{a.niche}' list: {', '.join(strange)}")
        try:
            missing = resolve(yt, a.resolve or [c for c in ids if c.startswith("@") and c not in saved])
        except (HttpError, OSError) as e:
            die(f"{api_error(e)} (nothing was written)")
        sys.exit(f"STOPPED: no such channel: {', '.join(missing)}" if missing else 0)
    chans, found = [], []
    for c in ids:
        try:
            name, videos = recent_videos(yt, saved.get(c, c))
        except HttpError as e:
            if e.status_code in (400, 401, 403):  # wrong key, API not switched on, or quota used up: every channel would fail
                die(f"{api_error(e)} (nothing was written)")
            print(f"{c}: skipped, {api_error(e)}")
            continue
        except (LookupError, OSError) as e:
            print(f"{c}: skipped, {e if isinstance(e, LookupError) else api_error(e)}")
            continue
        medians, hits = find_outliers(videos, a.times)
        print(f"{name}: {len(videos)} videos, medians {({k: int(m) for k, m in medians.items()}) or 'none (too few videos)'}, {(n := sum(not v.get('steady') for v in hits))} outliers" + ("" if n else f", studying its best {len(hits)} instead"))
        chans.append({"id": c, "name": name, "videos": len(videos), "medians": medians, "outliers_found": n})
        found += hits[:a.top]
    if not chans:
        die("no channel could be read (nothing was written)")
    last = OUT / f"outliers_{a.niche}.json"
    known = {v["video_id"]: v["transcript"] for v in json.loads(last.read_text(encoding="utf8"))["outliers"] if v.get("transcript")} if last.exists() else {}
    add_transcripts(found, max(a.delay, 1.0), known)
    found.sort(key=lambda v: -v["outlier_multiplier"])
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"outliers_{a.niche}.json").write_text(json.dumps({"niche": a.niche, "scanned_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "threshold": a.times, "channels": chans, "outliers": found}, indent=1, ensure_ascii=False), encoding="utf8")
    report()
    print(f"wrote out/research/outliers_{a.niche}.json and out/research/winning_patterns.md")


if __name__ == "__main__":
    main()
