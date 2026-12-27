"""Cloud 1: the white gas pours over the low notch in the crater rim and down into the valley, toward the viewer. 110 frames."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *

w = world(False)
r = np.random.RandomState(5)
kw = dict(dark="#52678C", light="#F4F9FF", gain=1.0, scale=1.35)
riv = River(w, 1500, L0=2.0, L1=26.0, **kw)
N = 700
both = Puffs("gas", 1500 + N, w.C, **kw)  # one object, so river and dome puffs sort against each other
riv.p.ob.hide_render = True


class Keep:
    def set(self, *a, **k):
        self.a = a


riv.p = Keep()
a0, q0, h0, k0, sp = r.uniform(0, TAU, N), np.sqrt(r.rand(N)), r.rand(N), r.uniform(.7, 1.3, N), r.uniform(-.5, .5, N)


def update(f):
    t = f / 30
    w.T.set(t + 3); w.stir.set(0.8); w.lit.set(0.6)
    c = path({0: (17.6, -3.0, 2.3), 60: (18.6, -2.6, 2.2), 120: (19.8, -2.2, 2.3)}, f)
    pose(w.cam, c, path({0: (6.0, 0.3, 0.9), 60: (7.0, 0.3, 0.2), 120: (7.6, 0.4, 0.0)}, f), 56)
    # the cloud standing on the lake, slumping toward the notch
    ang = a0 + 0.25 * t
    ht = 4.6 * (1 - 0.10 * t) * (1 - q0 ** 2 * 0.8)
    x, y = np.cos(ang) * q0 * 4.9 + 0.35 * t, np.sin(ang) * q0 * 6.6
    z = 0.3 + h0 * ht + 0.12 * np.sin(t * 1.7 + k0 * 30)
    sh = 0.16 + 0.44 * h0 + 0.24 * np.sin(ang) * q0 + 0.05 * np.sin(k0 * 60) + 0.10 * np.sin(4 * a0 + h0 * 5)
    riv.update(t + 2, 6.4 + 10.5 * (t / 3.2) ** 1.15, 4.6, w.cam, thick=1.5, alpha=0.85, size=1.15)
    d = (np.column_stack([x, y, z]), 1.15 * k0, np.full(N, 0.85), sh, sp, t * 0.6 + k0 * 9)
    both.set(*[np.concatenate([np.asarray(a, float), b]) for a, b in zip(riv.p.a[:6], d)], w.cam)


if __name__ == "__main__":
    animate(update, TOTAL(110))
