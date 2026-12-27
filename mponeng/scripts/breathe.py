"""Adds short breaths at chapter breaks: take.mp3 + words_raw.json -> narration.wav + words.json (shifted to match).
Cuts at the quietest 20 ms near each word gap, with 15 ms fades, so no word is clipped."""
import json, subprocess, wave
import numpy as np
V = "mponeng/public/voiceover/"
SR = 48000
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", V + "take.mp3", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout, np.int16).astype(float)
raw = json.load(open(V + "words_raw.json", encoding="utf8"))
W = [w for w in (raw["words"] if isinstance(raw, dict) else raw) if w.get("type", "word") == "word"]
# seconds of silence added BEFORE the word at each phrase
GAPS = {"Just getting": 1.4, "Sixty-six degrees": 0.35, "So how deep": 1.3, "But gold": 1.4, "Then they": 1.4, "So what does": 0.5, "Almost everything": 1.4, "where else": 0.45}
idx = {}
for g in GAPS:
    p = g.split()
    idx[next(i for i in range(len(W)) if [w["text"] for w in W[i:i + len(p)]] == p)] = GAPS[g]
out, last, shift, words = [], 0, 0.0, []
n, fd = int(.02 * SR), int(.015 * SR)
for i, w in enumerate(W):
    if i in idx:
        lo, hi = int((w["start"] - .45) * SR), int((w["start"] + .08) * SR)
        e = [np.sqrt(np.mean(a[k:k + n] ** 2)) for k in range(lo, hi, 240)]
        c = lo + 240 * int(np.argmin(e)) + n // 2
        s = a[last:c].copy(); s[-fd:] *= np.linspace(1, 0, fd)
        if last: s[:fd] *= np.linspace(0, 1, fd)
        out += [s, np.zeros(int(idx[i] * SR))]; last = c; shift += idx[i]
        print(w["text"], round(w["start"], 2), "cut", round(c / SR, 3), "rms", round(min(e)))
    words.append({"text": w["text"], "type": "word", "start": round(w["start"] + shift, 3), "end": round(w["end"] + shift, 3)})
s = a[last:].copy(); s[:fd] *= np.linspace(0, 1, fd); out.append(s)
x = np.concatenate(out).astype(np.int16)
with wave.open(V + "narration.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(x.tobytes())
json.dump({"words": words}, open(V + "words.json", "w", encoding="utf8"))
print("speech rms", round(np.sqrt(np.mean(a ** 2))), "length", len(x) / SR)
