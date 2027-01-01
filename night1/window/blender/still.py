"""Pictures for the thumbnail: STILL=person (at the window, closer) or glass (the pane bursts)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roomlib import *
from kit import animate

w = os.environ.get("STILL", "person"); r = Room(person=True); H = Hold((-.1, -.25, 1.95), 2.75, az=4, up=-6, fov=50)


def update(f):
    from kit import aim
    loc = H.look + V3(math.sin(math.radians(H.az)) * H.dist, -math.cos(math.radians(H.az)) * H.dist, math.sin(math.radians(H.up)) * H.dist); r.cam.location = loc.tolist(); aim(r.cam, H.look.tolist()); r.cam.data.angle_y = math.radians(H.fov); r.meteor(.66, .62, 6, .34); r.halo.scale = (52,) * 3; r.warm.data.energy = 230


animate(update, 1)
