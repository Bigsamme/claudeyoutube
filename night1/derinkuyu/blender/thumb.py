"""Two pictures for the thumbnail: IDEA=a the man, the wall and who is behind it; IDEA=b the house and what is under it"""
import os, sys; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from city import *
s = City(64); s.light(40, lambda k, x: 1); s.crowd(40)
for o, e in s.keys: o.data.energy = e * .55
for i, x in enumerate((-2.4, -1.2, .1, 1.3)):
    for me in s.me[(i * 2 + 1) % 6]: o = link(bpy.data.objects.new("t", me), s.c); o.location = (x, 1.2 + .5 * (i % 2), floor(1)); o.rotation_euler = (0, 0, 1.3); o.scale = (1.05,) * 3 if i != 2 else (.65,) * 3
L = bpy.data.lights.new("x", "POINT"); L.energy, L.color, L.use_shadow = 420, lin("#FFA648"), False; link(bpy.data.objects.new("x", L), s.c).location = (-.5, .6, floor(1) + 2.0)
h = {"a": Hold((2.1, 1.2, -3.1), 21, az=3, up=3, fov=30), "b": Hold((5.5, 0, -14), 92, az=-6, up=3, fov=30)}
for k in "ab":
    v = h[k].v; from_ = v[:3] + __import__("rig").axes(v)[2] * h[k].dist; s.cam.location = from_.tolist(); aim(s.cam, v[:3].tolist()); s.cam.data.sensor_fit, s.cam.data.angle_y, s.cam.data.shift_y = "VERTICAL", math.radians(h[k].fov), -.07
    s.sc.render.filepath = os.path.join(R, "night1/derinkuyu", f"thumb_{k}.png"); bpy.ops.render.render(write_still=True)
