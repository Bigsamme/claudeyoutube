"""The film's grade (templates/grade.json) for a clip that never goes through Remotion: the same maths as templates/remotion/Lens.tsx, as a colour table plus vignette and grain for ffmpeg.

  python templates/grade.py IN.mp4 OUT.mp4 [blender_3d|archival_plate|remotion_overlay]     audio is copied

Never use it on a plate that Film shows: Film grades it already."""
import json, math, subprocess, sys, tempfile
from pathlib import Path

G = json.loads((Path(__file__).with_name("grade.json")).read_text(encoding="utf8"))


def curve(v, gain, black, tone):
    """one channel, 0..1: straight up to the knee, a soft shoulder that ends at white, slate in the shadows and amber in the highlights (tone +1 red, 0 green, -1 blue)"""
    knee, white = G["knee"], G["white"]; room = white - knee; v = min(1, v * gain); k = (1 - knee) / room
    y = v if v <= knee else knee + room * (1 - math.exp(-(v - knee) / room)) / (1 - math.exp(-k))
    y = min(white, y); y += tone * G["lock"] * 4 * y * (1 - y) * (2 * y - 1) * 1.6; return black + (1 - black) * min(white, max(0, y))


def graded(rgb, media="blender_3d"):
    s, gain, black = G["trim"][media]; w = (6500 - G["kelvin"]) / 1000; warm = (1 + .022 * w, 1, 1 - .05 * w); lum = sum(a * b for a, b in zip((.2126, .7152, .0722), rgb))
    return [curve(max(0, min(1, k * (lum * (1 - s) + c * s))), gain, black, t) for c, k, t in zip(rgb, warm, (1, 0, -1))]


def cube(path, media, n=33):
    rows = [" ".join(f"{x:.5f}" for x in graded((r / (n - 1), g / (n - 1), b / (n - 1)), media)) for b in range(n) for g in range(n) for r in range(n)]
    Path(path).write_text(f"LUT_3D_SIZE {n}\n" + "\n".join(rows) + "\n", encoding="ascii")


def shade(path, W, H):
    """the vignette of Lens.tsx as a grey picture to multiply with"""
    v = G["vignette"]; stops = [(0, 0), (.52, 0), (.80, .45 * v), (1.18, 1.35 * v), (9, 1.35 * v)]
    def dark(r): return next(a + (b - a) * (r - x) / (y - x) for (x, a), (y, b) in zip(stops, stops[1:]) if r <= y)
    Path(path).write_bytes(f"P5 {W} {H} 255\n".encode() + bytes(round(255 * (1 - dark(math.hypot((x / W - .5) / .74, (y / H - .47) / .70)))) for y in range(H) for x in range(W)))


def light(file):
    """mean brightness, 0..255, of a frame every second"""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(file), "-vf", "fps=1,scale=64:-2,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout; return sum(r) / max(1, len(r))


def main(src, dst, media="blender_3d"):
    if media not in G["trim"]: raise SystemExit(f"unknown medium {media}: {', '.join(G['trim'])}")
    src, dst = Path(src).resolve(), Path(dst).resolve(); W, H = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(src)], capture_output=True, text=True, check=True).stdout.strip().split(",")[:2])
    with tempfile.TemporaryDirectory() as d:
        cube(Path(d) / "g.cube", media); shade(Path(d) / "v.pgm", W // 4, H // 4)
        f = f"[1:v]scale={W}:{H}:flags=bicubic,format=gbrp[v];[0:v]scale=in_color_matrix=bt709,format=gbrp,lut3d=g.cube[p];[p][v]blend=all_mode=multiply:shortest=1,noise=alls={max(1, round(G['grain'] * 110))}:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o]"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-loop", "1", "-framerate", "30", "-i", "v.pgm", "-filter_complex", f, "-map", "[o]", "-map", "0:a?", "-c:a", "copy", "-c:v", "h264_nvenc", "-preset", "p6", "-rc", "vbr", "-cq", "18", "-b:v", "0", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", str(dst)], check=True, cwd=d)
    a, b = light(src), light(dst)
    if not .75 * a < b < 1.2 * a: raise SystemExit(f"the graded clip has brightness {b:.0f}, the original {a:.0f}: something went wrong, do not use it")
    print(f"graded: brightness {a:.0f} -> {b:.0f}, {dst.name}")


if __name__ == "__main__":
    if len(sys.argv) < 3: raise SystemExit(__doc__)
    main(*sys.argv[1:4])
