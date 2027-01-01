"""Two cut-out stills of the mountain's top, straight from the front (orthographic): peak_deep (as it lies in the trench) and peak_day. 6.0 x 3.6 km, summit 0.3 km under the upper edge."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from everlib import *
w = World(); sc = w.sc; r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = 4000, 2400, 100; r.film_transparent = True; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"
for name, base in (("peak_deep", DEEP), ("peak_day", 30.0)):
    w.pose(base, 0, fall=False); s = w.cam.data; s.type = "ORTHO"; s.sensor_fit = "HORIZONTAL"; s.ortho_scale = 6.0; s.shift_y = 0
    for o in sc.objects:
        if o.type == "MESH" and o.name != "everest": o.hide_render = True
    z = base + TOP + .3 - 1.8; w.cam.location = (0, -40, z); aim(w.cam, (0, 0, z)); r.filepath = os.path.join(R, "night1/everest/public", name + ".png"); bpy.ops.render.render(write_still=True)
