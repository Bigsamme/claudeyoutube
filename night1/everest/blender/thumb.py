"""Stills for the thumbnail: the mountain large over the black trench (hang), and drowned under a ship (drown)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from everlib import *
w = World(); sc = w.sc; sc.eevee.taa_render_samples = 64; sc.render.image_settings.file_format = "PNG"
def shot(name, base, look, dist, up, expo, ship=1):
    w.pose(base, 40); h = Hold(look, dist, 0, up, 40); v = h.v; from rig import axes; loc = v[:3] + axes(v)[2] * dist
    w.ship.scale = (ship,) * 3; w.cam.location = loc.tolist(); aim(w.cam, look); w.cam.data.angle_y = math.radians(40); sc.view_settings.exposure = expo; sc.render.filepath = os.path.join(R, "night1/everest", f"thumb_{name}.png"); bpy.ops.render.render(write_still=True)
shot("hang", 1.3, (0, 0, 1.2), 35, 4, .75)
shot("drown", DEEP, (0, 0, -3.6), 26, 3, 1.0, 1)
