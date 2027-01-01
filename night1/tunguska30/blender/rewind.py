"""Run with Blender's own python (the Store python cannot see the frame folder). public/plates/back.mp4 = the "top" shot backwards for the last scene: slowly at first, then a fast rewind that ends on frame 0 (same rule as back() in src/kit.tsx). Usage: python rewind.py N_FRAMES"""
import math, os, subprocess, sys, tempfile
n = int(sys.argv[1]); SLOW = 107; here = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(os.environ["LOCALAPPDATA"], "night1-frames", "tunguska30", "top").replace("\\", "/")
pf = [182 - f if f < SLOW else round(75 * (.5 + .5 * math.cos(math.pi * (f - SLOW) / (n - 1 - SLOW)))) for f in range(n)]
ext = "jpg" if os.path.exists(f"{src}/0000.jpg") else "png"
with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as t: t.write("".join(f"file '{src}/{p:04d}.{ext}'\nduration {1 / 30:.6f}\n" for p in pf))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-r", "30", "-f", "concat", "-safe", "0", "-i", t.name, "-frames:v", str(n), "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "h264_nvenc", "-preset", "p4", "-tune", "hq", "-rc", "vbr", "-cq", "16", "-b:v", "0", "-g", "15", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-r", "30", "-movflags", "+faststart", os.path.join(here, "..", "public", "plates", "back.mp4")], check=True)
os.unlink(t.name); print("back.mp4", n, "frames, first", pf[0], "last", pf[-1])
