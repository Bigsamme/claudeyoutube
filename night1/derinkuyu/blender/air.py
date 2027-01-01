"""It breathes; its people leave; the lamps go out from below; one lit kitchen; the hammer and the wall."""
import os, sys; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from city import *
a = act("air"); s = City(); c = cues("air"); go, out, back, hit_ = c("then in"), c("the lamps"), c("until one"), c("hit this")
def on(k, x, f): return 1 - ramp(f, out - 6 + (N - k) * 2.4, out + 8 + (N - k) * 2.4)
def update(f):
    s.light(f, lambda k, x: on(k, x, f), dim=.3); s.crowd(f, living=f < go + 26, road=(f - go) * .045 if go - 40 < f < out + 60 else None)
    s.work(f); s.host(f > c("for forty") - 4); blow = hit_ + 7
    k = clamp01((f - blow + 8) / 8) ** 2 if f <= blow else max(0.35, 1 - (f - blow) / 30); s.swing(k)
    s.wall(max(0.0, (f - blow) / 30)); s.probe.data.energy = 330 * ramp(f, blow, blow + 8); s.probe.location = (2.3, 1.0, floor(1) + 1.75)
a.animate(s.cam, update)
