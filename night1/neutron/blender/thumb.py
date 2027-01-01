"""Pictures for the thumbnail: STILL=skyline (from the harbour, the whole ball over the island) or wide (the first picture, brighter lights)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from citylib import *
w = os.environ.get("STILL", "skyline"); c = City(samples=64); H = Hold.seen((-14.5, -30, 7.5), (*MID[:2], 14.9), fov=70) if w == "skyline" else Hold((*MID[:2], STAR + 1), 56, az=AZ, up=UP, fov=FOV)
def update(f):
    v = H.v; from_ = H.look + __import__("rig").axes(v)[2] * H.dist; c.cam.location = from_.tolist(); aim(c.cam, H.look.tolist()); c.cam.data.angle_y = math.radians(H.fov); c.cam.data.shift_y = .03 if w == "skyline" else .05; c.put(STAR, 1.1, .3)
    for m in bpy.data.materials:
        if m.name.startswith("land"): pass
animate(update, 1)
