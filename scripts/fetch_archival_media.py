"""Real photos and short clips for a StrataCurious film, only from open archives and only with a licence that allows it: public domain, CC0 or CC BY. Free, no key.

  python scripts/fetch_archival_media.py "Kola Superdeep Borehole" --slug kola [--clips] [--most 6] [--source usgs]
        downloads the best finds in high resolution to out/assets/archival/kola/, writes credits.json and _sheet.jpg to LOOK at. Run it again with other words for more.
        "File:Name.jpg" fetches exactly that file of Wikimedia Commons, "Category:Name" looks through a category.
  ... --dry-run                                         a trial of the whole way with one single file
  python scripts/fetch_archival_media.py --slug kola --look 3 [--from 10 --to 20]            clip number 3 as 24 timed pictures, to choose the seconds from
  python scripts/fetch_archival_media.py --slug kola --use 3 --as drill [--from 4 --to 9]    puts number 3 into the film: night1/kola/public/real/drill.jpg (a clip: drill.mp4, silent, 12 s at most)
  python scripts/fetch_archival_media.py --slug kola --credits                               the credit lines of the pictures the film shows (--film FOLDER for a film outside night1/)

Archives: Wikimedia Commons, NASA's image and video library, and the USGS and NOAA collections on Commons (their own sites have no search interface, and there every file has a checked licence).
Refused: share-alike, non-commercial, no-derivatives, "no known restrictions", unclear licences, and files marked with personality or trademark rights. Nothing is fetched from any other address.
Files come one at a time. When an archive says "too many requests" the run stops there, keeps what it has and says so: try again later, never in a loop.
credits.json gets one entry per file: filename, source_url, creator/agency, license, attribution_text (and what the archive says about it). --use copies that entry to real.json in the film's folder;
from there templates/remotion/Evidence.tsx takes the source badge, and night1/pipeline/auto.py and batch.py add attribution_text to the YouTube description by themselves.
"""
import argparse, hashlib, html, json, re, subprocess, sys, time, unicodedata
from datetime import date
from itertools import zip_longest
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parent.parent
STORE = ROOT / "out" / "assets" / "archival"
COMMONS, NASA = "https://commons.wikimedia.org/w/api.php", "https://images-api.nasa.gov"
HOSTS = ("commons.wikimedia.org", "upload.wikimedia.org", "thumb.wikimedia.org", "images-api.nasa.gov", "images-assets.nasa.gov")  # nothing is ever fetched from anywhere else
FREE = re.compile(r"public domain|pdm( 1\.0)?|cc0( 1\.0)?|cc[ -]by[ -]\d\.\d( [a-z-]+)?|attribution", re.I)
FOREIGN = re.compile(r"copyright|©|\(c\)|courtesy|all rights|getty|reuters|\bAP\b|\bESA\b|JAXA|SpaceX|Roscosmos|university|institute", re.I)  # third-party work inside NASA's library
AGENCY = {"usgs": "PD-USGov-USGS", "noaa": "PD-USGov-NOAA"}  # the licence notes on Commons that mark their work
SOURCES = ("commons", "nasa", "usgs", "noaa")
SHORTEST = 500                      # pixels, short side of a photo (360 for clips)
MOST = {"photo": 60, "clip": 150}   # MB per file
FILES = {"photo": 6, "clip": 3}     # files per search
CLIP = 12                           # seconds of a clip in a film
FONT = "C\\:/Windows/Fonts/arialbd.ttf" if sys.platform == "win32" else "/System/Library/Fonts/Helvetica.ttc"


class TooLarge(Exception): pass
class Pause(Exception): pass  # an archive wants us to slow down
def die(m): sys.exit(f"STOPPED: {m}")
def allowed(url):
    if urlsplit(url).scheme != "https" or urlsplit(url).hostname not in HOSTS: die(f"not one of the archives: {urlsplit(url).hostname}")
    return url


class SameArchives(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl): return super().redirect_request(req, fp, code, msg, headers, allowed(newurl))


def get(url, params=None, most=20):
    """Bytes of one address of the archives. A server with trouble gets two more tries; "too many requests" gets one, if the wait it asks for is short."""
    url = allowed(url.replace("http://", "https://", 1) + (f"?{urlencode(params)}" if params else ""))
    for again in (3, 10, None):
        try:
            with build_opener(SameArchives).open(Request(url.replace(" ", "%20"), headers={"User-Agent": "archival-media-finder/1.0 (educational video research)"}), timeout=60) as r:
                if int(r.headers.get("Content-Length") or 0) > most * 1_000_000: raise TooLarge(f"{int(r.headers['Content-Length']) // 1_000_000} MB, over {most} MB")
                data = r.read(most * 1_000_000 + 1)
            if len(data) > most * 1_000_000: raise TooLarge(f"over {most} MB")
            return data
        except HTTPError as e:
            if e.code == 429:
                wait = e.headers.get("Retry-After") or ""; wait = int(wait) if wait.isdigit() else 60
                if wait > 20 or again != 3: raise Pause(f"{urlsplit(url).hostname} asks for a pause ({wait} s at least)")
                again = max(wait, 5)
            if e.code not in (429, 500, 502, 503) or again is None: raise
            time.sleep(again)


def plain(s): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", str(s or "")))).strip()


def ask(params):
    """One question to Wikimedia Commons. Its search is often too busy for a moment: two more tries, but only for the first question that meets it."""
    for again in (None,) if ask.busy else (4, 12, None):
        d = json.loads(get(COMMONS, {"action": "query", "format": "json", "formatversion": 2, **params}))
        if "error" not in d: return d.get("query", {}).get("pages", [])
        if "busy" in d["error"].get("code", "") and again is None: ask.busy = True
        if "busy" not in d["error"].get("code", "") or again is None: raise ValueError(d["error"].get("info", "error"))
        time.sleep(again)


ask.busy = False


# ---------- the archives: each returns (finds with a free licence, how many were refused) ----------
def commons(query, kind, agency=None):
    info = {"prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiextmetadatafilter": "LicenseShortName|LicenseUrl|Artist|DateTimeOriginal|ImageDescription|Restrictions"}
    listing = lambda name: ask({"generator": "categorymembers", "gcmtitle": name, "gcmtype": "file", "gcmlimit": 100, **info})
    if re.match("file:", query, re.I): pages = ask({"titles": query, **info})
    elif re.match("category:", query, re.I): pages = listing(query)
    else:
        try: pages = ask({"generator": "search", "gsrsearch": f"{query} filetype:{'video' if kind == 'clip' else 'bitmap'}" + (f' hastemplate:"{AGENCY[agency]}"' if agency else ""), "gsrnamespace": 6, "gsrlimit": 40, **info})
        except ValueError as e:
            if agency: raise
            pages = listing(f"Category:{query[:1].upper()}{query[1:]}"); print(f"  Wikimedia's search says: {e} Took the category of that name instead ({len(pages)} files). Try the search again in a few minutes.")
    good, refused = [], 0
    for p in sorted(pages, key=lambda p: p.get("index", 0)):
        if "imageinfo" not in p: continue
        i = p["imageinfo"][0]; m = {k: plain(v["value"]) for k, v in i["extmetadata"].items()}; lic = m.get("LicenseShortName", "")
        if not i["mime"].startswith("video" if kind == "clip" else "image") or i["mime"] in ("image/svg+xml", "image/gif"): continue
        if not FREE.fullmatch(lic) or m.get("Restrictions") or min(i["width"], i["height"]) < (360 if kind == "clip" else SHORTEST): refused += 1; continue
        good.append({"kind": kind, "archive": "Wikimedia Commons", "title": re.sub(r"^File:|\.\w+$", "", p["title"]), "about": m.get("ImageDescription", "")[:600], "by": m.get("Artist", "")[:80] or {"usgs": "U.S. Geological Survey", "noaa": "NOAA"}.get(agency, "unknown author"),
                     "date": m.get("DateTimeOriginal", "")[:40], "license": lic, "license_url": m.get("LicenseUrl", ""), "page": i["descriptionurl"], "width": i["width"], "height": i["height"], "bytes": i["size"], "seconds": round(i.get("duration") or 0, 1), "url": i["url"], "mime": i["mime"], "id": p["title"]})
    return good, refused


def nasa(query, kind):
    d = json.loads(get(NASA + "/search", {"q": query, "media_type": "video" if kind == "clip" else "image", "page_size": 30}))["collection"]["items"]; good, refused = [], 0
    for x in d:
        a = x["data"][0]; by = plain(a.get("photographer") or a.get("secondary_creator") or "")
        if FOREIGN.search(f"{by} {plain(a.get('description'))} {a.get('title')}"): refused += 1; continue
        good.append({"kind": kind, "archive": "NASA Image and Video Library", "title": plain(a["title"]), "about": plain(a.get("description"))[:600], "by": by if "NASA" in by else f"NASA/{by}" if by else f"NASA/{a.get('center', '')}".strip("/"), "date": a.get("date_created", "")[:10],
                     "license": "Public domain", "license_url": "", "page": f"https://images.nasa.gov/details/{a['nasa_id']}", "width": 0, "height": 0, "bytes": 0, "seconds": 0, "url": "", "mime": "", "id": a["nasa_id"]})
    return good, refused


def search(query, kind, only=None):
    """The finds of all archives, best first and in turns. An agency named in the words ("USGS Fiji earthquake map") is asked first, with the other words."""
    named = [a for a in AGENCY if re.search(rf"\b{a}\b", query, re.I)]; words = re.sub(r"\b(usgs|noaa|nasa)\b", " ", query, flags=re.I).strip() if named or re.search(r"\bnasa\b", query, re.I) else query
    exact = re.match("(file|category):", query, re.I); order = [only] if only else ["commons"] if exact else named + [s for s in (("nasa", "commons") if re.search(r"\bnasa\b", query, re.I) else ("commons", "nasa")) + ("usgs", "noaa") if s not in named]
    lists, refused = [], 0
    for s in order:
        try: good, no = nasa(words, kind) if s == "nasa" else commons(query if s == "commons" and exact else words, kind, s if s in AGENCY else None)
        except (OSError, ValueError, KeyError, Pause) as e: print(f"  {s}: no answer ({getattr(e, 'code', '') or e or type(e).__name__})"); continue
        print(f"  {s}: {len(good)} free, {no} refused for licence, rights or size"); lists.append(good); refused += no
    out = {f["page"]: f for row in zip_longest(*lists) for f in row if f}
    return sorted(out.values(), key=lambda f: 0 < max(f["width"], f["height"]) < 1000), refused  # small ones last, otherwise in the archives' own order


# ---------- the files ----------
def original(x):
    """Address of the best version that is not larger than a film needs."""
    if x["archive"].startswith("NASA"):
        files = [i["href"] for i in json.loads(get(f"{NASA}/asset/{x['id']}"))["collection"]["items"]]
        for end in ("~large.jpg", "~orig.jpg", "~medium.jpg", "~orig.png") if x["kind"] == "photo" else ("~large.mp4", "~medium.mp4", "~orig.mp4", "~mobile.mp4"):
            for f in files:
                if f.lower().endswith(end): return f
        raise ValueError("no usable file")
    if x["kind"] == "photo":
        if x["mime"] in ("image/jpeg", "image/png") and max(x["width"], x["height"]) <= 4000: return x["url"]
        step = 3840 if x["width"] > 3840 else 1920 if x["width"] > 1920 else 1280  # the sizes Wikimedia keeps ready
        return ask({"titles": x["id"], "prop": "imageinfo", "iiprop": "url", "iiurlwidth": step})[0]["imageinfo"][0]["thumburl"]
    if x["height"] <= 1080 and x["bytes"] <= MOST["clip"] * 1_000_000: return x["url"]
    sizes = [d for d in ask({"titles": x["id"], "prop": "videoinfo", "viprop": "derivatives"})[0]["videoinfo"][0]["derivatives"] if d.get("transcodekey") and 360 <= d.get("height", 0) <= 1080 and d.get("bandwidth", 0) * x["seconds"] / 8 <= MOST["clip"] * 1_000_000]
    if not sizes: raise TooLarge(f"{x['bytes'] // 1_000_000} MB and no smaller version")
    return max(sizes, key=lambda d: (d["height"], d["bandwidth"]))["src"]


def book(slug): return STORE / slug / "credits.json"
def entries(slug): return json.loads(book(slug).read_text(encoding="utf8")) if book(slug).exists() else []
def tidy(s, n): s = re.sub(r"[<>]", "", s); return s if len(s) <= n else s[:n - 3].rsplit(" ", 1)[0] + "..."
def short_name(s): return tidy(s if len(s) <= 40 or not 3 < s.find(",") <= 40 else s[:s.find(",")], 44)  # "Leonid Kulik, the expedition to..." is Leonid Kulik
def year(x): m = re.search(r"\b1[5-9]\d\d\b|\b20\d\d\b", x["date"]); return m[0] if m else ""


def attribution(x):
    """Title, creator, licence, source: what CC BY asks for, and good manners for the public domain."""
    lic = x["license"] if not re.fullmatch("public domain", x["license"], re.I) else "public domain"; link = f" ({x['license_url'].replace('http://', 'https://', 1)})" if re.match(r"cc[ -]by", lic, re.I) and x["license_url"] else ""
    return f"{'Video' if x['kind'] == 'clip' else 'Photo'}: \"{tidy(x['title'], 90)}\" by {tidy(x['by'], 70)}{', ' + year(x) if year(x) else ''}, {lic}{link}, cropped, via {x['archive']}: {x['page']}"


def probe(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", f], capture_output=True, text=True); d = json.loads(r.stdout or "{}"); s = (d.get("streams") or [{}])[0]
    return s.get("width", 0), s.get("height", 0), float(d.get("format", {}).get("duration") or 0)


def fetch(slug, query, kind, most, only):
    d = STORE / slug; d.mkdir(parents=True, exist_ok=True); have = entries(slug); known = {e["source_url"] for e in have}; print(f'"{query}", {kind}s:')
    finds, refused = search(query, kind, only); finds = [f for f in finds if f["page"] not in known]; got, tired = [], set()
    def one(x):
        try:
            url = original(x); raw = get(url, most=MOST[kind]); end = Path(urlsplit(url).path).suffix.lower().replace(".jpeg", ".jpg")
            word = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", x["title"]).encode("ascii", "ignore").decode().lower()).strip("-")[:48].strip("-") or kind
            f = d / f"{word}-{hashlib.sha256(x['page'].encode()).hexdigest()[:6]}{end}"; f.write_bytes(raw); w, h, secs = probe(f)
            if not w: f.unlink(); return None, "the file cannot be read"
            return {"filename": f.name, "source_url": x["page"], "creator/agency": x["by"], "license": x["license"], "attribution_text": attribution(x), "license_url": x["license_url"], "kind": kind, "title": x["title"], "about": x["about"], "date": x["date"], "archive": x["archive"],
                       "size": [w, h], "seconds": round(secs, 1) if kind == "clip" else 0, "keyword": query, "fetched": date.today().isoformat(), "sha256": hashlib.sha256(raw).hexdigest()}, None
        except Pause as e: tired.add(x["archive"]); return None, str(e)
        except (OSError, ValueError, KeyError, IndexError, TooLarge) as e: return None, str(getattr(e, "code", "") or e or type(e).__name__)
    for x in finds:  # what cannot be fetched is replaced by the next find
        if len(got) == most: break
        if x["archive"] in tired: continue
        e, why = one(x)
        if not e: print(f"  skipped {x['title'][:60]}: {why}"); continue
        got.append(e); have.append(e); book(slug).write_text(json.dumps(have, indent=1, ensure_ascii=False) + "\n", encoding="utf8")  # no file without its entry
        time.sleep(0.5)
    if tired: print(f"  {', '.join(tired)}: enough for now, the rest was not asked for. Run this again in some minutes.")
    if not got and tired: return 1
    if not got: print(f"nothing new with a free licence ({refused} refused). Try other words: the place, the person, the ship, the instrument, the local language."); return 1
    for n, e in enumerate(have, 1):
        if e in got: print(f"{n:>3}  {e['filename']}  {e['size'][0]}x{e['size'][1]}{', ' + str(e['seconds']) + ' s' if e['seconds'] else ''} | {e['license']} | {e['date'] or 'no date'} | {e['creator/agency'][:50]}\n     {e['about'][:220] or e['title']}")
    sheet(slug); rel = lambda p: p.relative_to(ROOT).as_posix()
    print(f"\n{len(got)} new, {len(have)} in all: {rel(d)}/, credits in {rel(book(slug))}\nLook at {rel(d / '_sheet.jpg')}: does it really show what the voice says?")
    return 0


def sheet(slug):
    """All files of the folder with their numbers."""
    d = STORE / slug; have = entries(slug); cols = min(4, len(have)); cmd, chain = [], []
    for i, e in enumerate(have):
        cmd += (["-ss", str(e["seconds"] / 2)] if e["kind"] == "clip" else []) + ["-i", d / e["filename"]]; text = re.sub(r"[^\w .-]", " ", f"{i + 1}  {'CLIP ' if e['kind'] == 'clip' else ''}{e['filename']}")[:38]
        chain.append(f"[{i}:v]trim=end_frame=1,scale=440:400:force_original_aspect_ratio=decrease,pad=440:436:(ow-iw)/2:36+(400-ih)/2:0x181B22,setsar=1,format=yuvj420p,drawtext=fontfile='{FONT}':text='{text}':x=8:y=9:fontsize=19:fontcolor=white[p{i}]")
    grid = "|".join(f"{(i % cols) * 446}_{(i // cols) * 442}" for i in range(len(have))); join = f"{''.join(f'[p{i}]' for i in range(len(have)))}xstack=inputs={len(have)}:fill=black:layout={grid}[o]" if len(have) > 1 else "[p0]null[o]"
    subprocess.run([str(c) for c in ("ffmpeg", "-v", "error", "-y", *cmd, "-filter_complex", ";".join([*chain, join]), "-map", "[o]", "-frames:v", "1", "-q:v", "3", d / "_sheet.jpg")], check=True)


def pick(slug, which):
    have = entries(slug); n = int(which) - 1 if which.isdigit() else next((i for i, e in enumerate(have) if e["filename"] == which), -1)
    if not 0 <= n < len(have): die(f"no file {which!r} in {book(slug).relative_to(ROOT).as_posix()}: fetch it first")
    f = STORE / slug / have[n]["filename"]
    if not f.exists(): die(f"{f.name} is gone: delete its entry in credits.json and fetch it again")
    return have, have[n], f


def look(slug, which, start, end):
    _, e, f = pick(slug, which)
    if e["kind"] != "clip": die("only clips need this: look at the photo itself")
    a = start or 0; b = min(end or e["seconds"], e["seconds"]); step = max(0.1, (b - a) / 24); out = STORE / slug / f"_{f.stem}.jpg"
    subprocess.run([str(v) for v in ("ffmpeg", "-v", "error", "-y", "-ss", a, "-t", b - a, "-i", f, "-vf", f"fps={1 / step:.4f}:round=up,scale=300:-2,drawtext=fontfile='{FONT}':text='%{{pts\\:flt\\:{a}}}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x4:padding=4", "-frames:v", "1", "-q:v", "3", out)], check=True)
    print(f"{e['title']}: {e['seconds']} s. Look at {out.relative_to(ROOT).as_posix()}: seconds {a:g} to {b:g}, one picture every {step:.2f} s.")


# ---------- in the film ----------
def film_folder(slug, film=None):
    d = ROOT / film if film else ROOT / "night1" / slug
    if re.sub(r"\W|_", "", d.resolve().as_posix().lower()).find("afterhourslore") >= 0 or "/out/" in d.resolve().as_posix() + "/": die("only for StrataCurious films in their own folder")
    if not d.is_dir(): die(f"no film folder {d.relative_to(ROOT).as_posix()}")
    return d


def use(slug, which, name, start, end, film=None):
    if not re.fullmatch(r"[a-z][a-z0-9_]{1,30}", name or ""): die("--as needs a name in small letters and digits, such as trees or crew1929")
    d = film_folder(slug, film); have, e, f = pick(slug, which); clip = e["kind"] == "clip"; real = d / "public" / "real"; real.mkdir(parents=True, exist_ok=True); out = real / f"{name}.{'mp4' if clip else 'jpg'}"
    if clip:
        a = start or 0; b = end if end is not None else min(a + 6, e["seconds"])
        if not 0.5 <= b - a <= CLIP: die(f"a clip is 0.5 to {CLIP} seconds long: use --from and --to")
        cmd = ["ffmpeg", "-v", "error", "-y", "-ss", a, "-t", b - a, "-i", f, "-vf", "scale='if(gt(iw,ih),min(iw,1920),-2)':'if(gt(iw,ih),-2,min(ih,1920))':flags=lanczos,fps=30,format=yuv420p", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-g", "15", "-movflags", "+faststart", "-map_metadata", "-1", out]
    else: cmd = ["ffmpeg", "-v", "error", "-y", "-i", f, "-frames:v", "1", "-vf", "scale='if(gt(iw,ih),min(iw,3400),-1)':'if(gt(iw,ih),-1,min(ih,2600))':flags=lanczos", "-map_metadata", "-1", "-q:v", "2", out]
    if subprocess.run([str(c) for c in cmd]).returncode or not out.exists(): die("the file could not be read: take another one")
    w, h, _ = probe(out); store = d / "real.json"; all_ = json.loads(store.read_text(encoding="utf8")) if store.exists() else {}
    all_[name] = {"file": f"real/{out.name}", "kind": e["kind"], "size": [w, h], "badge": f"{short_name(e['creator/agency'])}{', ' + year(e) if year(e) else ''}", **{k: e[k] for k in ("filename", "source_url", "creator/agency", "license", "attribution_text", "title", "about", "date")}, "sha256": hashlib.sha256(out.read_bytes()).hexdigest()}
    store.write_text(json.dumps(all_, indent=1, ensure_ascii=False) + "\n", encoding="utf8"); where = out.relative_to(ROOT).as_posix(); e["used_as"] = sorted({*e.get("used_as", []), where}); book(slug).write_text(json.dumps(have, indent=1, ensure_ascii=False) + "\n", encoding="utf8")
    print(f"{where}  {w}x{h}  {out.stat().st_size // 1024:,} KB\n  {e['attribution_text']}\n  archive says: {e['about'][:400] or e['title']}")


def shown(slug, film=None):
    """{name: entry} of the real pictures that the film's code uses."""
    d = film_folder(slug, film); store = d / "real.json"; all_ = json.loads(store.read_text(encoding="utf8")) if store.exists() else {}
    code = "\n".join(f.read_text(encoding="utf8", errors="ignore") for g in ("src/**/*.ts*", "blender/*.py") for f in d.glob(g)) if all_ else ""
    return {n: e for n, e in all_.items() if re.search(rf"\breal\.{re.escape(n)}\b|{re.escape(e['file'])}|\[[\"']{re.escape(n)}[\"']\]", code) or (e.get("src") and e["src"] in code)}


def with_credits(slug, text, film=None):
    """The YouTube description with the credit of every real picture on screen that it does not link yet, before the hashtags at its end."""
    lines = [e["attribution_text"] for e in shown(slug, film).values() if e["source_url"] not in text]
    if not lines: return text
    m = re.search(r"\n\s*(?:#\w+\s*)+$", text); head, tags = (text[:m.start()], text[m.start():].strip()) if m else (text, "")
    return "\n\n".join(x for x in (head.rstrip(), "Real pictures:\n" + "\n".join(lines), tags) if x)


def problems(slug, film=None):
    """What still forbids a release: a real picture from nowhere, changed after the download, missing, or with a licence that is not free."""
    d = film_folder(slug, film); store = d / "real.json"; all_ = json.loads(store.read_text(encoding="utf8")) if store.exists() else {}; known = {e["file"]: e for e in all_.values()}; bad = []; real = d / "public" / "real"
    for f in sorted(real.iterdir()) if real.is_dir() else []:
        e = known.get(f"real/{f.name}")
        if not e: bad.append(f"real/{f.name} has no entry in real.json: put it in with fetch_archival_media.py --use")
        elif hashlib.sha256(f.read_bytes()).hexdigest() != e["sha256"]: bad.append(f"real/{f.name} was changed after the download: real pictures stay as they are")
        elif not FREE.fullmatch(e["license"]): bad.append(f"real/{f.name}: licence {e['license']!r} is not allowed")
        elif not all(e.get(k) for k in ("source_url", "creator/agency", "attribution_text")) or e["source_url"] not in e["attribution_text"]: bad.append(f"real/{f.name}: its credit is not complete")
    return bad + [f"{e['file']} is missing" for e in all_.values() if not (d / "public" / e["file"]).exists()]


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("keyword", nargs="?", help="what the scene shows"); p.add_argument("--slug", help="the film (without it: made from the keyword)"); p.add_argument("--clips", action="store_true", help="short films instead of photos")
    p.add_argument("--most", type=int, help="files to fetch (6 photos or 3 clips)"); p.add_argument("--source", choices=SOURCES, help="only this archive"); p.add_argument("--dry-run", action="store_true", help="a trial of the whole way with one single file")
    for n in ("look", "use"): p.add_argument(f"--{n}", metavar="N", help="number or name of a fetched file")
    p.add_argument("--as", dest="name", help="its name in the film"); p.add_argument("--from", dest="start", type=float); p.add_argument("--to", dest="end", type=float); p.add_argument("--film", help="the film's folder, when it is not night1/SLUG"); p.add_argument("--credits", action="store_true")
    a = p.parse_args(); slug = a.slug or re.sub(r"[^a-z0-9]+", "", (a.keyword or "").lower())[:30]
    if not re.fullmatch(r"[a-z0-9][a-z0-9_-]{1,39}", slug): p.error("name the film with --slug, a-z and 0-9")
    if "afterhours" in slug or slug.startswith("test_channel"): die("only for StrataCurious")
    if a.look: look(slug, a.look, a.start, a.end)
    elif a.use: use(slug, a.use, a.name, a.start, a.end, a.film)
    elif a.credits:
        print("\n".join(e["attribution_text"] for e in shown(slug, a.film).values()) or "no real pictures in this film")
        for b in problems(slug, a.film): print("PROBLEM:", b)
    elif a.keyword: kind = "clip" if a.clips else "photo"; sys.exit(fetch(slug, a.keyword.strip(), kind, 1 if a.dry_run else max(1, min(a.most or FILES[kind], 20)), a.source))
    else: p.error("what are you looking for?")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); main()
