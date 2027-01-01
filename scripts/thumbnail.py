"""Make and check a film's custom YouTube thumbnail. Needs only Python and ffmpeg; never contacts YouTube.

  python scripts/thumbnail.py out/film.mp4 [--qa film/qa.json] [--at 12.5 | --image art.png]
  python scripts/thumbnail.py out/film.mp4 --check      look at the existing one, change nothing

Writes out/film.thumb.jpg beside the video (finished films share out/, so each needs its own name; a film called final.mp4 in a folder of its own
gets thumb.jpg). Size: 1080x1920 for Shorts, 1920x1080 for long films. JPEG quality starts at 90 and steps down until it is under 2,000,000 bytes.
Picture: --image, else --at, else "thumb" in qa.json (a design "film/thumb.json", an image path, or seconds), else the strongest frame of the film.
Every new film gets a design (scripts/thumbnail_art.py, rules in CLAUDE.md section 9): a bare frame of the film is only the fallback.
With --qa the chosen frame is rendered again by Remotion without the captions; if that fails, the frame is taken from the video as it is.
For Shorts it also warns if the first 0.15 s is black or blank. Exit code 1 = no usable thumbnail."""
import argparse
import json
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_BYTES = 2_000_000  # the file must be smaller than this
SIZES = {"short": [(1080, 1920)], "long": [(1920, 1080), (1280, 720)]}  # the first one is what gets made


def off_limits(path):
    """AfterHoursLore test videos are never handled by the StrataCurious pipeline."""
    return any(p.lower().startswith("test_channel_") or "afterhourslore" in p.lower() for p in Path(path).resolve().parts)


def thumb_path(film):
    film = Path(film)
    return film.with_name("thumb.jpg" if film.stem == "final" else f"{film.stem}.thumb.jpg")


def ffmpeg(*args):
    r = subprocess.run(["ffmpeg", "-v", "error", *map(str, args)], capture_output=True)
    if r.returncode:
        raise RuntimeError(r.stderr.decode(errors="ignore").strip()[-300:] or "ffmpeg failed")
    return r.stdout


def probe(file):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height:format=duration", "-of", "json", str(file)], capture_output=True, text=True)
    s = json.loads(r.stdout or "{}").get("streams")
    if r.returncode or not s:
        raise RuntimeError(f"{Path(file).name} is not a readable picture or video")
    return s[0]["codec_name"], s[0]["width"], s[0]["height"], float(json.loads(r.stdout).get("format", {}).get("duration", 0))


def check(film):
    """(path, problem or None, description) for the film's thumbnail."""
    path = thumb_path(film)
    if not path.is_file():
        return path, "missing", None
    size = path.stat().st_size
    try:
        codec, w, h, _ = probe(path)
        _, fw, fh, _ = probe(film)
    except RuntimeError as e:
        return path, str(e), None
    kind = "short" if fh > fw else "long"
    text = f"{w}x{h} {codec}, {size:,} bytes"
    if codec != "mjpeg":
        return path, f"not a JPEG ({codec})", text
    if (w, h) not in SIZES[kind]:
        return path, f"{w}x{h} is the wrong size for a {fw}x{fh} film", text
    if not 0 < size < MAX_BYTES:
        return path, f"{size:,} bytes is not under {MAX_BYTES:,}", text
    return path, None, text


def stats(raw, w, h):
    """Contrast, colour and detail of a small rgb24 picture."""
    px = [raw[i:i + 3] for i in range(0, w * h * 3, 3)]
    y = [(p[0] * 54 + p[1] * 183 + p[2] * 19) / 256 for p in px]
    mean = sum(y) / len(y)
    std = (sum((v - mean) ** 2 for v in y) / len(y)) ** 0.5
    colour = sum(max(p) - min(p) for p in px) / len(px)
    detail = sum(abs(y[i] - y[i + 1]) for i in range(len(y) - 1) if (i + 1) % w) / len(y)
    return mean, std, colour, detail, max(y) - min(y)


def strongest(film, secs, short):
    """Second of the frame with the most contrast, colour and detail; very dark or washed-out frames lose."""
    w, h = (54, 96) if short else (96, 54)
    n = 30
    times = [secs * (i + 0.5) / n for i in range(n)]

    def score(t):
        raw = ffmpeg("-ss", f"{t:.3f}", "-i", film, "-frames:v", 1, "-vf", f"scale={w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-")
        if len(raw) < w * h * 3:
            return -1.0
        mean, std, colour, detail, _ = stats(raw, w, h)
        return (std / 60 + colour / 90 + detail / 14) * min(1, mean / 70, (255 - mean) / 60)

    with ThreadPoolExecutor(4) as pool:
        return max(zip(pool.map(score, times), times))[1]


def clean_frame(qa, t, png):
    """Render second t of the film again without captions. False if that is not possible here."""
    node = shutil.which("node", path=os.environ.get("PATH", "") + os.pathsep + "C:/Program Files/nodejs")
    try:
        r = subprocess.run([node or "node", str(ROOT / "scripts" / "thumbnail_frame.mjs"), str(Path(qa).resolve()), str(t), str(png)], cwd=ROOT, capture_output=True, text=True, encoding="utf8", errors="ignore", timeout=180)
        if r.returncode == 0 and png.is_file():
            return True
        why = next((x.strip() for x in r.stderr.splitlines() if "Error:" in x), "no picture")[:200]
    except (OSError, subprocess.TimeoutExpired) as e:
        why = str(e)[:200]
    print(f"WARNING: could not render the frame without captions, using the video frame: {why}")
    return False


def make(film, at=None, image=None, qa=None):
    film, out = Path(film), thumb_path(film)
    if off_limits(film):
        raise RuntimeError(f"{film} belongs to a test channel, not StrataCurious")
    _, fw, fh, secs = probe(film)
    short = fh > fw
    if at is not None and not 0 <= at < secs:
        raise RuntimeError(f"{at}s is outside the film (0-{secs:.1f}s)")
    w, h = SIZES["short" if short else "long"][0]
    tmp, png = out.with_name("tmp-" + out.name), out.with_name("tmp-" + out.stem + ".png")
    if image and Path(image).suffix == ".json":  # a design: scripts/thumbnail_art.py draws and checks it
        import thumbnail_art
        art, preview, bad = thumbnail_art.build(image, qa, film)
        if bad:
            raise RuntimeError("the design breaks a rule: " + "; ".join(bad))
        image = art
        print(f"look at it, also at phone size: {preview.relative_to(ROOT).as_posix()}")
    if image:
        source, what = ["-i", image], f"from {Path(image).name}"
    else:
        t = strongest(film, secs, short) if at is None else at
        source, what = ["-ss", f"{t:.3f}", "-i", film], f"frame at {t:.1f}s" + (" (picked automatically)" if at is None else "")
        if qa and clean_frame(qa, t, png):
            source, what = ["-i", png], what + ", captions hidden"
    fit = f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos:out_color_matrix=bt601:out_range=pc,crop={w}:{h},setsar=1"
    try:
        for quality in range(90, 20, -5):
            q = max(2, round((200 - 2 * quality) / 10))  # ffmpeg's scale runs the other way: 2 is about quality 90, 4 about 80
            ffmpeg("-y", *source, "-frames:v", 1, "-vf", fit, "-c:v", "mjpeg", "-pix_fmt", "yuvj420p", "-q:v", q, "-f", "image2", "-update", 1, tmp)
            if 0 < tmp.stat().st_size < MAX_BYTES:
                tmp.replace(out)
                return out, f"{what}, quality about {quality}"
    finally:
        tmp.unlink(missing_ok=True)
        png.unlink(missing_ok=True)
    raise RuntimeError(f"could not get the thumbnail under {MAX_BYTES:,} bytes")


def blank_opening(film):
    """Problem with the first 0.15 s of a Short (YouTube may show it as the cover), or None."""
    _, fw, fh, _ = probe(film)
    if fh <= fw:
        return None
    w, h = 54, 96
    raw = ffmpeg("-i", film, "-t", "0.15", "-vf", f"scale={w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-")
    n = w * h * 3
    for i in range(len(raw) // n):
        _, std, _, _, spread = stats(raw[i * n:(i + 1) * n], w, h)
        if spread < 40 or std < 4:
            return f"frame {i} is black or blank"
    return None


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("film", type=Path)
    p.add_argument("--qa", type=Path, help='the film\'s qa.json; its "thumb" picks the picture')
    p.add_argument("--at", type=float, help="second of the film to use")
    p.add_argument("--image", type=Path, help="use this picture instead of a frame")
    p.add_argument("--check", action="store_true", help="only check the existing thumbnail")
    a = p.parse_args()
    if a.at is None and not a.image and a.qa:
        pick = json.loads(a.qa.read_text(encoding="utf8")).get("thumb")
        if isinstance(pick, str):
            a.image = ROOT / pick
        else:
            a.at = pick
    try:
        how = None if a.check else make(a.film, a.at, a.image, a.qa)[1]
        path, problem, text = check(a.film)
        blank = blank_opening(a.film)
    except (RuntimeError, OSError) as e:
        sys.exit(f"thumbnail: {e}")
    if blank:
        print(f"WARNING: opening of {a.film.name}: {blank}")
    if problem:
        sys.exit(f"thumbnail: {path.name}: {problem}")
    print(f"thumbnail: {path.name}: {text}" + (f", {how}" if how else ""))


if __name__ == "__main__":
    main()
