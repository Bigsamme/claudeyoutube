"""The first picture: a person at the window, the fireball draws its trail over the city."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roomlib import *

act = Act("night1/window", "hook", {"window_person": NEAR})
r = Room()


def update(f):
    t = f / 30; r.meteor(H0 + .052 * t, 1.0 + .06 * math.sin(f * 1.9) + .05 * math.sin(f * .83)); r.pose_curtains(f, -1); r.man.rotation_euler = (.012 * math.sin(t * 1.5), .008 * math.sin(t * 1.1), 0)


act.animate(r.cam, update)
