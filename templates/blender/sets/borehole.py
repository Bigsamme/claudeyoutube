"""A borehole or mine shaft, cut open: worked example of lookdev.py (Kola, make(), everest(), HOLDS for rig.Act). Copy it into the film's blender/ folder, set FILM and the number of ".." to the project root. 1 unit = 1 km, true scale; only the hole itself is drawn as thick as the eye needs (it is 23 cm wide)."""
import os, sys; R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), *[".."] * 3)); sys.path[:0] = [os.path.join(R, "templates", "blender")]
from lookdev import *
from extras import box, merge, struts, bloom
from rig import Act, Hold
FILM, KM = "night1/SLUG", 12.26
def make(scene, hot=False):
    sc, coll = setup(os.environ.get("ENGINE", "EEVEE"), int(os.environ.get("SPP", 20)), exposure=.25); use(); mat = "SC_HotRock"
    g = terrain(coll, 40, 12, 26, hills=.09, hill_size=1.6, ledges=.16, ledge_size=1.1, seed=5, points=300, material=mat); scatter(g, (.004, .022), 2600, 7, centre=(0, 0, 0), radius=1.6, sink=.004)
    for k, v in dict(Thickness=1.9, Grain=.5, Wobble=.3, Relief=.7, Seed=3.0).items(): setin(mat, k, v)
    bg = sc.world.node_tree.nodes["Background"]; t = sc.world.node_tree; r = t.nodes.new("ShaderNodeValToRGB"); m = t.nodes.new("ShaderNodeMapRange"); s = t.nodes.new("ShaderNodeSeparateXYZ"); c = t.nodes.new("ShaderNodeTexCoord")
    t.links.new(c.outputs["Generated"], s.inputs[0]); t.links.new(s.outputs[2], m.inputs[0]); m.inputs[1].default_value, m.inputs[2].default_value = 0, .5; t.links.new(m.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], bg.inputs[0])
    e = r.color_ramp.elements; e[0].color, e[1].color = (*lin("#E0A46A"), 1), (*lin("#26384F"), 1); x = e.new(.25); x.color = (*lin("#7C7E8E"), 1); bg.inputs[1].default_value = .75
    L = bpy.data.lights.new("sun", "SUN"); L.energy, L.angle, L.color = 3.4, .03, (1, .78, .55); so = bpy.data.objects.new("sun", L); so.rotation_euler = (1.0, .12, -.75); coll.objects.link(so)
    # the derrick, 64 m
    legs = []
    for a in range(8):
        z0, z1 = a * .008, (a + 1) * .008; w0, w1 = .009 * (1 - a / 9), .009 * (1 - (a + 1) / 9); q = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        for i in range(4): (x0, y0), (x1, y1) = q[i], q[(i + 1) % 4]; legs += [((x0 * w0, y0 * w0, z0), (x0 * w1, y0 * w1, z1)), ((x0 * w0, y0 * w0, z0), (x1 * w1, y1 * w1, z1)), ((x0 * w0, y0 * w0, z0), (x1 * w0, y1 * w0, z0))]
    for n, geo in (("tower", struts(legs, .0007)), ("hut", merge([box((0, 0, .006), (.034, .026, .012)), box((.034, .006, .004), (.03, .018, .008))]))):
        ob = mesh_obj(n, *geo, coll, bpy.data.materials["SC_WornMetal"], smooth=False); ob.location = (0, .05, .012); edges(ob)
    setin("SC_WornMetal", "Size", .01)
    hole = mesh_obj("hole", *cylinder(20), coll, bpy.data.materials["SC_Mark"]); bit = mesh_obj("bit", *ico(3), coll, bpy.data.materials["SC_Mark"]); gl = bpy.data.lights.new("bit", "POINT"); gl.color = (1, .6, .25); go = bpy.data.objects.new("bitlight", gl); coll.objects.link(go)
    cam = camera(sc, (0, -9, 0), (0, 0, 0), fov=46); bloom(sc, 1.2, 6)
    vs = np.array([v.co[:] for v in hole.data.vertices]); lo, hi = vs[:, 2].min(), vs[:, 2].max(); rad = np.abs(vs[:, 0]).max()
    def drill(depth, dist, power=1):
        w = .0024 * dist; hole.scale = (w / rad, w / rad, max(.001, depth) / (hi - lo)); hole.location = (0, -.12, .01 - depth - lo * max(.001, depth) / (hi - lo)); bit.scale = (w * 2.6,) * 3; bit.location = (0, -.14, -depth); go.location = (0, -.12 - dist * .1, -depth); gl.energy = 2.6 * power * dist ** 2; gl.shadow_soft_size = dist * .02
    return sc, coll, cam, drill
def everest(coll):
    """a plain pyramid with Everest's three faces and ridges, 8.85 km tall, on the level of the end of the hole"""
    rg = np.random.default_rng(4); n, rows = 72, 40; v, a = [], np.linspace(0, 2 * np.pi, n, endpoint=False); wob = [rg.uniform(0, 6.28) for _ in range(8)]
    for j in range(rows + 1):
        u = j / rows; r = 3.1 * (1 - u) ** 1.12 + .02; f = 1 + .20 * np.cos(3 * a + .4) + sum(.055 / (k + 1) ** .5 * np.sin((k + 5) * a + wob[k] + 5 * u) for k in range(8))
        v += [(r * f[i] * np.cos(a[i]), r * f[i] * np.sin(a[i]) * .28, 8.85 * u) for i in range(n)]
    fa = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows) for i in range(n)]; return mesh_obj("everest", v, fa, coll)
HOLDS = {"derrick": Hold((0, 0, .02), .55, az=0, up=4, fov=46), "hole_bottom": Hold((0, 0, -KM), 6.4, az=10, up=3, fov=46), "whole_hole": Hold((1.1, 0, -7.4), 24, az=-6, up=5, fov=46), "the_unknown": Hold((.4, 0, -20), 12, az=4, up=2, fov=46)}
