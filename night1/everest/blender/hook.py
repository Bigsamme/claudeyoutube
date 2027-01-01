"""The whole experiment in one shot: Everest hangs over the Challenger Deep, falls in, lands, and its summit ends up two kilometres under the waves."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from everlib import *
import json
W_ = json.load(open(os.path.join(R, "night1/everest/src/timing.json")))["words"]; at = lambda word, n=0: [w["s"] for w in W_ if w["t"].strip(".,:?").lower() == word][n]
GO, UNDER, HITS = at("go") + 6, at("deep") + 6, at("hits")
act = Act("night1/everest", "hook", HOLDS); act.points.update(sea=(0, 0, 0), tip=(0, 0, DEEP + TOP), floor=(0, 0, DEEP)); w = World()
TOUCH = max(GO + 13, at("crashes") + 2)


def base(f):
    if f < GO: return HANG + .05 * math.sin(f / 9)
    if f < TOUCH: u = (f - GO) / (TOUCH - GO); return HANG * (1 - u * u)
    if f < UNDER: u = (f - TOUCH) / (UNDER - TOUCH); return -TOP * (.35 * u + .65 * (1 - (1 - u) ** 1.7))
    u = min(1, (f - UNDER) / (HITS + 1 - UNDER)); return -TOP + (DEEP + TOP) * (.8 * u + .2 * u ** 3)


def update(f): sec = lambda g: (f - g) / 30 if f >= g else None; w.pose(base(f), f, sec(TOUCH), sec(HITS + 1), sec(UNDER))


act.animate(w.cam, update)
