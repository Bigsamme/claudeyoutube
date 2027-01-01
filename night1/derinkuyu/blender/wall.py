"""The hammer, the hole, and one empty room behind the other"""
import os, sys; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from city import *
a = act("wall"); s = City(); c = cues("wall"); blow = c("knocks") + 2; P = [a.lens(f)[1] for f in range(a.total)]
def update(f):
    s.light(f, lambda k, x: 0 if k > 1 else .0); s.crowd(f, living=False); t = max(0.0, (f - blow) / 30); s.wall(t)
    w = (f - blow) % 34 if f < blow + 1 else 0; k = clamp01((w - 25) / 8) ** 2 if f < blow and w > 24 else max(0.0, 1 - w / 14) if 0 < f < blow and f > blow - 68 + 1 else 0
    if f >= blow: k = 1 - ramp(f, blow + 4, blow + 22)
    s.swing(k); s.probe.data.energy = 330 * ramp(f, blow, blow + 8); s.probe.location = (min(2.3, P[f][0] + 1.2), 1.0, floor(1) + 1.75)
a.animate(s.cam, update)
