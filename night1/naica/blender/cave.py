"""Hook shot: two cavers on a giant beam. Plate frame = film frame + 45: 0-44 are the lead-in that ends the film, so the loop has no seam.
45-168 the camera glides past, 169-237 it swings round and a beam sweeps over the lens (film 150-165)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cavelib import *
N = TOTAL(245)
c = Cave("warm", samples=int(os.environ.get("SPP", 40)), extra=[((2.7, -.7, -1.5), (.9, -.45, 9.5), .8, None)])
A, B = Caver(c, "ann"), Caver(c, "bob")
a, b, _ = c.hero
hd = math.atan2(b[1] - a[1], b[0] - a[0]) - math.pi / 2


def update(f):
    g = f - 45
    c.T.set(f)
    # steady glide, then the swing
    s = max(0.0, float(ramp(g, 118, 196)))
    loc = np.array((-1.7 + .0125 * g, -6.2 + .024 * g, 3.0 + .0035 * g)) + s * np.array((3.6, 1.2, -1.5))
    tgt = np.array((-.3 + .004 * g, 12, 4.9)) + s * np.array((-1.0, 0, 2.6))
    c.view(loc, tgt, 50 + 9 * s, roll=1.2 * math.sin(g / 70) - 3 * s)
    for p, u0, dph in ((A, .50, 0), (B, .37, 1.4)):
        d = .0095 * g  # metres walked
        q = c.on_hero(u0 + d / np.linalg.norm(b - a))
        p.pose(tuple(q), hd, d / 1.35 * TAU + dph, up=float(ramp(g, 60, 80) * (1 - ramp(g, 108, 124))) if p is A else 0)


animate(update, N)
