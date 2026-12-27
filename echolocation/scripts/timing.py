"""Turns the narration's word timestamps into the frame cues that drive Blender, Remotion and the sound.

Reads public/voiceover/words.json and narration.mp3, writes src/timing.json.  Run: python3 scripts/timing.py
"""
import json
import math
import os
import re
import subprocess

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FPS, LEAD, TAIL = 30, 15, 58  # frames of picture before the first word and after the last
vo = os.path.join(ROOT, "public/voiceover")
words = json.load(open(f"{vo}/words.json"))
words = [w for w in (words["words"] if isinstance(words, dict) else words) if w.get("type", "word") == "word"]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{vo}/narration.mp3"]))
# Transcripts drift by up to 0.2 s, so any word that follows a pause is snapped to where the voice really resumes.
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{vo}/narration.mp3", "-af", "silencedetect=n=-36dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
for e in map(float, re.findall(r"silence_end: ([\d.]+)", log)):
    w = min(words, key=lambda w: abs(w["start"] - e))
    if abs(w["start"] - e) < 0.25:
        w["start"] = e
fr = lambda s: LEAD + round(s * FPS)
key = [re.sub(r"[^a-z']", "", w["text"].lower()) for w in words]


def cue(phrase, nth=0, back=0):
    """Frame where the last word of `phrase` begins (nth time it is spoken)."""
    p = phrase.split()
    hits = [i for i in range(len(key)) if key[i:i + len(p)] == p]
    return fr(words[hits[nth] + len(p) - 1]["start"]) - back


total = LEAD + math.ceil(dur * FPS) + TAIL
starts = [("Bat", 0), ("Echo", cue("the sound", back=0) - 8), ("Distance", cue("the delay") - 13), ("Size", cue("the strength") - 10),
          ("Pitch", cue("the pitch") - 9), ("Rate", cue("so the", 0) - 5), ("Picture", cue("until") - 4), ("Close", cue("that's") - 3)]
scenes = [dict(name=n, start=s, length=(starts[i + 1][1] if i + 1 < len(starts) else total) - s) for i, (n, s) in enumerate(starts)]
c = dict(
    total=cue("total"), darkness=cue("darkness"), so=cue("so it") - 5, screams=cue("screams"), tooHigh=cue("too"), hear=cue("hear"),
    sound=cue("the sound"), out=cue("races out"), hits=cue("hits"), moth=cue("a moth"), bounces=cue("bounces"), back=cue("back"), echo=cue("an echo"),
    delay=cue("delay"), distance=cue("distance"), ten=cue("ten"), less=cue("less"), two=cue("than two"),
    strength=cue("strength"), size=cue("size"), bigger=cue("bigger"), louder=cue("louder"),
    pitch=cue("pitch"), motion=cue("motion"), higher=cue("higher"), closer=cue("closer"),
    calls=cue("calls"), faster=cue("faster"), andFaster=cue("and faster"), upTo=cue("up"), hundred=cue("to two"), second=cue("second"),
    until=cue("until"), echoes=cue("echoes"), picture=cue("picture"),
    thats=cue("that's"), name=cue("echolocation"), seeing=cue("seeing"), withSound=cue("sound", 1), end=fr(words[-1]["end"]),
)
# Every call the bat makes. Blender emits a wavefront and pulses the light on each; the soundtrack chirps.
rate, t, gap = [], c["calls"] - 8, 13.0
while t < scenes[5]["start"] + scenes[5]["length"] - 8:
    rate.append(round(t, 2))
    gap = max(1.2, gap * 0.91)
    t += gap
calls = dict(
    Bat=[c["screams"] + 14 * i for i in range(5)],
    Echo=[c["sound"] + 2, c["echo"] - 17],
    Distance=[c["delay"] - 4, c["ten"]],
    Size=[c["strength"], c["bigger"]],
    Pitch=[c["pitch"] + 9 * i for i in range(11)],
    Rate=rate,
    Picture=[c["until"]],
    Close=[c["name"], c["seeing"], c["withSound"]],
)
out = dict(fps=FPS, lead=LEAD, total=total, voice=round(dur, 3), scenes=scenes, cue=c, calls=calls,
           words=[dict(t=w["text"], a=fr(w["start"]), b=fr(w["end"])) for w in words])
json.dump(out, open(os.path.join(ROOT, "src/timing.json"), "w"), indent=1)
print(total, "frames,", total / FPS, "s;", [(s["name"], s["start"], s["length"]) for s in scenes])
print(c)
print("rate calls", len(rate), rate[-4:])
