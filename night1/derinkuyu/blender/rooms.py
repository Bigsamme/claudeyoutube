"""Life down there, room by room, then all of it"""
import os, sys; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from city import *
a = act("rooms"); s = City(); s.host(False)
def update(f): s.light(f, lambda k, x: 1); s.crowd(f); s.work(f)
a.animate(s.cam, update)
