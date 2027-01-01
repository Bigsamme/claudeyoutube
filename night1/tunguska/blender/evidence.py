"""1927, one shot for a whole act: over the dead forest towards its middle, down to the middle itself, then to eye level between the trunks that still stand. The storyboard moves the camera (templates/blender/rig.py)."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from taiga import *
from rig import Act, Hold

act = Act("night1/tunguska", "evidence", {
    "flattened_area": Hold((0, -24, 0), 62, az=16, up=24, fov=50),
    "fallen_rows": Hold((0, -14, 0), 42, az=8, up=21, fov=50),
    "blast_center": Hold((0, 0, .2), 21, az=2, up=27, fov=50),
    "standing_trunks": Hold((0, 0, .82), 4.7, az=0, up=-1.5, fov=58)})
w = Taiga(cold=True, R=128, step=.92, fat=2.3, fogk=135, live=False, exposure=.05, look="AgX - High Contrast", near=lambda x, y: np.hypot(x, y) > 9); w.blast(99)
# the middle again with thin trunks, close enough together for eye level; a lane stays free for the camera and the explorers
m = Taiga.__new__(Taiga); m.__dict__.update({k: v for k, v in w.__dict__.items()}); m._trees(9.5, .55, 1.25, lambda x, y: (np.hypot(x, y) <= 9) & ~((np.abs(x) < .45) & (y < 1.2) & (y > -7)), False, 5); m.blast(99)
a, b = Explorer(w), Explorer(w, coat="#5D5A3E", pack="#B8472F")
LAST = act.total


def update(f):
    w.T.set(f / 30); t = (f - (LAST - 98)) / 30
    for e, x, y, s in ((a, -.16, -2.6, 0.0), (b, .19, -2.2, 1.7)):
        yy = y + .10 * t; e.pose((x, yy, float(ground_z(np.array([x]), np.array([yy]))[0])), 0.06, ph=5.2 * t + s)


act.animate(w.cam, update)
