"""Stills for the thumbnail: SHOT=rig (the tower over the hole) or SHOT=eye (barges round the eye from above)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lakelib import *

w = world(exposure=.95, power=7.5, sun=(-.80, -.12, .40), k=520, fog="#1A3342", top="#10283A", mid="#31566B", ambient=1.5); M = mats(w); lk = Lake(w, foam="#FFF6E4"); rg = DrillRig(w, M); bt, _ = boat(w, M); eye = os.environ.get("SHOT") == "eye"
B = [barge(w, M, i) for i in range(6)]


def update(f):
    lk.set(0, 34, 44, 44, 0, 3.4, .95, (16, 46, 0 if eye else .6)); x, y = 16, 46
    rg.root.location = (x, y, float(lk.h(x, y)) - 1.0); rg.root.rotation_euler = (.16, -.46, .1)
    for b, (r, a) in zip(B, ((62, 200), (84, 250), (74, 320), (104, 20), (120, 285), (100, 150))): a = math.radians(a); r = r if eye else r + 400; lk.ride(b, r * math.cos(a), r * math.sin(a), a + 1.9, .3, 12)
    lk.ride(bt, -44, 4, 3.4, 0, 3)
    cam, look = ((-10, -150, 150), (0, 6, -6)) if eye else ((-24, -84, 62), (1, 28, 6)); w.cam.location = cam; aim(w.cam, look); w.cam.data.angle_y = math.radians(50 if eye else 52)
    if eye: rg.root.location.z = -300


animate(update, 1)
