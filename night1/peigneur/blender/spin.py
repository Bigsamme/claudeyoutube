"""The whirlpool opens, eleven barges and a tug go round and over the edge, the wooded shore breaks off, then the lake is a field of mud round a hole."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lakelib import *

act = Act(FILM, "spin", {"salt_pillars": Hold((0, 0, -4), 300, az=30, up=46, fov=48), "whirlpool": Hold((0, 4, -14), 205, az=12, up=35, fov=48), "circling_barges": Hold((4, 4, -12), 168, az=-38, up=27, fov=50), "falling_shore": Hold((116, 14, 2), 128, az=-62, up=17, fov=50), "empty_lake": Hold((20, 10, -14), 430, az=-40, up=33, fov=50)})
w = world(); M = mats(w); lk = Lake(w); sh = Shore(w, M); c = lambda p: cue("spin", p); rs = np.random.RandomState(2); E0, LAND, IN = c("eleven"), c("sixty-five"), c("in about")
B = [(barge(w, M, i), 60 + 10.5 * i, math.radians(205 - 79 * i), 0) for i in range(11)]; tg = tug(w, M)


def orbit(r0, a0, t):
    """spirals in, the faster the nearer"""
    r, a = r0, a0
    for _ in range(int(max(0, t) * 15)): v = 1700 / (r + 32); a += v / r / 15; r -= (2.0 + 420 / (r + 8)) / 15; r = max(r, 2.0)
    return r, a


def update(f):
    t = f / 30; k = smooth(-20, 50, f); dry = smooth(IN - 2, IN + 44, f); lk.set(f, 8 + 27 * k + 18 * dry, 40 + 10 * k - 8 * dry, 26 * k, -11 * dry, 2.0 * t + .5 * t * t * .3, .55 + .75 * k)
    for i, (b, r0, a0, _) in enumerate(B):
        r, a = orbit(r0, a0, t); x, y = r * math.cos(a), r * math.sin(a); q = smooth(30, 8, r) if r < 30 else 0; u = 1 - (r - 8) / 22 if r < 30 else 0; lk.ride(b, x, y, a + math.pi / 2 + .3 + 1.0 * max(0, min(1, u)), 14 * max(0, u), 14, (0, .5 * max(0, min(1, u))))
        for o in b.children: o.hide_render = r < 8 or dry > .4
    r, a = orbit(96, 1.0, t); lk.ride(tg, r * math.cos(a), r * math.sin(a), a + 1.3, .2, 6)
    for o in tg.children: o.hide_render = r < 8 or dry > .4
    sh.bed.location.z = -7 * (1 - smooth(LAND - 10, IN + 20, f))
    sh.fall(f, LAND - 16)


act.animate(w.cam, update)
