"""The first picture: the rig on the lip of the whirlpool, then up until the whole eye is in sight."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lakelib import *

act = Act(FILM, "hook", {"sinking_rig": Hold((8, 31, 6), 112, az=-14, up=25, fov=48), "whirlpool": Hold((0, 8, -8), 270, az=10, up=34, fov=48)})
w = world(); M = mats(w); lk = Lake(w); sh = Shore(w, M, bed=False); rg = DrillRig(w, M); B = [(barge(w, M, i), r, a) for i, (r, a) in enumerate(((118, 200), (150, 262), (96, 318), (172, 335), (190, 215), (140, 20)))]; tg = tug(w, M)


def update(f):
    t = f / 30; lk.set(f, 27 + 2 * t, 46, 30, 0, 1.6 * t + 3, 1.25, (17 - .8 * t, 50 - 1.5 * t, .9)); x, y = 17 - .8 * t, 50 - 1.5 * t
    j = .012 * math.sin(f * 1.7) * math.exp(-((f % 31) / 7)); rg.root.location = (x, y, float(lk.h(x, y)) - 2.5 - 1.3 * t); rg.root.rotation_euler = (.22 + .02 * t + j, -.40 - .035 * t, .12 + .02 * t)
    for k, (b, r, a) in enumerate(B): a1 = math.radians(a) + (.16 * 110 / r) * t; r1 = r - 4 * t; lk.ride(b, r1 * math.cos(a1), r1 * math.sin(a1), a1 + math.pi / 2 + .25, .4, 12)
    a1 = 2.0 + .2 * t; lk.ride(tg, 104 * math.cos(a1), 104 * math.sin(a1), a1 - 1.3, .2, 6)


act.animate(w.cam, update)
