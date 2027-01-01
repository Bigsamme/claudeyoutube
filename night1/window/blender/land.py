"""The same window, nobody in front of it: the shock wave arrives on the word 'lands' and the panes fly into the room."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roomlib import *

act = Act("night1/window", "land", {"facade_windows": Hold((0, 0, 1.85), 3.8, az=-4, up=-1, fov=50), "room_window": Hold((0, 0, 1.85), 3.2, az=-3, up=-1, fov=52)})
r = Room(person=False); r.shards(); hit = cue("land", "lands") + 1


def update(f):
    t = (f - hit) / 30; r.meteor(.97, 0); r.fill.data.energy = 60 + 40 * (math.exp(-t * 6) if t > 0 else 0); r.sun.data.energy = 0; r.blast(t); r.pose_curtains(f, t)
    if t >= 0: k = math.exp(-t * 4.5); r.cam.location.x += .05 * k * math.sin(f * 2.7); r.cam.location.z += .06 * k * math.sin(f * 3.4 + 1); r.cam.rotation_euler.rotate_axis("Z", .03 * k * math.sin(f * 2.2))


act.animate(r.cam, update)
