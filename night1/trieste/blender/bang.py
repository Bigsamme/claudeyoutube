"""Back in the water of the first picture: the whole ship, then the jolt, seen moving in on the ball."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from triestelib import *
act = Act("night1/trieste", "bang", {
    "whole_ship": Hold((-.6, 0, 2.6), 27, az=-14, up=3, fov=42),
    "steel_ball": Hold((.5, 0, .5), 8.2, az=24, up=-5, fov=42)})
w = Deep(); t = Trieste(w); m = Marine(w); far = Marine(w, 500, .06, (90, 50, 50), (0, 6, 0), 5); HIT = int(os.environ.get("HIT", 33))
gas = w.mat("bubble", "#DFF6FA", .15, 0, .9); r = np.random.RandomState(4); v, f_ = ico(2); B = []
for i in range(130): p0 = np.array([2.2 + r.randn() * .4, r.randn() * .5, .5 + r.rand() * 1.0]) if i < 70 else np.array([r.uniform(-8, 7), r.choice([-1, 1]) * 1.6, r.uniform(1.8, 5.2)]); B.append((mesh_obj("b", v * r.uniform(.012, .055), f_, w.c, gas), p0, r.uniform(1.0, 2.6), r.uniform(0, 6.28), r.randint(0, 9)))


def update(f):
    q = f - HIT; j = math.exp(-q / 15) if q >= 0 else 0
    t.root.location = (.16 * j * math.sin(q * 1.9), .10 * j * math.sin(q * 2.7), .22 * j * math.cos(q * 1.45)); t.root.rotation_euler = (.012 * j * math.sin(q * 1.3), .022 * j * math.sin(q * 1.1), 0)
    k = 1 if q < 0 else (.12 if q < 3 else (.35 + .65 * (math.sin(q * 1.9) * math.sin(q * .7) < .2) if q < 40 else 1)); t.lamps(k, .3 + .7 * k); t.crack(ease(q, -1, 24)); m.pose(.03 * f); far.pose(.03 * f)
    for o, p0, s, ph, d in B:
        a = max(0, q - d) / 30; o.hide_render = q < d; o.location = p0 + [.10 * math.sin(ph + a * 5), .08 * math.cos(ph + a * 4), s * a]


act.animate(w.cam, update)
