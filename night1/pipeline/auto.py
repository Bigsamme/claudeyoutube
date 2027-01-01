"""One new StrataCurious Short per run, public at the next free 12:00 or 00:00 local time. Instructions: night1/AUTO.md

  python night1/pipeline/auto.py start            may this run make a Short? shows the slot, used titles, disk, sign-in
  python night1/pipeline/auto.py new SLUG [NICHE_N]   claims the run and makes night1/SLUG from the usual parts; during the niche test with the niche that `start` names (niches.py)
  python night1/pipeline/auto.py hook SLUG "spoken line" "TEXT ON SCREEN" "first picture"   niche test only: the hand-written cold-browse hook, instead of the Hook Lab
  python night1/pipeline/auto.py script SLUG      is the script ready for the voice? the Hook Lab's line opens it, no three sentences alike in a row
  python night1/pipeline/auto.py voice SLUG AUDIO_ID WORDS_ID [NAME]   downloads the ElevenLabs take and its transcript, and brings a slow take up to pace (NAME: another voice of the film, see roles.py)
  python night1/pipeline/auto.py check SLUG       is everything there to release? the storyboard too (continuity.py). Renders and uploads nothing
  python night1/pipeline/auto.py release SLUG     QA gate -> render -> checks -> thumbnail -> pacing audit -> scheduled upload -> log
  python night1/pipeline/auto.py stop             gives the claim back after a run that could not finish
  python night1/pipeline/auto.py status           what is scheduled and what went wrong

A Short is never uploaded without a title, description, tags, sources, a valid thumbnail, the chosen hook and a clean audit (scripts/hook_lab.py, scripts/pacing_audit.py),
nor with a photo or clip whose licence is not free (scripts/fetch_archival_media.py; the credits go into the description by themselves), nor with another voice that is not a
quote opening the film (roles.py) or whose name and source are not shown.
"""
import json, os, re, shutil, subprocess, sys, time
from datetime import datetime, timedelta
from pathlib import Path
from urllib.parse import urlsplit

sys.path[:0] = [str(Path(__file__).resolve().parents[2] / "scripts"), str(Path(__file__).resolve().parent)]
import batch, continuity, engage, fetch_3d_asset as assets3d, fetch_archival_media as archive, hook_lab, narrators, niches, pacing_audit, post_comments, roles, thumbnail, thumbnail_art, upload_youtube as up
from batch import B, ROOT, die, rows, sh

LOCK, LOG, PAUSE = B / "auto.lock", B / "auto_log.jsonl", B / "PAUSE"
FRAMES = Path(os.environ.get("LOCALAPPDATA", "/tmp")) / "night1-frames"
SECS = (45, 150)  # length of an automatic Short; in the length test niches.LENGTHS
PACE = 185       # script words a minute, about 165 the way YouTube captions count them (the median of the outlier Shorts)
AHEAD = 26        # hours: with this much already scheduled there is nothing to do


def claim():
    """The slug being made, or None. A claim older than 5.5 hours is a dead run."""
    if LOCK.exists() and time.time() - LOCK.stat().st_mtime < 5.5 * 3600:
        return LOCK.read_text(encoding="utf8").strip()


def slug_ok(s):
    if not re.fullmatch(r"[a-z][a-z0-9]{2,19}", s) or s in batch.ORDER or s in ("pipeline", "example"): die(f"{s!r}: use a new short name, a-z and 0-9")
    return ROOT / "night1" / s


def start():
    if PAUSE.exists(): die("paused: out/night1/PAUSE exists; delete it to go on")
    if claim(): die(f"another run is making '{claim()}'")
    slot = up.next_twelve(); hours = (slot - datetime.now().astimezone()).total_seconds() / 3600
    if hours > AHEAD: die(f"nothing to do: the next free slot is {slot:%a %d %b %H:%M}, {hours:.0f} hours away")
    free = shutil.disk_usage(ROOT).free / 1e9
    if free < 15: die(f"only {free:.0f} GB free on the disk")
    yt = up.youtube(ROOT / "secrets/client_secret.json", ROOT / "secrets/token.json", False, "StrataCurious")  # an expired sign-in stops here, before any work
    print(f"GO. Next free slot: {slot:%a %d %b %H:%M} local, {hours:.1f} hours away. {free:.0f} GB free.")
    niches.save_counts(yt)
    if c := niches.coming():
        n, size = c; lo, hi = niches.LENGTHS.get(size, (0, 0))
        print((f"NICHE TEST, video {len(niches.made()) + 1} of {len(niches.ORDER)}" if not size else f"NICHE TEST, LENGTH TEST, video {len(niches.timed()) + 1} of {len(niches.PLAN)}, {size.upper()}: the film must last {lo} to {hi} s (CLAUDE.md section 12)") + f": [NICHE_{n}] {niches.NAMES[n]}. Take the first of these (AUTO.md, step 2):", *(niches.topics(n) or ["none left: write a new one for this niche"]), sep="\n  > ")
    print("Already made (never repeat a subject):")
    pl = yt.channels().list(part="contentDetails", mine=True).execute(num_retries=5)["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    live, page = set(), None
    while True:  # also the films uploaded by hand
        g = yt.playlistItems().list(part="snippet", playlistId=pl, maxResults=50, pageToken=page).execute(num_retries=5)
        live |= {i["snippet"]["title"] for i in g["items"]}; page = g.get("nextPageToken")
        if not page: break
    for t in sorted(live | {r["title"] for r in up.log_rows() + rows(LOG) if r.get("title")}): print("  -", t)
    print("Folders in use:", ", ".join(sorted(p.name for p in (ROOT / "night1").iterdir() if p.is_dir())))


def new(slug, tag=None):
    d = slug_ok(slug); n, (want, size) = niches.number(tag), niches.coming() or (None, None)
    if want and n != want: die(f"niche test: the next video is [NICHE_{want}] {niches.NAMES[want]}: auto.py new {slug} NICHE_{want}")
    if tag and not want: die("both tests are complete, all their videos are made: auto.py new SLUG without a niche")
    if claim(): die(f"another run is making '{claim()}'")
    if d.exists(): die(f"night1/{slug} already exists")
    LOCK.write_text(slug, encoding="utf8")
    for p in ("src", "blender", "public/voiceover", "public/plates"): (d / p).mkdir(parents=True)
    comp = slug.capitalize(); src = ROOT / "night1/example/src"  # the worked example of the camera storyboard
    (d / "src/film.tsx").write_text((src / "film.tsx").read_text(encoding="utf8").replace('"Example"', f'"{comp}"'), encoding="utf8")
    shutil.copy(src / "index.ts", d / "src/index.ts")
    n = f"night1/{slug}"
    (d / "qa.json").write_text(json.dumps({"entry": f"{n}/src/index.ts", "composition": comp, "publicDir": f"{n}/public", "timing": f"{n}/src/timing.json", "storyboard": f"{n}/script_storyboard.md", "every": 3, "checks": []}, indent=2), encoding="utf8")
    (d / "video.json").write_text(json.dumps({"title": "", **({"niche": f"NICHE_{want}"} if want else {}), **({"length": size} if size else {}), "gap": 0.45, "pause": 0.3, "lead": 0, "tail": 14, "loop": 14, "narrator": narrators.AUTOMATIC}), encoding="utf8")
    print(f"claimed. Made {n} (composition {comp})." + (f" Length test, {size}: {niches.LENGTHS[size][0]} to {niches.LENGTHS[size][1]} s." if size else "") + " Next: script.txt, hook, beats.txt, voice.")


def cast(slug):
    """(the other voices of video.json, {speaker: their paragraphs in script order}). Without a voice_role tag the narrator says it all."""
    others, parts = roles.load(slug_ok(slug))
    return others, {n: [p for by, p in parts if by == n] for n in dict.fromkeys(by for by, _ in parts)}


def niche_of(slug):
    """4 for a video of the niche test with [NICHE_4] in video.json and on the first line of script.txt; None for any other Short"""
    d = slug_ok(slug); n = niches.number(json.loads((d / "video.json").read_text(encoding="utf8")).get("niche")); m = niches.TAG.match((d / "script.txt").read_text(encoding="utf8")) if (d / "script.txt").exists() else None
    if (int(m[1]) if m else None) != n: die(f"the first line of script.txt must be [NICHE_{n}]" if n else "script.txt has a niche tag, but this video was not claimed for the niche test")
    return n


def seconds(slug):
    """(shortest, longest) this Short may be: its half of the length test, otherwise SECS"""
    size = json.loads((slug_ok(slug) / "video.json").read_text(encoding="utf8")).get("length")
    if size and size not in niches.LENGTHS: die(f'"length" in video.json must be one of {", ".join(niches.LENGTHS)}')
    return niches.LENGTHS[size] if size else SECS


def hook(slug, line, text, picture):
    """The cold-browse hook of a test video (CLAUDE.md section 10). The Hook Lab knows landscapes and disasters, not vaults, trials or mind tricks, so here the line is written by hand and only its form is checked."""
    n = niche_of(slug) or die("only for the niche test; other Shorts use scripts/hook_lab.py"); line, text, picture = line.strip(), text.strip(), picture.strip(); first = re.split(r"(?<=[.?!])\s", line)[0].split()
    if m := re.search(hook_lab.BANNED + r"|\b(is defined as|refers to|is a (type|kind|form) of|is the (study|science) of)\b", line, re.I): die(f"{m[0]!r} is a lecture opener: open on the contradiction, the scale, the danger or the prompt itself")
    if re.match(r"(in|on|by|back in|during|it was|there (was|were|is|are))\b", line, re.I): die("do not open on a date, a place or 'there was': open on what happens")
    if len(first) > 9 or len(line.split()) > 16: die(f"too long: {len(first)} words in the first sentence (9 at most), {len(line.split())} in all (16 at most). About 5 words are heard in the first 1.5 s")
    if not 1 <= len(text.split()) <= 5: die("the text on the first picture is 1 to 5 words")
    if len(picture.split()) < 5: die("say what the first picture shows")
    hook_lab.STAGING.mkdir(parents=True, exist_ok=True); f = hook_lab.STAGING / f"selected_hook_{slug}.json"
    f.write_text(json.dumps({"source": f"night1/{slug}/script.txt", "niche": f"NICHE_{n}", "spoken_line": line, "on_screen_text": text, "frame1_visual": picture, "score": None}, indent=2, ensure_ascii=False), encoding="utf8")
    opening(slug); print(f'hook set for [NICHE_{n}]: "{line}" [{text}]. Read only its first five words and look at the picture: is the stake already there?')


def opening(slug):
    """The Hook Lab's choice for this Short (niche test: the hand-written hook). Stops unless script.txt opens with it, word for word."""
    f = hook_lab.STAGING / f"selected_hook_{slug}.json"; text = slug_ok(slug) / "script.txt"
    if not text.exists(): die(f"night1/{slug}/script.txt is missing")
    if not f.exists(): die(f"no hook chosen yet: " + (f"auto.py hook {slug} ..." if niche_of(slug) else f"python scripts/hook_lab.py {slug}"))
    niche_of(slug); hook = json.loads(f.read_text(encoding="utf8")); parts = roles.parse(text.read_text(encoding="utf8"))
    if hook["source"] != f"night1/{slug}/script.txt": die(f"that hook was not made from this draft: python scripts/hook_lab.py {slug}")
    plain = lambda s: [w for w in map(pacing_audit.bare, s.split()) if w]
    line = plain(hook["spoken_line"])
    if plain(" ".join(p for _, _, p in parts))[:len(line)] != line: die(f'script.txt must open with the chosen hook, word for word: "{hook["spoken_line"]}"')
    if parts[0][0] != hook.get("voice_role", "narrator"): die(f"the hook is the {hook.get('voice_role', 'narrator')}'s, but script.txt gives its first paragraph to the {parts[0][0]}")
    return hook


def flow(words, lines):
    """Only for information: how the sentences hang together, next to the best Short so far"""
    bare = [pacing_audit.bare(w) for w, *_ in words]; count = lambda *k: sum(w in k for w in bare)
    return (f"  flow:          {len(words) / max(len(lines), 1):.1f} words a sentence (Blast 7.5), {count('but', 'so', 'because')} but/so/because to {count('and', 'then')} and/then (Blast 5 to 6)\n"
            f"  last line:     {' '.join(w for w, *_ in words[lines[-1][0]:lines[-1][1] + 1])}")


def script(slug):
    """Before the voice is paid for. Also tells the QA gate which text has to stand on the first picture."""
    hook = opening(slug); d = slug_ok(slug); others, said = cast(slug); words = [(w, 0, 0) for _, p in roles.load(d)[1] for w in p.split()]
    lines = pacing_audit.sentences(words); alike = pacing_audit.flat([b - a + 1 for a, b in lines])
    if alike: die("change the rhythm, these sentences are about the same length:\n" + "\n".join("  - " + " / ".join(" ".join(w for w, *_ in words[a:b + 1]) for a, b in lines[i:j + 1]) for i, j in alike))
    qa = json.loads((d / "qa.json").read_text(encoding="utf8")); qa["hook"] = hook["on_screen_text"]
    (d / "qa.json").write_text(json.dumps(qa, indent=2, ensure_ascii=False), encoding="utf8")
    lo, hi = seconds(slug); guess = len(words) / PACE * 60
    if (lo, hi) != SECS and not lo <= guess <= hi: die(f"length test: {len(words)} words make about {guess:.0f} s, this film must last {lo} to {hi} s: write {lo * PACE // 60 + 1:.0f} to {hi * PACE // 60:.0f} words")
    print(f'ready for the voice: {len(words)} words, about {len(words) / PACE * 60:.0f} s\n  hook:          "{hook["spoken_line"]}" ({"written by hand" if hook["score"] is None else str(hook["score"]) + "/100"}{", WEAK" if hook.get("weak") else ""})\n  first picture: {hook["frame1_visual"]}\n  text on it:    {hook["on_screen_text"]}\n{flow(words, lines)}')
    for m in engage.lines_that_lose([(a / PACE * 60, " ".join(w for w, *_ in words[a:b + 1])) for a, b in lines]): print("  CHANGE THIS:", m)
    print("  narrator:      " + narrators.how(narrators.of(json.loads((d / "video.json").read_text(encoding="utf8")))))
    print(f"  ways to show each sentence: python night1/pipeline/methods.py {slug}")
    for n, paras in said.items() if others else (): print(f"\n  one take for {n}" + (f" (voice_id {others[n]['voice']})" if n in others else " (the narrator above)") + ", exactly this text:\n" + "\n\n".join(re.sub(r'["“”]', "", p) for p in paras))


def changed(slug):
    """When the pictures or sounds of a Short last changed."""
    return max(f.stat().st_mtime for p in ("src", "public") for f in (slug_ok(slug) / p).rglob("*") if f.is_file())


def voice(slug, audio, words, who="narrator"):
    """The links are only in this session's own record, so they are read from there and never typed out."""
    opening(slug); v = slug_ok(slug) / "public/voiceover"; others, said = cast(slug)
    if who not in said: die(f"nobody called {who!r} speaks in this film, only {', '.join(said)}")
    if others: v = v / "cast"; v.mkdir(exist_ok=True)
    mp3, heard, first = (f"{who}.mp3", f"{who}.json", f"{who}.original.mp3") if others else ("take1.mp3", "words1.json", "original1.mp3")
    if not all(re.fullmatch(r"[A-Za-z0-9]{12,40}", k) for k in (audio, words)): die("those are not generation ids")
    files = sorted([f for g in ("*.jsonl", "*/tool-results/*.txt") for f in (Path.home() / ".claude/projects").rglob(g)], key=lambda f: -f.stat().st_mtime)[:25]
    for key, end, dst in ((audio, "content.mp3", mp3), (words, "words.json", heard)):
        pat = re.compile(r'https://[^"\\\s]*' + key + "/" + re.escape(end) + r'\?[^"\\\s]*(?:\\+u0026[^"\\\s]*)*'); links = []
        for f in files:
            links += [re.sub(r"\\+u0026", "&", x) for x in reversed(pat.findall(f.read_text(encoding="utf8", errors="ignore")))]
        links = [x for x in dict.fromkeys(links) if (urlsplit(x).hostname or "").endswith((".elevenlabsusercontent.com", ".elevenlabs.io")) or urlsplit(x).hostname == "elevenlabsusercontent.com"]
        if not links: die(f"no link for {key}/{end} yet: call creative_get_generations (audio) or creative_get_flow_run_status (words) first")
        # a link may be cut short where it was quoted, or expired: take the first that works
        if not any(subprocess.run(["curl", "-sfL", "--max-time", "60", "-o", str(v / dst), x]).returncode == 0 for x in links[:8]): die(f"{dst}: none of {min(8, len(links))} links worked (expired? ask for them again)")
    d = json.loads((v / heard).read_text(encoding="utf8")); d = d["words"] if isinstance(d, dict) else d
    n = len(" ".join(said[who]).split()); spoken = [w for w in d if w.get("type", "word") == "word"]
    wpm = n / (spoken[-1]["end"] - spoken[0]["start"]) * 60; k = round(min(max(PACE / wpm, 1), 1.12), 3) if who == "narrator" else 1  # at most 12% faster, same pitch; other people keep their own pace
    if k > 1.01:
        (v / mp3).replace(v / first)
        if subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", v / first, "-af", f"atempo={k}", "-b:a", "192k", v / mp3]).returncode: die("could not change the pace")
        d = [{**w, "start": w["start"] / k, "end": w["end"] / k} for w in d]
    print(f"pace: {wpm:.0f} words a minute" + (f", now {wpm * k:.0f} ({k}x)" if k > 1.01 else ""))
    (v / heard).write_text(json.dumps({"words": d}), encoding="utf8")
    print(f"{mp3} {(v / mp3).stat().st_size:,} bytes, {len(d)} words")
    if others and (rest := [x for x in said if not (v / f"{x}.json").exists()]): print("still to make: a take for", ", ".join(rest))


def storyboard(slug, hook):
    """One camera per act, anchors that hand over, one text layer per beat. What breaks the rules stops the film; the rest is only shown, and the audit asks about it again."""
    d = slug_ok(slug); b = continuity.load(d); made = d / "src/storyboard.json"; found = continuity.problems(b, hook)
    if b["declared"] and (not made.exists() or json.loads(made.read_text(encoding="utf8")) != json.loads(json.dumps(b))): die("beats.txt or the voice changed after the storyboard was made: run night1/pipeline/voice.py again")
    if bad := [m for s, m in found if s == "FAIL"]: die("storyboard:\n" + "\n".join(f"  - {m}" for m in bad))
    for _, m in found: print("storyboard, look at:", m)


def check(slug):
    d = slug_ok(slug); mf = B / f"{slug}.json"
    if not mf.exists(): die(f"no manifest {mf.relative_to(ROOT).as_posix()}")
    m = json.loads(mf.read_text(encoding="utf8")); cfg = json.loads((d / "qa.json").read_text(encoding="utf8"))
    title, text = m.get("title", "").strip(), m.get("description", "").strip()
    if not 15 <= len(title) <= 100: die("the title must be 15 to 100 characters")
    if len(text) < 150: die("the description is under 150 characters")
    if len(re.findall(r"https://\S+", text)) < 2: die("the description needs at least two source links")
    if not isinstance(m.get("tags"), list) or not 5 <= len(m["tags"]) <= 25: die("5 to 25 tags are needed")
    if not re.fullmatch(r"[a-z0-9_]+\.mp4", m.get("file", "")): die("file must look like name_short.mp4")
    if (n := niche_of(slug)) and m["file"] != f"{slug}_niche{n}_short.mp4": die(f"test videos carry their niche in the file name: {slug}_niche{n}_short.mp4")
    if p := post_comments.problem(m.get("comment")): die(f'the "comment" (AUTO.md, step 11): {p}')
    if title.lower() in {r["title"].lower() for r in up.log_rows() if r.get("title")}: die("that title has been used")
    if cfg.get("thumb") != f"night1/{slug}/thumb.json": die(f'the thumbnail needs a design (scripts/thumbnail_art.py --help): "thumb": "night1/{slug}/thumb.json" in qa.json')
    try: _, preview, bad = thumbnail_art.build(d / "thumb.json", d / "qa.json", title=title)
    except (RuntimeError, OSError, subprocess.TimeoutExpired) as e: die(f"thumbnail design: {e}")
    if bad: die("thumbnail design:\n" + "\n".join(f"  - {x}" for x in bad))
    print("thumbnail, look at it: " + preview.relative_to(ROOT).as_posix())
    storyboard(slug, cfg.get("hook"))
    if len(cfg.get("checks", [])) < 4: die("qa.json needs at least 4 checks of numbers or names against the voice")
    if cfg.get("hook") != opening(slug)["on_screen_text"]: die(f"qa.json does not know the chosen hook: python night1/pipeline/auto.py script {slug}")
    t = json.loads((ROOT / cfg["timing"]).read_text(encoding="utf8"))["total"] / 30
    lo, hi = seconds(slug)
    if not lo <= t <= hi: die(f"{t:.1f} s is outside {lo}-{hi} s")
    if not (d / "public/mix.wav").exists(): die("no sound mix: node night1/pipeline/sound.mjs " + slug)
    others, _ = cast(slug); letters = lambda s: re.sub(r"\W", "", s.lower())
    for c in others.values():
        if c["source"] not in text: die(f"the description must link the page that quotes {c['who']}: {c['source']}")
        if not any(letters(c["who"]) in letters(str(q.get("show", ""))) for q in cfg["checks"]): die(f'qa.json needs a check that "{c["who"]}" is on screen when their words end')
    if others and "synthetic voices" not in text.lower(): die('with quotes the description says: "Animated reconstruction with synthetic voices. The quotes are real words from the sources."')
    if wrong := archive.problems(slug): die("real photos and clips: " + "; ".join(wrong))
    if wrong := assets3d.problems(slug): die("3D models: " + "; ".join(wrong))
    m["description"] = assets3d.with_credits(slug, archive.with_credits(slug, text))  # the credit of every real picture (real.json) and 3D model (assets_3d.json)
    if len(m["description"].encode()) > 4900: die("the description is over 4,900 bytes with the credits of the real pictures: shorten the text")
    ok = d / "sheets_ok.txt"
    if not ok.exists() or ok.stat().st_mtime < changed(slug): die("the contact sheets have not been looked at since the last change")
    print(f"ready: {title!r}, {t:.0f} s, public at {up.next_twelve():%a %d %b %H:%M} local")
    return m, cfg


def audit(slug, out, log):
    """The finished film against the pacing, silence and loudness limits. A FAIL always stops it. A WARN stops it until audit_ok.txt, newer than the last change, names the warning and says why the film is right."""
    report = pacing_audit.AUDITS / f"audit_{out.stem}.json"; report.unlink(missing_ok=True); c = sh([sys.executable, "scripts/pacing_audit.py", out], log)
    if not report.exists(): die(f"the pacing audit did not run (exit {c}), see {log}")
    r = json.loads(report.read_text(encoding="utf8")); ok = slug_ok(slug) / "audit_ok.txt"
    noted = ok.read_text(encoding="utf8").lower() if ok.exists() and ok.stat().st_mtime >= changed(slug) else ""
    todo = [x for x in r["checks"] if x["status"] == "FAIL" or (x["status"] == "WARN" and x["check"].lower() not in noted)]
    if todo:
        die("audit: " + "; ".join(f"{x['check']} {x['status']}, {x['measured']} (limit {x['limit']})" for x in todo) + f". Not uploaded. Read out/audits/audit_{out.stem}.md, fix it and release again"
            + ("" if any(x["status"] == "FAIL" for x in todo) else f'; if the film is right as it is, say why in night1/{slug}/audit_ok.txt, one line per warning, starting with its name ("{todo[0]["check"]}: ...")'))
    return r


def release(slug):
    m, cfg = check(slug); log = B / f"{slug}.log"; log.unlink(missing_ok=True); out = ROOT / "out" / m["file"]; qa = f"night1/{slug}/qa.json"
    if any(r["slug"] == slug and r.get("video_id") for r in rows(LOG)): die(f"{slug} is already uploaded")
    LOCK.write_text(slug, encoding="utf8"); LOG.parent.mkdir(parents=True, exist_ok=True)
    row = {"slug": slug, "title": m["title"], "comment": m["comment"], "file": f"out/{m['file']}"}
    try:
        row = batch.make(slug, m, cfg, seconds(slug), log) | {"comment": m["comment"]}
        i = up.probe(out)
        if (i["w"], i["h"]) != (1080, 1920): die(f"{i['w']}x{i['h']} is not a 1080x1920 Short")
        path, problem, text = thumbnail.check(out)
        if problem: die(f"no usable thumbnail ({problem}); not uploaded")
        if thumbnail.blank_opening(out): die(f"blank opening: {thumbnail.blank_opening(out)}")
        row["narrator"] = narrators.of(json.loads((slug_ok(slug) / "video.json").read_text(encoding="utf8")))["key"]
        hook = opening(slug); row |= ({"niche": f"NICHE_{n}"} if (n := niche_of(slug)) else {}) | ({"length": size} if (size := json.loads((slug_ok(slug) / "video.json").read_text(encoding="utf8")).get("length")) else {}) | {"hook": hook["spoken_line"], "hook_score": hook["score"], "audit": audit(slug, out, log)["status"]}
        base = [sys.executable, "scripts/upload_youtube.py", "--file", out]
        send = base + ["--qa", qa, "--title", m["title"], "--description", m["description"], "--tags", ",".join(m["tags"]), "--noon-midnight"]
        if sh(send + ["--dry-run"], log): die(f"the upload checks refused it, see {log}")
        n = len(up.log_rows()); c = sh(send, log); r = up.log_rows()
        if len(r) != n + 1 or r[-1]["file"] != row["file"]: die(f"upload failed (exit {c}), see {log}")
        if r[-1].get("thumbnail") != "set":
            time.sleep(60); sh(base + ["--set-thumbnail"], log); r = up.log_rows()  # the video is up: one more try for its picture
        row |= {k: r[-1][k] for k in ("video_id", "url", "privacy", "publish_at", "thumbnail", "thumbnail_warning") if k in r[-1]}
        for p in (FRAMES / slug,):  # plate and film frames, only of this Short
            if p.parent == FRAMES and p.is_dir(): shutil.rmtree(p, ignore_errors=True)
    except SystemExit as e:
        row["error"] = str(e); raise
    finally:
        with open(LOG, "a", encoding="utf8") as f: f.write(json.dumps(row, ensure_ascii=False) + "\n")
        LOCK.unlink(missing_ok=True)
    print(json.dumps(row, indent=1, ensure_ascii=False))
    if row.get("thumbnail") != "set": print(f"WARNING: {row['url']} is scheduled WITHOUT its thumbnail; run: python scripts/upload_youtube.py --set-thumbnail --file out/{m['file']}")


def status():
    now = datetime.now().astimezone()
    for r in up.log_rows():
        if r.get("publish_at"):
            t = up.parse_time(r["publish_at"]).astimezone(); print(f"{t:%a %d %b %H:%M}  {'scheduled' if t > now else 'due/public'}  thumbnail {r.get('thumbnail', '-')}  {r['url']}  {r['title']}")
    for r in rows(LOG):
        if r.get("error"): print("FAILED", r["slug"], r["error"][:200])
    print("being made:", claim() or "nothing", "| next free slot:", f"{up.next_twelve():%a %d %b %H:%M}", "| PAUSED" if PAUSE.exists() else "")
    if c := niches.coming(): print((f"length test: {len(niches.timed())} of {len(niches.PLAN)} made, next {c[1]}," if c[1] else f"niche test: {len(niches.made())} of {len(niches.ORDER)} made, next") + f" [NICHE_{c[0]}] {niches.NAMES[c[0]]}")


if __name__ == "__main__":
    a = sys.argv[1:]; B.mkdir(parents=True, exist_ok=True)
    f = {"start": (start, 0), "new": (new, 1, 2), "hook": (hook, 4), "script": (script, 1), "voice": (voice, 3, 4), "check": (check, 1), "release": (release, 1), "stop": (lambda: LOCK.unlink(missing_ok=True), 0), "status": (status, 0)}.get(a[0] if a else "")
    if not f or len(a) - 1 not in f[1:]: sys.exit(__doc__)
    f[0](*a[1:])
