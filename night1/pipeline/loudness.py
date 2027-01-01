"""Brings one voice clip to -14.0 LUFS (within 0.5) and at most -1.0 dBTP, so that no voice in a film is louder than another. Needs numpy (Blender's Python has it) and ffmpeg.
voice.py does this with every recording and every turn before it joins them. By hand, for any other film:
  "/c/Program Files/Blender Foundation/Blender 5.0/5.0/python/bin/python.exe" night1/pipeline/loudness.py in.mp3 out.wav [narrator]

FFmpeg's loudnorm alone is not enough: a voice take has peaks 18 dB above its loudness, so loudnorm stops at the peak limit and leaves some takes 1 to 2 LUFS too quiet.
So: the usual compressor of the mix, a limiter for the true peaks, then loudnorm (two passes, linear) and a second measurement. Outside the limits it stops with an error.
Measured the way a viewer hears it, one voice on both speakers (dual_mono). The length and the timing of the clip stay the same."""
import json, re, subprocess, sys
import numpy as np
import narrators

SR, TARGET, NEAR, PEAK = 48000, -14.0, 0.5, -1.0
USUAL = -21.0  # LUFS of a raw ElevenLabs take: the compressor is set for this level
TONE = narrators.NARRATORS[narrators.USUAL]["tone"]  # another narrator may bring filters of their own (narrators.py)
db = lambda x: 10 ** (x / 20)


def ff(x, chain):
    """One mono clip (floats, 1.0 = full scale, 48 kHz) through an ffmpeg filter chain: (clip of the same length, ffmpeg's messages)"""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", chain + f",aresample={SR}", "-f", "f32le", "-ac", "1", "-"], input=np.asarray(x, np.float32).tobytes(), capture_output=True, check=True)
    y = np.frombuffer(r.stdout, np.float32).astype(float); y = y[:len(x)]
    return np.concatenate([y, np.zeros(len(x) - len(y))]), r.stderr.decode("utf8", "ignore")


def norm(more=""): return f"loudnorm=I={TARGET}:TP={PEAK}:LRA=11:dual_mono=true:print_format=json{more}"


def measure(x):
    """(LUFS, true peak in dBTP, loudnorm's own measurements)"""
    d = json.loads(re.search(r"\{[^{}]*\}", ff(x, norm())[1])[0]); return float(d["input_i"]), float(d["input_tp"]), d


def even(x, name="clip", tone=TONE):
    """(the levelled clip, {lufs, dbtp, raw_lufs, raw_dbtp})"""
    raw, top, _ = measure(x)
    if not np.isfinite(raw) or raw < -60: raise SystemExit(f"STOPPED: {name} is silent")
    y, _ = ff(np.asarray(x) * db(USUAL - raw), tone); gain = TARGET - measure(y)[0]
    for _ in range(6):  # the limiter takes a little loudness away: give it back
        z, _ = ff(y * db(gain), f"aresample=192000,alimiter=limit={db(PEAK - 0.4):.4f}:attack=4:release=80:level=disabled:latency=1"); lufs, _, m = measure(z)
        if abs(lufs - TARGET) < 0.05: break
        gain += TARGET - lufs
    z, _ = ff(z, norm(f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:linear=true")); lufs, peak, _ = measure(z)
    if abs(lufs - TARGET) > NEAR or peak > PEAK + 0.05: raise SystemExit(f"STOPPED: {name} ends at {lufs:.1f} LUFS and {peak:.1f} dBTP instead of {TARGET:g} (within {NEAR}) and {PEAK:g}")
    return z, {"lufs": round(lufs, 2), "dbtp": round(peak, 2), "raw_lufs": round(raw, 2), "raw_dbtp": round(top, 2)}


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4) or sys.argv[3:] and sys.argv[3] not in narrators.NARRATORS: sys.exit(__doc__)
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    x, was = even(a, sys.argv[1], narrators.NARRATORS[(sys.argv[3:] or [narrators.USUAL])[0]]["tone"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "pan=stereo|c0=c0|c1=c0", "-c:a", "pcm_s24le", sys.argv[2]], input=x.astype(np.float32).tobytes(), check=True)
    print(f"{sys.argv[2]}: {was['raw_lufs']} LUFS, {was['raw_dbtp']} dBTP -> {was['lufs']} LUFS, {was['dbtp']} dBTP")
