"""What everybody expects: the star comes down on the towers."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from citylib import *
act = Act("night1/neutron", "guess", HOLDS | {"towers_below": Hold.seen((-7.4, -13.6, 1.5), (-3.6, -7.2, 1.7), fov=60)}); c = City(); act.points["ball"] = [*MID[:2], STAR]


def update(f):
    u = clamp01(f / 66); z = STAR - 4.6 * u ** 1.7; c.put(z, 1 + .5 * u ** 3, f * .004); k = .5 * max(0, u - .55) * .3; c.cam.location.x += k * math.sin(f * 2.3); c.cam.location.z += k * math.sin(f * 3.1)


act.animate(c.cam, update)
