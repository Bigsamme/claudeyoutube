"""02 film: macro glide over a running watch movement. Cycles, 600 frames, 90 ticks a minute. See kit.animate for OUT, FRAMES, SPP."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../templates/blender"))
from kit import *
from critters import smooth_loop

MARK = [set()]


def spun(at):
    """Put everything added since the last call on one turntable at (x, y)."""
    new = [o for o in bpy.data.objects if o not in MARK[0] and o.parent is None]
    e = link(bpy.data.objects.new("pivot", None), C)
    e.location = (*at, 0)
    bpy.context.view_layer.update()
    for o in new:
        o.parent, o.matrix_parent_inverse = e, e.matrix_world.inverted()
    MARK[0] = set(bpy.data.objects)
    return e


def mark():
    MARK[0] = set(bpy.data.objects)


sc, C = setup(samples=320, look="AgX - Medium High Contrast", exposure=0.2)
r = np.random.RandomState(1)
t = NT(sc.world.node_tree)
z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": (1.0, 0.72, 0.48, 1), "Strength": t.math("ADD", 0.10, t.math("MULTIPLY", t.math("MAXIMUM", z, 0.0), 0.35))}).outputs[0]})


def brushed(m, t, b, scale, amount):
    co = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": scale}).outputs[0]
    n = t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 1.0, "Detail": 3}).outputs[0]
    t.t.links.new(t.n("ShaderNodeBump", {"Height": n, "Strength": amount, "Distance": 0.02}).outputs[0], b.inputs["Normal"])


brass, tb, bb = pbr("brass", "#E0A94E", 0.24, 1.0)
# circular brushing: noise stretched round the wheel's own centre
xyz = tb.n("ShaderNodeSeparateXYZ", {0: tb.n("ShaderNodeTexCoord").outputs["Object"]})
rad = tb.math("SQRT", tb.math("ADD", tb.math("MULTIPLY", xyz.outputs[0], xyz.outputs[0]), tb.math("MULTIPLY", xyz.outputs[1], xyz.outputs[1])))
ns = tb.n("ShaderNodeTexNoise", {"Vector": tb.n("ShaderNodeCombineXYZ", {0: tb.math("MULTIPLY", rad, 34.0)}).outputs[0], "Scale": 1.0, "Detail": 3}).outputs[0]
tb.t.links.new(tb.n("ShaderNodeBump", {"Height": ns, "Strength": 0.22, "Distance": 0.02}).outputs[0], bb.inputs["Normal"])
rose, _, _ = pbr("rose", "#E39A78", 0.14, 1.0)
gold, _, _ = pbr("gold", "#F2BE5C", 0.10, 1.0)
steel, ts, bs = pbr("steel", "#C9CCD0", 0.16, 1.0)
polished, _, _ = pbr("polished", "#E4E6EA", 0.05, 1.0)
blued, _, _ = pbr("blued", "#1B3FA8", 0.13, 1.0)
slot, _, _ = pbr("slot", "#060A18", 0.5, 0.4)
ruby, _, _ = pbr("ruby", "#E0103E", 0.03, 0.0, Transmission_Weight=0.75, IOR=1.76, Emission_Color=(0.8, 0.01, 0.06, 1), Emission_Strength=0.10)
hole, _, _ = pbr("hole", "#1A0208", 0.3, 0.0)

# bridge metal: rhodium with Geneva stripes; sides and bevels stay mirror bright
bridge, tg, bg = pbr("bridge", "#D9D6D0", 0.20, 1.0)
x = tg.n("ShaderNodeSeparateXYZ", {0: tg.n("ShaderNodeMapping", {"Vector": tg.n("ShaderNodeTexCoord").outputs["Object"], "Rotation": (0, 0, 0.62)}).outputs[0]})
u = tg.math("FRACT", tg.math("MULTIPLY", x.outputs[0], 0.86))
arc = tg.n("ShaderNodeCombineXYZ", {0: tg.math("MULTIPLY", tg.math("ADD", x.outputs[1], tg.math("MULTIPLY", tg.math("POWER", tg.math("SUBTRACT", u, 0.5), 2.0), 1.6)), 26.0), 1: tg.math("FLOOR", tg.math("MULTIPLY", x.outputs[0], 0.86))}).outputs[0]
line = tg.n("ShaderNodeTexNoise", {"Vector": arc, "Scale": 1.0, "Detail": 2}).outputs[0]
up = tg.math("GREATER_THAN", tg.n("ShaderNodeSeparateXYZ", {0: tg.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[2], 0.97)
hgt = tg.math("MULTIPLY", tg.math("ADD", tg.math("MULTIPLY", u, 1.0), tg.math("MULTIPLY", line, 0.10)), up)
tg.t.links.new(tg.n("ShaderNodeBump", {"Height": hgt, "Strength": 0.55, "Distance": 0.16}).outputs[0], bg.inputs["Normal"])
tg.t.links.new(tg.math("ADD", 0.07, tg.math("MULTIPLY", up, 0.17)), bg.inputs["Roughness"])

# base plate: perlage, overlapping polished circles
base, tp, bp = pbr("base", "#CDA56B", 0.24, 1.0)
co = tp.n("ShaderNodeTexCoord").outputs["Object"]
hs = None
for off in ((0, 0), (0.5, 0.5)):
    q = tp.n("ShaderNodeVectorMath", {0: tp.n("ShaderNodeVectorMath", {0: co, 1: (1.25, 1.25, 0)}, operation="MULTIPLY").outputs[0], 1: (*off, 0)}, operation="ADD").outputs[0]
    c = tp.n("ShaderNodeVectorMath", {0: tp.n("ShaderNodeVectorMath", {0: q}, operation="FRACTION").outputs[0], 1: (0.5, 0.5, 0)}, operation="SUBTRACT").outputs[0]
    d = tp.n("ShaderNodeVectorMath", {0: tp.n("ShaderNodeVectorMath", {0: c, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]}, operation="LENGTH").outputs["Value"]
    h = tp.math("MULTIPLY", tp.math("ADD", 1.0, tp.math("MULTIPLY", tp.math("SINE", tp.math("MULTIPLY", d, 42.0)), 0.18)), tp.math("LESS_THAN", d, 0.47))
    h = tp.math("SUBTRACT", h, tp.math("MULTIPLY", d, 0.8))
    hs = h if hs is None else tp.math("MAXIMUM", hs, h)
tp.t.links.new(tp.n("ShaderNodeBump", {"Height": hs, "Strength": 0.5, "Distance": 0.05}).outputs[0], bp.inputs["Normal"])


def turned(profile, mat, at, n=72):
    v, f, _ = revolve(profile, n=n)
    ob = mesh_obj("turned", v, f, C, mat)
    ob.location = at
    md = ob.modifiers.new("split", "EDGE_SPLIT")
    md.split_angle = math.radians(35)
    return ob


def rod(at, z0, z1, rr, mat):
    return turned([(0.0001, z0), (rr, z0), (rr, z1 - 0.06), (rr - 0.06, z1), (0.0001, z1)], mat, (*at, 0), 32)


def jewel(at, z, rr=0.62, chaton=True):
    if chaton:
        turned([(rr, 0), (rr + 0.20, 0), (rr + 0.20, 0.10), (rr + 0.14, 0.15), (rr + 0.04, 0.15), (rr - 0.03, 0.06)], gold, (*at, z))
    turned([(0.10, -0.12), (rr, -0.12), (rr, 0.04), (rr - 0.07, 0.10), (0.34, 0.10), (0.20, 0.02), (0.10, 0.0)], ruby, (*at, z))
    turned([(0.0001, -0.10), (0.10, -0.10), (0.10, 0.05), (0.05, 0.09), (0.0001, 0.10)], polished, (*at, z), 24)


def screw(at, z, rr=0.55, rot=0.0):
    turned([(rr, -0.05), (rr + 0.12, -0.05), (rr + 0.12, 0.01), (rr, 0.02)], polished, (*at, z))
    a = np.linspace(0.13, math.pi - 0.13, 30) if rr else 0
    w = 0.09
    half = lambda s: np.array([(math.cos(q) * rr, s * max(math.sin(q) * rr, w)) for q in np.linspace(math.asin(w / rr), math.pi - math.asin(w / rr), 40)])
    for s in (1, -1):
        plate("screw", half(s)[::s], [], 0.24, 0.045, blued, C, z + 0.12, at, rot)
    rod(at, z - 0.02, z + 0.06, rr * 0.96, slot)


def wheel(at, z, rr, teeth, n, mat=brass, thick=0.22, rim=0.55, hub=0.62, bar=0.30, rot=0.0, tooth=0.26):
    plate("wheel", gear(teeth, rr, tooth), spokes(n, hub, rr - tooth - rim, bar), thick, 0.035, mat, C, z, at, rot)
    pin = gear(10, 0.50, 0.20)
    plate("pinion", pin, [], 0.9, 0.03, steel, C, z + 0.45, at, rot)
    turned([(0.0001, 0), (0.36, 0), (0.36, 0.10), (0.30, 0.15), (0.0001, 0.15)], polished, (*at, z + thick / 2), 40)
    rod(at, 0, z + 1.5, 0.13, polished)


loop = lambda pts, n=260: smooth_loop(pts, np.linspace(0, 1, n, endpoint=False))
plate("mainplate", ring(17, 200), [ring(0.8, at=(9, -9))], 1.0, 0.12, base, C, -0.5)
# recesses and rims on the plate
for at, rr in (((2.4, -4.0), 5.35), ((-3.9, 2.1), 4.4), ((5.4, 5.4), 4.2)):
    turned([(rr, 0), (rr + 0.16, 0), (rr + 0.16, 0.07), (rr, 0.07)], gold, (*at, 0), 160)

mark()
wheel((-3.9, 2.1), 1.05, 4.15, 72, 5, rot=0.2)
w_center = spun((-3.9, 2.1))
mark()
wheel((5.4, 5.4), 1.6, 4.0, 66, 5, rot=0.5)
w_third = spun((5.4, 5.4))
mark()
wheel((-0.9, 7.6), 0.8, 3.7, 60, 4, mat=rose, rot=0.1)
w_rose = spun((-0.9, 7.6))
mark()
wheel((-6.6, -4.4), 1.5, 2.9, 54, 4, rot=0.3, rim=0.4)
w_fourth = spun((-6.6, -4.4))
# escape wheel: 15 hooked teeth
esc = []
for i in range(15):
    a = i * TAU / 15
    for da, q in ((0.0, 1.30), (0.05, 1.34), (0.20, 1.95), (0.255, 2.0), (0.25, 1.88), (0.20, 1.34), (0.30, 1.30)):
        esc.append((math.cos(a + da) * q, math.sin(a + da) * q))
plate("escape", np.array(esc), spokes(4, 0.42, 1.05, 0.2), 0.18, 0.025, polished, C, 1.35, (-2.55, -2.35), 0.1)
rod((-2.55, -2.35), 0, 2.0, 0.12, polished)
w_escape = spun((-2.55, -2.35))

# balance wheel, its timing screws and the hairspring
BX, BZ = (2.4, -4.0), 2.55
mark()
turned([(3.72, -0.24), (4.22, -0.24), (4.28, -0.18), (4.28, 0.18), (4.22, 0.24), (3.72, 0.24), (3.67, 0.18), (3.67, -0.18)], gold, (*BX, BZ), 220)
arm = np.concatenate([ring(0.62, 40)])
for k in range(3):
    a = 0.55 + k * TAU / 3
    q = np.array([(0.3, -0.20), (2.2, -0.13), (3.8, -0.24), (3.8, 0.24), (2.2, 0.13), (0.3, 0.20)])
    plate("arm", q, [], 0.20, 0.04, gold, C, BZ, BX, a)
turned([(0.0001, -0.2), (0.62, -0.2), (0.62, 0.16), (0.52, 0.24), (0.0001, 0.24)], gold, (*BX, BZ))
for k in range(18):
    a = 0.2 + k * TAU / 18
    v, f, _ = revolve([(0.0001, 0), (0.14, 0), (0.14, 0.10), (0.24, 0.12), (0.24, 0.38), (0.19, 0.44), (0.0001, 0.44)], n=28)
    o = mesh_obj("timing", v, f, C, blued if k % 6 == 0 else gold)
    o.matrix_world = Matrix.Translation((BX[0] + math.cos(a) * 4.26, BX[1] + math.sin(a) * 4.26, BZ)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "Y")
    o.modifiers.new("s", "EDGE_SPLIT").split_angle = math.radians(35)
w_balance = spun(BX)
cu = bpy.data.curves.new("hairspring", "CURVE")
cu.dimensions = "3D"
prof = bpy.data.curves.new("ribbon", "CURVE")
prof.dimensions = "2D"
s = prof.splines.new("POLY")
s.points.add(3)
for p_, c_ in zip(s.points, ((-0.022, -0.10), (0.022, -0.10), (0.022, 0.10), (-0.022, 0.10))):
    p_.co = (*c_, 0, 1)
s.use_cyclic_u = True
cu.bevel_mode, cu.bevel_object = "OBJECT", link(bpy.data.objects.new("ribbon", prof), C)
a = np.linspace(0, TAU * 11, 1300)
rr = 0.62 + (2.75 - 0.62) * (a / a[-1])
s = cu.splines.new("POLY")
s.points.add(len(a) - 1)
s.points.foreach_set("co", np.column_stack([np.cos(a) * rr + BX[0], np.sin(a) * rr + BX[1], np.full(len(a), BZ + 0.52), np.ones(len(a))]).astype(np.float32).ravel())
cu.materials.append(blued)
link(bpy.data.objects.new("hairspring", cu), C)
spring_pts = s
mark()
rod(BX, 0, 4.6, 0.15, polished)
turned([(0.16, BZ + 0.38), (0.55, BZ + 0.38), (0.55, BZ + 0.66), (0.48, BZ + 0.72), (0.16, BZ + 0.72)], polished, (*BX, 0))
w_collet = spun(BX)

# bridges
Z = 3.05
big = loop([(-9.5, 12.5), (-1, 13.8), (8, 12), (11, 6.5), (9.2, 2.6), (5.6, 2.3), (3.6, 4.2), (1.0, 3.6), (-0.9, 1.2), (-3.6, -0.5), (-7.2, 0.6), (-10, 5)])
win = [loop([(-6.4, 4.7), (-3.8, 6.0), (-0.9, 5.4), (-1.6, 3.5), (-4.2, 2.8), (-6.4, 3.4)], 120), loop([(2.6, 7.6), (4.9, 9.2), (8.2, 8.2), (8.9, 5.9), (7.2, 5.9), (4.9, 6.1)], 120)]
at_j, at_s = [(-3.9, 1.5), (5.6, 4.4), (0.6, 7.4)], [(-7.4, 2.6), (1.6, 5.0), (8.9, 4.6), (-1.6, 10.2)]
plate("bridge", big, win + [ring(0.80, at=q) for q in at_j] + [ring(0.66, at=q) for q in at_s], 0.95, 0.13, bridge, C, Z)
# balance cock: a sweeping arm from the right edge to the balance axis
cock = loop([(1.35, -3.6), (1.7, -4.8), (2.7, -5.15), (4.4, -4.6), (6.6, -4.9), (9.4, -7.2), (12, -6.4), (12.4, -2.8), (9.6, -1.4), (6.8, -2.4), (4.5, -3.2), (2.5, -2.95)])
cs = [(9.2, -4.0)]
plate("cock", cock, [ring(0.80, at=BX)] + [ring(0.66, at=q) for q in cs], 0.62, 0.12, bridge, C, 4.35)
left = loop([(-11, -1.2), (-7.4, -1.8), (-5.2, -3.4), (-5.4, -5.6), (-7.6, -6.6), (-12, -6.0)])
plate("left", left, [ring(0.80, at=(-6.6, -4.4)), ring(0.66, at=(-9.0, -3.6))], 0.8, 0.13, bridge, C, Z - 0.1)
esc_b = loop([(-3.4, -2.9), (-2.9, -1.4), (-1.9, -1.6), (-1.8, -3.0), (-2.6, -5.8), (-3.2, -8.4), (-4.9, -8.6), (-5.0, -6.8), (-3.9, -5.2)])
plate("escbridge", esc_b, [ring(0.55, at=(-2.55, -2.35)), ring(0.60, at=(-4.1, -7.6))], 0.44, 0.10, bridge, C, 1.93)
for q in at_j:
    jewel(q, Z + 0.43)
for i, q in enumerate(at_s):
    screw(q, Z + 0.40, rot=0.4 + i * 1.1)
jewel(BX, 4.62)
screw(cs[0], 4.62, rot=0.9)
jewel((-6.6, -4.4), Z + 0.27)
screw((-9.0, -3.6), Z + 0.25, rot=0.2)
jewel((-2.55, -2.35), 2.13, 0.46, chaton=False)
screw((-4.1, -7.6), 2.10, 0.46, rot=1.9)
top = softbox(sc, (-9, 7, 15), (0, 0, 2), 9, 1500, "#FFE2BC", 14)
key = softbox(sc, (13, 4, 9), (1, -3, 2), 2.2, 620, "#FFD0A0", 14)
softbox(sc, (-13, -10, 5), (0, -3, 2), 3, 260, "#BFD6FF", 9)
softbox(sc, (3, 22, 7), (1, 0, 2), 16, 800, "#FFC489", 5)
F1 = (BX[0] - 0.3, BX[1] - 0.6, 4.7)
cam = camera(sc, (-5.2, -16.5, 19.5), (0.35, -1.0, 2.3), fov=39, fstop=0.085, focus=F1, roll=-7)

# ---- motion: the balance swings once every 40 frames; each pass through the middle lets the train step
BEAT, AMP = 40, 1.15
swing = lambda f: AMP * math.sin(TAU * (f - 599) / BEAT)


def steps(f):
    """Ticks so far, each one a quick jump with a tiny recoil."""
    q = (f - 599) / (BEAT / 2) + 40
    n_, u = math.floor(q), q - math.floor(q)
    u = min(1, u / 0.22)
    return n_ + 1 - (1 - u) ** 3 * (1 + 1.6 * u)


GEARS = [(w_escape, -TAU / 30), (w_fourth, math.radians(4.4)), (w_center, -math.radians(2.6)), (w_third, math.radians(2.0)), (w_rose, math.radians(2.2))]
for f in range(-1, 602):  # real keyframes, so motion blur sees them
    for o in (w_balance, w_collet):
        o.rotation_euler.z = swing(f)
        o.keyframe_insert("rotation_euler", index=2, frame=f)
    for o, a_ in GEARS:
        o.rotation_euler.z = a_ * (steps(f) - 40)
        o.keyframe_insert("rotation_euler", index=2, frame=f)
sc.render.use_motion_blur, sc.render.motion_blur_shutter = True, 0.45
sa = np.linspace(0, TAU * 11, 1300)


def update(f):
    k = sa / sa[-1]
    th = sa + swing(f) * (1 - k)
    q = 0.62 + (2.75 - 0.62) * k * (1 - 0.035 * swing(f) * np.sin(k * math.pi))
    spring_pts.points.foreach_set("co", np.column_stack([np.cos(th) * q + BX[0], np.sin(th) * q + BX[1], np.full(1300, BZ + 0.52), np.ones(1300)]).astype(np.float32).ravel())
    spring_pts.id_data.update_tag()
    # glide: rubies on the bridge, down over the train, home on the balance
    cam.location = path({0: (-9.5, -5.0, 11.0), 200: (-8.6, -10.5, 12.0), 400: (-3.0, -15.0, 13.5), 599: (-5.2, -16.5, 19.5)}, f)
    aim(cam, Vector(path({0: (-1.6, 3.4, 3.0), 200: (-2.6, 0.0, 2.4), 400: (1.2, -4.0, 2.8), 599: (0.35, -1.0, 2.3)}, f)))
    cam.rotation_euler.rotate_axis("Z", math.radians(path({0: 5, 200: 0, 400: -4, 599: -7}, f)))
    cam.data.angle_y = math.radians(path({0: 30, 400: 33, 599: 39}, f))
    refocus(cam, path({0: (-3.9, 1.5, 3.6), 120: (-3.9, 1.5, 3.6), 230: (-2.55, -2.35, 2.2), 330: (-2.55, -2.35, 2.2), 420: F1, 599: F1}, f))
    top.location = path({0: (-13, 2, 14), 300: (-4, 9, 15), 599: (-9, 7, 15)}, f)  # light slides over the stripes
    aim(top, (0, 0, 2))


animate(update)
