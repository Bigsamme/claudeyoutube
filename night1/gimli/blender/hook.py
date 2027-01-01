"""The first picture: the left engine runs down, then the camera glides along the windows to the cockpit."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from skyset import *

act = Act("night1/gimli", "hook", {k: HOLDS[k] for k in ("dead_engine", "cockpit_glass")}); s = SkySet()
puff = Smoke(s.w, "#7D7680", 34); x0 = cue("hook", "died")


def update(f):
    a = 1.15 * 30 * (1 - math.exp(-f / 30)) * .55; s.pose(f, a)
    puff.set((s.jet.eng[1][0] + X0 - 4.2, 7.9, ZC - 2.9), f + 40, math.exp(-max(0, f - 6) / 26) * .9, 62, .8, 1.0, .55, .3)


act.animate(s.w.cam, update)
