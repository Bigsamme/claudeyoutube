"""1927, eye level in the middle: bare trunks stand like poles around two small explorers. From UP on the camera looks up along them into the sky."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from taiga import *
UP = 74
w = Taiga(cold=True, R=30, step=.50, fat=1.25, fogk=17, exposure=.05, live=False, core=17, near=lambda x, y: ~((np.abs(x) < .42) & (y < 1.5) & (y > -8))); w.blast(99)
a, b = Explorer(w), Explorer(w, coat="#5D5A3E", pack="#B8472F")

def update(f):
    t = f / 30; w.T.set(t); k = f / 104; up = float(sst(UP, UP + 34, f))
    pose(w.cam, (.10 - .05 * k, -5.0 + .75 * k, .20 + .02 * k), (.02, 0, .70 + 9.0 * up ** 1.6), 60 + 4 * up)
    for e, x, y, s in ((a, -.13, -2.75, 0.0), (b, .17, -2.35, 1.7)):
        yy = y + .10 * t; e.pose((x, yy, float(ground_z(np.array([x]), np.array([yy]))[0])), 0.06, ph=5.2 * t + s)

animate(update, TOTAL(104))
