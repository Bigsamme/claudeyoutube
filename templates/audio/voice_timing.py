"""Turns ElevenLabs word timestamps into frame cues, so visuals land exactly on spoken words.

  v = Voice("narration.mp3", "words.json", lead=15, tail=58)   words.json: [{"text","start","end"}] or {"words": [...]}
  v.cue("bounces back")      frame where the LAST word of the phrase begins; nth=1 for the second time it is said
  v.total                    film length in frames: lead + voice + tail
Transcripts drift by up to 0.2 s, so any word after a pause is snapped to where the voice really resumes.
"""
import json
import math
import re
import subprocess


class Voice:
    def __init__(self, audio, words, lead=15, tail=58, fps=30, silence="-36dB"):
        w = json.load(open(words))
        self.words = [dict(q) for q in (w["words"] if isinstance(w, dict) else w) if q.get("type", "word") == "word"]
        self.lead, self.fps = lead, fps
        self.seconds = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio]))
        log = subprocess.run(["ffmpeg", "-hide_banner", "-i", audio, "-af", f"silencedetect=n={silence}:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
        for e in map(float, re.findall(r"silence_end: ([\d.]+)", log)):
            near = min(self.words, key=lambda q: abs(q["start"] - e))
            if abs(near["start"] - e) < 0.25:
                near["start"] = e
        self.key = [re.sub(r"[^\w']", "", q["text"].lower()) for q in self.words]
        self.total = lead + math.ceil(self.seconds * fps) + tail

    def frame(self, seconds):
        return self.lead + round(seconds * self.fps)

    def cue(self, phrase, nth=0):
        p = phrase.lower().split()
        found = [i for i in range(len(self.key)) if self.key[i:i + len(p)] == p]
        if len(found) <= nth:
            raise ValueError(f"'{phrase}' (nth={nth}) is not in the narration")
        return self.frame(self.words[found[nth] + len(p) - 1]["start"])
