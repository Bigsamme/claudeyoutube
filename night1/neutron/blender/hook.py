"""The first picture: a neutron star as wide as Manhattan is long, hanging over the lit city; then down under it."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from citylib import *
act = Act("night1/neutron", "hook", HOLDS); c = City()
a, z = MID[:2] - 10.8 * np.array((.42, .907)), MID[:2] + 10.8 * np.array((.42, .907)); act.points.update(south=[*a, 0], north=[*z, 0], ball=[*MID[:2], STAR])
act.animate(c.cam, lambda f: c.put(STAR, 1 + .03 * math.sin(f * .21), f * .0012))
