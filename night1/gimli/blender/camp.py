"""The race camp at the end of the old runway: cars, tents, kids on bikes, and the silent jet in the sky behind them."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jetlib import *

EYE = (4.0, 3.0, 1.5)
act = Act("night1/gimli", "camp", {"old_runway": Hold((-330, 0, 0), 900, az=62, up=84, fov=46), "race_strip": Hold((-90, 9, 1.0), 24, az=66, up=9, fov=48), "camp_tents": Hold((8, 27, 1.3), 13.5, az=8, up=6, fov=50),
                                          "kids_on_bikes": Hold.seen(EYE, (-9, 1.6, 1.15), 44), "silent_jet": Hold.seen(EYE, (-420, 0, 52), 20)}, ease=.8)
w = evening(); w.cam = camera(w.sc, (0, 0, 2), (-10, 0, 2), 46); w.cam.data.clip_end = 9000; w.cam.data.clip_start = .1
fd = Field(w); jet = Jet(w, heads=False, lit=.6); jet.fold(0); kids = [Kid(w, fd.mats, c, k) for c, k in (("yellow", .88), ("blue", .92), ("white", .82))]
a = act.keys[2][0]; J0 = cue("camp", "nobody")


def update(f):
    t = (f - a) / 30; jet.root.location = (-900 + 108 * max(0, (f - J0)) / 30, 0, 100 - 8.0 * max(0, (f - J0)) / 30); jet.root.rotation_euler = (.03 * math.sin(f / 23), .035, 0); jet.root.hide_render = False
    for i, (k, y, x) in enumerate(zip(kids, (.2, 2.5, 4.4), (-19, -23.5, -17.5))): v = 1.5 + .2 * i; k.root.location = (x + v * t, y + .25 * math.sin(t * 1.1 + i), .02); k.root.rotation_euler = (.05 * math.sin(t * 2.4 + i), 0, .04 * math.sin(t * 1.1 + i)); k.ride(t * 5.2 + i * 2)
    g = act.keys[3][0]; b = smooth(g - 9, g + 9, f); u = min(1.04, max(0, (f - g) / (act.keys[4][0] - g))); u = 1 - (1 - min(u, 1)) ** 2.2 + max(0, u - 1) * .2
    if b > 0:  # she stands still and only looks up
        p, q = V3(-9, 1.6, 1.15) - V3(*EYE), V3(-420, 0, 52) - V3(*EYE); d = p / np.linalg.norm(p) * (1 - u) + q / np.linalg.norm(q) * u; r0 = w.cam.rotation_euler.to_quaternion(); l0, a0 = w.cam.location.copy(), w.cam.data.angle_y
        r1 = Vector(d).to_track_quat('-Z', 'Y'); w.cam.rotation_euler = r0.slerp(r1, b).to_euler(); w.cam.location = l0.lerp(Vector(EYE), b); w.cam.data.angle_y = a0 * (1 - b) + math.radians(44 - 22 * u) * b


act.animate(w.cam, update)
