"""The narrators of StrataCurious and their locked settings. One narrator reads a whole film.

  python night1/pipeline/narrators.py          lists them
  python night1/pipeline/narrators.py SLUG     the narrator of one film and exactly what to pass to creative_generate_speech

Choose one in night1/SLUG/video.json: "narrator": "documentary_dry". Without that line it is "todd", as in every film before 31 December 2026.
auto.py new writes "documentary_dry" (AUTOMATIC) into every new Short: the user chose this voice on 30 December 2026.
The voice id of documentary_dry stands in .env as VOICE_ID_DOCUMENTARY_DRY. If it is missing, todd reads the film and this script says so.
"model": Multilingual v2 is the model that takes stability, similarity and style; v4 has no style setting.
"tone": the first filters in loudness.py, before every take is brought to -14.0 LUFS (within 0.5) and at most -1.0 dBTP."""
import json, os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
COMPRESS = "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120"
USUAL = "todd"  # for films without a "narrator" line
# One-line toggle for new automatic Shorts (check `python night1/pipeline/niches.py` after 48 h before locking a voice switch; can also override with STRATA_NARRATOR=todd)
AUTOMATIC = os.environ.get("STRATA_NARRATOR", "documentary_dry").strip() or "documentary_dry"
NARRATORS = {
    "todd": {"name": "Todd", "voice_id": "g14YnDYCsy3k7XLlcKlO", "model": "eleven_v4", "settings": {}, "tone": f"highpass=f=75,{COMPRESS}"},
    "documentary_dry": {"name": "Strata voice", "env": "VOICE_ID_DOCUMENTARY_DRY", "model": "eleven_multilingual_v2",
                        "settings": {"stability": 0.62, "similarity_boost": 0.80, "style": 0.10}, "tone": f"highpass=f=80:poles=1,{COMPRESS}"},
}


def from_env(key):
    """One line of .env, or the environment. No other line of .env is kept or shown."""
    if os.environ.get(key): return os.environ[key].strip()
    f = ROOT / ".env"; m = re.search(rf"^{key}=([^\r\n]*)", f.read_text(encoding="utf8"), re.M) if f.is_file() else None
    return m[1].strip().strip("\"'") if m else ""


def of(cfg):
    """The narrator of a film (cfg: its video.json), with "key" and "voice_id" """
    key = cfg.get("narrator", USUAL)
    if key not in NARRATORS: raise SystemExit(f"STOPPED: narrator {key!r} in video.json: use {', '.join(NARRATORS)}")
    n = NARRATORS[key]; voice = n.get("voice_id") or from_env(n["env"])
    if not re.fullmatch(r"[A-Za-z0-9]{20}", voice):
        print(f"NOTE: no valid {n['env']} in .env, so {NARRATORS[USUAL]['name']} reads this film", file=sys.stderr); key = USUAL; n = NARRATORS[key]; voice = n["voice_id"]
    return {**n, "key": key, "voice_id": voice}


def how(n):
    """What to pass to the ElevenLabs connector"""
    return f'{n["name"]}: voice_id {n["voice_id"]}, model_id {n["model"]}' + (f', model_parameters {json.dumps({"voice_settings": n["settings"]})}' if n["settings"] else ", no other settings")


if __name__ == "__main__":
    if len(sys.argv) > 1: print(how(of(json.loads((ROOT / "night1" / sys.argv[1] / "video.json").read_text(encoding="utf8")))))
    else:
        for k in NARRATORS: print(f"{k}{' (usual)' if k == USUAL else ''}\n  {how(of({'narrator': k}))}")
