"""Thumbnail picture: the farmer's back, very near, against the one-day-old cone at dusk. Same set as hook.py, same true heights, evening light."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fieldlib import *
free = lambda x, y: (np.abs(x) > 1.2 + .36 * (y + 35)) | (y > 13) | ((np.abs(x) < .30 + .02 * (y + 36)) & (y < -30))
w = Field(size=38, step=(.125, .09), free=free, fogk=900, ground=lambda x, y: hills(x, y), sun=(-.85, -.12, .24), haze="#5A3A44", exposure=.1); w.gz = lambda x, y: 0 * x
for n in w.sc.world.node_tree.nodes:
    if n.type == "VALTORGB":
        for q, c in zip(n.color_ramp.elements, ["#FF9A4A", "#B4544E", "#2C2F55", "#0B1230"]): q.color = (*lin(c), 1)
    if n.type == "BACKGROUND" and abs(n.inputs[1].default_value - .55) < 1e-3: n.inputs[0].default_value = (*lin("#5C6FA8"), 1); n.inputs[1].default_value = .45
w.sun.data.energy, w.sun.data.color = 3.6, lin("#FF9A5A")
H = Clock(); H.set(2.4); cone = Cone(w, cinder(w, H)); cone.set(5.0); w.A.set(17); w.stalks(lambda x, y: 0 * x, lambda x, y: sst(9.9, 10.6, np.hypot(x, y)))
plume, sparks, man = Plume(w), Sparks(w), Farmer(w)
glow = bpy.data.lights.new("glow", "POINT"); glow.energy, glow.color, glow.shadow_soft_size = 6000, lin("#FF7A28"), 2.0; g = link(bpy.data.objects.new("glow", glow), w.C); g.location = (0, -2.5, 6.4)
import math
from mathutils import Vector
w.cam.location = (.02, -36, .20); w.cam.rotation_euler = (Vector((0, 0, 3.1)) - w.cam.location).to_track_quat("-Z", "Y").to_euler(); w.cam.data.angle = math.radians(34)
plume.set(9, 3.7, 1.6, 9.0, .97, w.cam, rate=.075); sparks.set(9, 3.7, 6.5, 1.0); man.pose((-.02, -34.62, 0), .12, still=1); w.T.set(9)
bpy.context.view_layer.update(); w.sc.render.image_settings.file_format = "PNG"; w.sc.render.filepath = os.environ["OUT"]; bpy.ops.render.render(write_still=True)
