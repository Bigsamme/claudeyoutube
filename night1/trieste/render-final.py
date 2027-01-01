"""Gate, render, check and thumbnail for this film with the batch's own steps, without any upload.   python night1/trieste/render-final.py   -> out/trieste_window_cracked_10min.mp4, log: out/night1/trieste.log"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pipeline"))
import batch
m = batch.manifest("trieste"); d = batch.ROOT / "night1/trieste"
if wrong := batch.archive.problems("trieste"): batch.die("; ".join(wrong))
print(json.dumps(batch.make("trieste", m, json.loads((d / "qa.json").read_text(encoding="utf8")), (560, 620), batch.B / "trieste.log"), indent=1))
