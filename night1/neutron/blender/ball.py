"""The star alone on nothing, for the drawn scenes: one square picture, the ball fills it to the edge."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from citylib import *
sc, C = setup("EEVEE", samples=64, exposure=.25, transparent=True, size=(1400, 1400)); v, f = ico(7); fast_mesh("star", v, f, C, m := star_mat()).rotation_euler = (.3, .2, .4); gain(m, .95)
cam = camera(sc, (0, -5, 0), (0, 0, 0)); cam.data.type, cam.data.ortho_scale = "ORTHO", 2.004
animate(lambda f: None, 1)
