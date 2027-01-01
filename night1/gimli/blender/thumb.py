"""Two stills for the thumbnail: 0 a boy on his bike, the silent jet huge behind him; 1 the jet in the sky from below in front."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jetlib import *
w = evening(-.15); w.cam = camera(w.sc, (0, 0, 2), (-10, 0, 2), 46); w.cam.data.clip_end = 9000
fd = Field(w, camp=False); jet = Jet(w, heads=False, lit=.6); jet.fold(0); k = Kid(w, fd.mats, "yellow", .95); k.ride(1.0)
g = np.arange(28) * TAU / 28; se = lambda q: np.sign(q) * abs(q) ** .75
mesh_obj("shirt", *loft([np.column_stack([x + d * se(np.cos(g)), wd * se(np.sin(g)), np.full(28, z)]) for x, z, wd, d in ((-.21, .86, .13, .1), (-.2, .92, .175, .125), (-.14, 1.08, .185, .13), (-.07, 1.24, .205, .13), (-.02, 1.36, .215, .12), (.0, 1.42, .17, .09), (.02, 1.46, .07, .06))]), w.c, fd.mats["yellow"], True, k.root)
for o in fd.root.children:
    if o.name.startswith("rail"): o.hide_render = True


def update(f):
    if f == 0: k.root.location = (-16, .1, .02); k.root.rotation_euler = (.05, 0, math.pi - .28); jet.root.location = (-112, 0, 9.0); jet.root.rotation_euler = (-.13, -.02, 0); w.cam.location = (-4.5, -.6, .62); aim(w.cam, (-16, .0, 2.45)); w.cam.data.angle_y = math.radians(27)
    else: jet.root.location = (-150, 0, 30); jet.root.rotation_euler = (-.16, 0, 0); k.root.location = (0, 80, 0); w.cam.location = (-45, -9, 14); aim(w.cam, (-150, 0, 38)); w.cam.data.angle_y = math.radians(38)


animate(update, 2)
