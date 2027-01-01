"""Down 18 levels, the lamps come on just ahead of the camera; then back until everything is in sight."""
import os, sys; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from city import *
a = act("depth"); s = City()
zs_ = [a.lens(f)[1][2] for f in range(a.total)]; low = min(zs_); iz = zs_.index(low)
def update(f):
    s.wall(9)
    z = zs_[min(f, iz)] - 7
    s.light(f, lambda k, x: clamp01((floor(k) + 5 - z) / 5)); s.crowd(f, living=False)
a.animate(s.cam, update)
