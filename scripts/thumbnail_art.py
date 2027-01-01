"""Design a thumbnail people want to click: one clear idea, a big subject, at most five bold words that add to the title. Draws and checks it.

  python scripts/thumbnail_art.py night1/SLUG/thumb.json [--qa night1/SLUG/qa.json] [--film out/film.mp4] [--title "The film's title"]

Writes thumb.png beside the spec and out/staging/thumb_NAME.jpg: the design large and at phone size. LOOK AT IT. Exit code 1 = it breaks a rule.
Put "thumb": "night1/SLUG/thumb.json" into qa.json; scripts/thumbnail.py then draws the film's thumbnail from it after every render.
All places are fractions of the frame (0..1), measured from the top left. Worked example: night1/trieste/thumb.json

  idea      one sentence: what the picture promises, and which question it leaves open. It must be true and the film must answer it
  title     the film's title (not needed when out/night1/SLUG.json has it): the words on the picture may not repeat it
  text      1 to 5 words, "|" starts a new line
  mark      the part of the text in the accent colour (one word, a number or "?")
  text_box  [left, top, right, bottom]: the text is made as large as this allows
  subject   [left, top, right, bottom] of the ONE thing to look at; the text may not cover it
  pictures  one, or two side by side with an accent line between them (above each other in a Short). Each: "image": "path" or "at": seconds of the film,
            "focus": [x, y] the point of the picture that lands in the middle of its part, "zoom": 1 or more, "pop": true for stronger light and colour (never on real photos)
  split     where the line between two pictures stands (0.5)
  shade     [left, top, right, bottom]: darkens this area softly under the text
  arrow     {"from": [x, y], "to": [x, y]} points at a small subject; only when it is needed
  accent    "#FFC21A"

Needs Edge or Chrome. Never contacts YouTube."""
import argparse
import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import thumbnail as T

ROOT = T.ROOT
STAGING = ROOT / "out" / "staging"
SMALL = set("a an and are as at be by for from has have in into is it its of on or shorts that the their this to was were what when where who why with".split())
CAP = 0.716  # height of a capital in Arial Black, as a share of the font size
CORNERS = {"long": [(0.86, 0.87, 1, 1, "YouTube's running time")], "short": [(0, 0.86, 1, 1, "YouTube's own text"), (0.86, 0.5, 1, 1, "YouTube's buttons")]}


class Bad(RuntimeError):
    pass


def words(s):
    return re.findall(r"[a-z0-9]+", s.lower().replace("'", "").replace("’", ""))


def overlap(a, b):
    return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))


def title_of(spec_file, spec):
    m = ROOT / "out" / "night1" / f"{spec_file.parent.name}.json"
    return spec.get("title") or (json.loads(m.read_text(encoding="utf8")).get("title") if m.exists() else None)


def rules(s, title, kind):
    """What is wrong with the plan itself, before anything is drawn."""
    bad, text = [], s.get("text", "").replace("|", " ")
    if len(s.get("idea", "").split()) < 6: bad.append('"idea": say in one sentence what the picture promises and which question it leaves open')
    if not 1 <= len(text.split()) <= 5: bad.append(f'"text" has {len(text.split())} words, 1 to 5 are allowed')
    if not title: bad.append('the title is not known: add "title"')
    else:
        same = [w for w in dict.fromkeys(words(text)) if w not in SMALL and w in words(title)]
        if same: bad.append(f'the text repeats the title ({", ".join(same)}): say something the title does not')
    if s.get("mark") and s["mark"] not in s.get("text", ""): bad.append('"mark" is not part of "text"')
    for k in ("text_box", "subject"):
        b = s.get(k)
        if not (isinstance(b, list) and len(b) == 4 and 0 <= b[0] < b[2] <= 1 and 0 <= b[1] < b[3] <= 1): bad.append(f'"{k}" must be [left, top, right, bottom] between 0 and 1')
    if not bad and max(s["subject"][2] - s["subject"][0], s["subject"][3] - s["subject"][1]) < 0.18: bad.append("the subject is too small to see on a phone: at least 18% of the width or height")
    p = s.get("pictures", [])
    if not 1 <= len(p) <= 2: bad.append("one picture, or two side by side: more is clutter")
    for x in p:
        if ("image" in x) == ("at" in x): bad.append('each picture needs either "image" or "at"')
        if "image" in x and not (ROOT / x["image"]).is_file(): bad.append(f'{x["image"]} does not exist')
        if x.get("pop") and "real" in Path(x.get("image", "")).parts: bad.append("a real photo stays as it is: only focus and zoom")
        if x.get("zoom", 1) < 1: bad.append('"zoom" is 1 or more')
    return bad


def browser():
    """Edge or Chrome. Not Remotion's headless shell: --screenshot never comes back with it on Windows."""
    for f in ("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"):
        if Path(f).is_file(): return f
    raise Bad("no browser to draw with: install Chrome or Edge")


def page(s, files, w, h):
    px = lambda b: (b[0] * w, b[1] * h, (b[2] - b[0]) * w, (b[3] - b[1]) * h)
    accent, split, parts = s.get("accent", "#FFC21A"), s.get("split", 0.5), []
    boxes = [(0, 0, 1, 1)] if len(files) == 1 else [(0, 0, split, 1), (split, 0, 1, 1)] if w > h else [(0, 0, 1, split), (0, split, 1, 1)]
    for x, f, b in zip(s["pictures"], files, boxes):
        l, t, bw, bh = px(b); _, iw, ih, _ = T.probe(f); k = max(bw / iw, bh / ih) * x.get("zoom", 1); fx, fy = x.get("focus", [0.5, 0.5])
        ox, oy = min(0, max(bw - iw * k, bw / 2 - fx * iw * k)), min(0, max(bh - ih * k, bh / 2 - fy * ih * k))
        parts.append(f'<div class=p style="left:{l}px;top:{t}px;width:{bw}px;height:{bh}px"><img src="{Path(f).resolve().as_uri()}" style="left:{ox}px;top:{oy}px;width:{iw * k}px;height:{ih * k}px;{"filter:brightness(1.4) contrast(1.08) saturate(1.25)" if x.get("pop") else ""}"></div>')
    if len(files) == 2: parts.append(f'<div class=p style="background:{accent};' + (f"left:{split * w - 7}px;top:0;width:14px;height:{h}px" if w > h else f"left:0;top:{split * h - 7}px;width:{w}px;height:14px") + '"></div>')
    if s.get("shade"):
        l, t, bw, bh = px(s["shade"]); parts.append(f'<div class=p style="left:{l}px;top:{t}px;width:{bw}px;height:{bh}px;background:linear-gradient(#02060a00,#02060ae8 35%)"></div>')
    if s.get("arrow"):
        (x0, y0), (x1, y1) = [(p[0] * w, p[1] * h) for p in (s["arrow"]["from"], s["arrow"]["to"])]; d = max(1, ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5); ux, uy = (x1 - x0) / d, (y1 - y0) / d
        cx, cy = (x0 + x1) / 2 + uy * d * 0.2, (y0 + y1) / 2 - ux * d * 0.2; tx, ty = x1 - cx, y1 - cy; n = (tx * tx + ty * ty) ** 0.5; tx, ty = tx / n, ty / n; a = 105
        head = f"M{x1 - (tx * .8 - ty * .6) * a} {y1 - (ty * .8 + tx * .6) * a}L{x1} {y1}L{x1 - (tx * .8 + ty * .6) * a} {y1 - (ty * .8 - tx * .6) * a}"; line = f'<path d="M{x0} {y0}Q{cx} {cy} {x1} {y1}"/><path d="{head}"/>'
        parts.append(f'<svg width={w} height={h} fill=none stroke-linecap=round stroke-linejoin=round><g stroke="#05080c" stroke-width=50>{line}</g><g stroke="{accent}" stroke-width=26>{line}</g></svg>')
    text, mark = html.escape(s["text"]), html.escape(s.get("mark", "")); text = text.replace(mark, f'<span style="color:{accent}">{mark}</span>', 1) if mark else text
    l, t, bw, bh = px(s["text_box"])
    return f"""<!doctype html><meta charset=utf8><style>*{{margin:0}}body{{width:{w}px;height:{h}px;overflow:hidden;position:relative;background:#05080c}}.p{{position:absolute;overflow:hidden}}.p img{{position:absolute}}svg{{position:absolute;left:0;top:0}}
#t{{position:absolute;left:{l}px;top:{t}px;white-space:nowrap;line-height:.92;letter-spacing:-.03em;color:#fff;font:900 100px/.92 'Arial Black',Arial,sans-serif;-webkit-text-stroke:.11em #05080c;paint-order:stroke fill;filter:drop-shadow(0 10px 18px #000)}}</style><body>{"".join(parts)}<div id=t>{text.replace("|", "<br>")}</div>
<pre id=m style="display:none"></pre><script>const t=document.getElementById('t'),r=t.getBoundingClientRect(),k=Math.min({bw}/r.width,{bh}/r.height);t.style.fontSize=100*k+'px';t.style.top={t}+({bh}-r.height*k)/2+'px';const q=t.getBoundingClientRect();document.getElementById('m').textContent='SIZE '+[100*k,q.left,q.top,q.right,q.bottom].map(v=>v.toFixed(1)).join(' ')+' END'</script>"""


def build(spec_file, qa=None, film=None, title=None):
    """Draw the design. Returns (thumb.png, preview, problems)."""
    spec_file = Path(spec_file).resolve()
    if T.off_limits(spec_file): raise Bad(f"{spec_file} belongs to a test channel, not StrataCurious")
    try: s = json.loads(spec_file.read_text(encoding="utf8"))
    except (OSError, json.JSONDecodeError) as e: raise Bad(f"{spec_file.name}: {e}")
    qa = Path(qa) if qa else spec_file.with_name("qa.json"); name = spec_file.parent.name; short = s.get("short")
    if film and Path(film).is_file(): _, fw, fh, _ = T.probe(film); short = fh > fw
    elif short is None:
        b = spec_file.with_name("src") / "storyboard.json"; size = json.loads(b.read_text(encoding="utf8")).get("size", [1080, 1920]) if b.exists() else [1080, 1920]; short = size[1] > size[0]
    kind = "short" if short else "long"; w, h = T.SIZES[kind][0]; bad = rules(s, title or title_of(spec_file, s), kind)
    if bad: return None, None, bad
    out = spec_file.with_name("thumb.png"); STAGING.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        tmp, files = Path(tmp), []
        for i, x in enumerate(s["pictures"]):
            f = ROOT / x["image"] if "image" in x else tmp / f"frame{i}.png"
            if "at" in x and not T.clean_frame(qa, x["at"], f):
                if not film: raise Bad(f"second {x['at']} could not be drawn from {qa}")
                T.ffmpeg("-y", "-ss", x["at"], "-i", film, "-frames:v", 1, f)
            files.append(f)
        web = tmp / "t.html"; web.write_text(page(s, files, w, h), encoding="utf8")
        go = [browser(), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1", f"--user-data-dir={tmp / 'b'}", f"--window-size={w},{h}"]
        shot = tmp / "t.png"; subprocess.run([*go, f"--screenshot={shot}", web.as_uri()], capture_output=True, timeout=30)
        dom = subprocess.run([*go, "--dump-dom", web.as_uri()], capture_output=True, text=True, encoding="utf8", errors="ignore", timeout=30).stdout
        m = re.search(r"SIZE ([\d. -]+) END", dom)
        if not m or not shot.is_file() or T.probe(shot)[1:3] != (w, h): raise Bad("the browser drew nothing")
        out.write_bytes(shot.read_bytes())
    size, *r = map(float, m[1].split()); box = [r[0] / w, r[1] / h, r[2] / w, r[3] / h]
    least = 0.09 if kind == "long" else 0.045
    if size * CAP / h < least: bad.append(f"the letters are {size * CAP / h:.1%} of the height, at least {least:.1%} is needed on a phone: fewer words or a larger text_box")
    if overlap(box, s["subject"]) > 0.02 * (s["subject"][2] - s["subject"][0]) * (s["subject"][3] - s["subject"][1]): bad.append("the text covers the subject")
    bad += [f"the text lies under {what}" for *c, what in CORNERS[kind] if overlap(box, c) > 0]
    raw = T.ffmpeg("-i", out, "-frames:v", 1, "-vf", "scale=96:54:flags=area" if kind == "long" else "scale=54:96:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"); mean, std, *_ = T.stats(raw, *((96, 54) if kind == "long" else (54, 96)))
    if std < 38: bad.append(f"the picture is flat (contrast {std:.0f}, at least 38): light the subject, darken what is behind it")
    if mean < 22: bad.append(f"the picture is too dark (brightness {mean:.0f}, at least 22)")
    preview = STAGING / f"thumb_{name}.jpg"; tiny = 168 if kind == "long" else 94
    T.ffmpeg("-y", "-i", out, "-filter_complex", f"[0]split[a][b];[a]scale=-2:720[l];[b]scale={tiny}:-2:flags=area,pad={tiny + 40}:720:20:20:0x0F0F0F[s];[l][s]hstack", "-frames:v", 1, "-q:v", 3, preview)
    return out, preview, bad


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("spec", type=Path); p.add_argument("--qa", type=Path); p.add_argument("--film", type=Path); p.add_argument("--title"); a = p.parse_args()
    try: out, preview, bad = build(a.spec, a.qa, a.film, a.title)
    except (RuntimeError, OSError, subprocess.TimeoutExpired) as e: sys.exit(f"thumbnail design: {e}")
    if preview: print(f"look at it: {preview.relative_to(ROOT).as_posix()}")
    if bad: sys.exit("thumbnail design:\n" + "\n".join(f"  - {x}" for x in bad))
    print(f"thumbnail design: fine, {out.name}")


if __name__ == "__main__":
    main()
