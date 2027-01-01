"""The whole city, lit; then into the basement."""
import os, sys; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from city import *
a = act("hook"); s = City()
def update(f): s.light(f + 700, lambda k, x: 1); s.crowd(f + 700); s.swing(.06 * math.sin(f * .12))
a.animate(s.cam, update)
