"""04 film: a closed turbofan opens up, spins and breathes. EEVEE, 600 frames. Writes label anchors per frame to showcase/src/engineTrack.json.
Env as kit.animate; TRACK=1 only writes the anchors."""
import json, os, sys
ROOT_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT_, "../../templates/blender"))
from kit import *

sc, C = setup("EEVEE", samples=64, look="AgX - Medium High Contrast", exposure=0.55)
r = np.random.RandomState(2)
t = NT(sc.world.node_tree)
g = t.n("ShaderNodeTexCoord")
wy = t.n("ShaderNodeSeparateXYZ", {0: g.outputs["Window"]}).outputs[1]
bgc = t.n("ShaderNodeMix", {"Factor": wy, "A": (*lin("#5C9FCB"), 1), "B": (*lin("#CDE8F7"), 1)}, data_type="RGBA").outputs["Result"]
d = t.n("ShaderNodeSeparateXYZ", {0: g.outputs["Generated"]})
pan = t.math("ADD", 0.35, t.math("ADD", t.math("MULTIPLY", t.math("SMOOTH_MAX", d.outputs[2], 0.0, 0.2), 0.9), t.math("MULTIPLY", t.math("POWER", t.math("ABSOLUTE", d.outputs[0]), 6.0), 1.6)))
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: t.n("ShaderNodeBackground", {"Color": (0.80, 0.90, 1.0, 1), "Strength": pan}).outputs[0], 2: t.n("ShaderNodeBackground", {"Color": bgc, "Strength": 1.7}).outputs[0]}).outputs[0]})

ti, _, _ = pbr("titanium", "#AEBBC6", 0.24, 1.0)
fanm, _, _ = pbr("fan", "#46586A", 0.22, 0.9)
steel, _, _ = pbr("steel", "#8F9AA5", 0.28, 1.0)
nickel, _, _ = pbr("nickel", "#B07A4E", 0.30, 1.0)
hot, _, _ = pbr("hot", "#8A4A2C", 0.36, 1.0, Emission_Color=(1.0, 0.16, 0.02, 1), Emission_Strength=0.25)
white, _, _ = pbr("nacelle", "#FFFFFF", 0.22, 0.0, Coat_Weight=0.6)
shell, _, _ = pbr("shell", "#C4CED6", 0.34, 0.8)
cut, _, _ = pbr("cut", "#F0503C", 0.45, 0.0)
liner, _, _ = pbr("liner", "#7F8B95", 0.42, 0.9)
lip, _, _ = pbr("lip", "#E8EDF1", 0.08, 1.0)
flame, _, _ = pbr("flame", "#FF8A2A", 0.6, 0.0, Emission_Color=(1.0, 0.30, 0.05, 1), Emission_Strength=9.0)
OPEN0, OPEN1 = math.radians(-172), math.radians(-28)  # wedge removed toward the viewer's left


SOLIDS, SPIN, ROTORS = [], [], []  # cutaway shells; turned parts; bladed discs


def solid(profile, mat, a0=OPEN1, a1=OPEN0 + TAU, n=150, name="part"):
    v, f, caps = revolve(profile, a0, a1, n)
    o = mesh_obj(name, v, f, C, mat)
    if caps:  # painted section faces, as on museum cutaways
        SOLIDS.append((o, np.array(profile, float), n))
        o.data.materials.append(cut)
        for q in o.data.polygons[-2:]:
            q.material_index, q.use_smooth = 1, False
    o.modifiers.new("s", "EDGE_SPLIT").split_angle = math.radians(32)
    if a1 - a0 >= TAU - 1e-6:
        SPIN.append(o)
    return o


full = lambda p, m: solid(p, m, 0, TAU, 128)


def curve2(pts, n=40):
    """Smooth open curve through (r, z) points."""
    p = np.array(pts, float)
    s = np.linspace(0, len(p) - 1, n)
    i = np.minimum(s.astype(int), len(p) - 2)
    u = (s - i)[:, None]
    g_ = np.gradient(p, axis=0)
    return (2 * u ** 3 - 3 * u ** 2 + 1) * p[i] + (u ** 3 - 2 * u ** 2 + u) * g_[i] + (3 * u ** 2 - 2 * u ** 3) * p[i + 1] + (u ** 3 - u ** 2) * g_[i + 1]


def wall(pts, th, mat, out=1, **k):
    c = curve2(pts)
    n = np.gradient(c, axis=0)
    n = np.column_stack([-n[:, 1], n[:, 0]]) / np.linalg.norm(n, axis=1)[:, None]
    n *= np.sign(n[:, :1].mean()) * out
    return solid(np.concatenate([c, (c + n * th)[::-1]]), mat, **k)


def blades(z, r0, r1, chord, count, tw0, tw1, mat, th=0.07, sweep=0.0, skip=False, phase=0.0, bulge=0.0):
    """Twisted, cambered blades around +Z. tw: angle from axial, degrees, hub to tip."""
    V, F_, n0 = [], [], 0
    u = np.linspace(0, TAU, 16, endpoint=False)
    for b in range(count):
        a = phase + b * TAU / count
        if skip and OPEN0 - 0.02 < ((a + math.pi) % TAU) - math.pi < OPEN1 + 0.02:
            continue
        rings = []
        for s in np.linspace(0, 1, 12):
            c = chord * (1 + bulge * math.sin(s * math.pi * 0.8)) * (1 - 0.12 * s ** 6)
            x = np.cos(u) * c / 2
            y = np.sin(u) * th * c * (1 - 0.35 * s) * (1.1 + 0.6 * np.cos(u)) + 0.12 * c * (1 - (2 * x / c) ** 2)
            w = math.radians(tw0 + (tw1 - tw0) * s)
            ax, ta = x * math.cos(w) + y * math.sin(w), x * math.sin(w) - y * math.cos(w)
            rr = r0 + (r1 - r0) * s
            q = a + ta / rr + 0.0 * s
            rings.append(np.column_stack([np.cos(q) * rr, np.sin(q) * rr, z + ax + sweep * math.sin(s * math.pi) - 0.4 * sweep * s ** 3]))
        v, f = loft(rings)
        V.append(v)
        F_ += [tuple(i + n0 for i in q) for q in f]
        n0 += len(v)
    o = mesh_obj("blades", np.concatenate(V), F_, C, mat)
    if not skip:
        ROTORS.append((o, z))
    return o


# spinner with its white spiral
full([(0.0001, 5.05), *curve2([(0.02, 5.05), (0.28, 4.85), (0.62, 4.35), (0.86, 3.75), (0.92, 3.2)], 30).tolist(), (0.0001, 3.2)], fanm)
cu = bpy.data.curves.new("spiral", "CURVE")
cu.dimensions, cu.bevel_depth = "3D", 0.045
sp = cu.splines.new("NURBS")
cc = curve2([(0.02, 5.05), (0.28, 4.85), (0.62, 4.35), (0.86, 3.75), (0.92, 3.2)], 60)
q = [(cc[i][0] * 1.0 * math.cos(-2.4 + i * 0.13), cc[i][0] * math.sin(-2.4 + i * 0.13), cc[i][1]) for i in range(4, 46)]
sp.points.add(len(q) - 1)
for a_, b_ in zip(sp.points, q):
    a_.co = (*b_, 1)
cu.materials.append(white)
spiral = link(bpy.data.objects.new("spiral", cu), C)

blades(3.55, 0.90, 3.02, 0.95, 20, 22, 62, fanm, th=0.045, sweep=0.18, bulge=0.45)
full([(0.0001, 3.2), (0.92, 3.2), (0.95, 2.5), (0.98, 1.6), (0.62, 1.35), (0.0001, 1.35)], steel)
# nacelle, lip, fan case
nac = np.concatenate([curve2([(3.10, 4.55), (3.16, 4.95), (3.36, 5.08), (3.60, 4.85), (3.82, 4.0), (3.90, 2.4), (3.72, 0.4), (3.30, -1.6)], 60), curve2([(3.24, -1.6), (3.30, -0.4), (3.22, 1.2), (3.10, 2.6), (3.09, 3.6), (3.10, 4.55)], 40)])
solid(nac, white)
wall([(3.085, 4.5), (3.15, 4.93), (3.36, 5.10), (3.62, 4.86)], 0.012, lip)
wall([(3.08, 4.3), (3.075, 3.4), (3.09, 2.7)], 0.05, liner)
# core cowl and splitter, bypass guide vanes
wall([(1.62, 2.75), (1.78, 2.3), (1.92, 1.2), (1.98, -0.4), (1.92, -2.0), (1.72, -3.6), (1.52, -4.35)], 0.07, shell)
blades(1.85, 1.86, 3.13, 0.62, 34, -14, -8, ti, th=0.06, skip=True)
# booster
for i in range(3):
    blades(2.45 - i * 0.42, 0.97 - i * 0.02, 1.56 - 0.05 * i, 0.20, 46, 48, 58, ti)
    blades(2.24 - i * 0.42, 0.97 - i * 0.02, 1.56 - 0.05 * i, 0.16, 50, -30, -24, steel, skip=True)
wall([(1.58, 2.72), (1.58, 2.3), (1.50, 1.5), (1.32, 1.05)], 0.06, shell)
# high pressure compressor: nine stages, blades shrinking as the air is squeezed
full([(0.0001, 1.2), (0.70, 1.2), (0.80, 0.4), (0.93, -0.65), (0.90, -0.95), (0.0001, -0.95)], steel)
for i in range(9):
    k = i / 8
    h, tp = 0.70 + 0.235 * k ** 0.8, 1.27 - 0.13 * k
    blades(1.08 - 0.205 * i, h, tp, 0.125, 54 + 4 * i, 52, 60, ti if i < 5 else nickel, th=0.08)
    blades(0.98 - 0.205 * i, h, tp, 0.095, 58 + 4 * i, -34, -28, steel, th=0.08, skip=True)
    full([(tp * 0 + h - 0.03, 1.16 - 0.205 * i), (h + 0.012, 1.16 - 0.205 * i), (h + 0.012, 1.02 - 0.205 * i), (h - 0.03, 1.02 - 0.205 * i)], ti)
wall([(1.30, 1.15), (1.24, 0.4), (1.17, -0.7)], 0.07, shell)
# combustor: liner, flame, fuel nozzles
wall([(1.17, -0.75), (1.46, -1.0), (1.56, -1.4), (1.46, -1.95), (1.36, -2.15)], 0.05, nickel)
wall([(0.90, -0.95), (0.84, -1.3), (0.86, -1.8), (0.98, -2.15)], 0.05, nickel, out=-1)
solid(np.concatenate([curve2([(1.12, -1.12), (1.36, -1.25), (1.38, -1.6), (1.28, -2.0)], 24), curve2([(1.04, -2.0), (0.98, -1.6), (1.00, -1.25), (1.12, -1.12)], 24)]), flame, name="flame")
for b in range(20):
    a = b * TAU / 20
    if OPEN0 < ((a + math.pi) % TAU) - math.pi < OPEN1:
        continue
    v, f = cylinder(16)
    o = mesh_obj("nozzle", [(p[0] * 0.05, p[2] * 0.05, p[1] * 0.42) for p in v], f, C, lip)
    o.location, o.rotation_euler = (math.cos(a) * 1.22, math.sin(a) * 1.22, -0.98), (0, 0.5, a)
# turbines
full([(0.0001, -2.1), (0.94, -2.1), (0.92, -2.6), (0.86, -3.2), (0.80, -4.05), (0.0001, -4.05)], steel)
for i, (z, h, tp, m_) in enumerate([(-2.35, .95, 1.34, hot), (-2.72, .93, 1.40, hot), (-3.05, .90, 1.46, hot), (-3.34, .87, 1.52, nickel), (-3.63, .84, 1.55, nickel), (-3.92, .82, 1.54, nickel)]):
    blades(z, h, tp, 0.21, 56, 40, 56, m_, th=0.10)
    blades(z + 0.17, h, tp, 0.14, 48, -34, -28, hot if i < 2 else nickel, th=0.09, skip=True)
wall([(1.37, -2.15), (1.46, -2.8), (1.57, -3.5), (1.56, -4.1), (1.40, -4.7)], 0.06, nickel)
full([(0.0001, -4.05), (0.80, -4.05), *curve2([(0.80, -4.15), (0.72, -4.6), (0.42, -5.3), (0.06, -5.9)], 24).tolist(), (0.0001, -5.92)], nickel)
v, f = cylinder(48)
mesh_obj("shaft", [(p[0] * 0.26, p[2] * 0.26, p[1] * 5.4 - 1.2) for p in v], f, C, lip)

# air: streaks through the bypass duct (cool) and the core (heating up)
def path_air(kind, s):
    if kind == "by":
        return np.interp(s, [0, .22, .42, .7, 1], [2.45, 2.55, 2.60, 2.62, 2.75]), np.interp(s, [0, 1], [6.3, -5.6])
    return np.interp(s, [0, .22, .33, .45, .58, .66, .82, 1], [1.55, 1.30, 1.27, 1.12, 1.05, 1.20, 1.18, 1.10]), np.interp(s, [0, 1], [6.3, -6.6])


HEAT = [(0, "#1583E0"), (.38, "#2F9BEA"), (.52, "#8A6FD0"), (.60, "#FF7A1A"), (.70, "#FF5A14"), (.86, "#F2542D"), (1, "#F58A5C")]
mats = {}
def arrow(kind, ang, off, s0, s1, key, w, heads):
    if key not in mats:
        mats[key] = pbr("air" + key, key, 0.5, 0.0, Emission_Color=(*lin(key), 1), Emission_Strength=0.8)[0]
    s = np.linspace(s0, s1, 60)
    rr, zz = path_air(kind, s)
    P = np.column_stack([np.cos(ang) * (rr + off), np.sin(ang) * (rr + off), zz])
    cu = bpy.data.curves.new("air", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", w, 3
    sp = cu.splines.new("NURBS")
    sp.points.add(len(P) - 1)
    for j, p_ in enumerate(sp.points):
        p_.co, p_.radius = (*P[j], 1), 1  # blunt tail: a tapered one reads as an arrow pointing back up
    sp.use_endpoint_u, cu.use_fill_caps = True, True
    cu.materials.append(mats[key])
    link(bpy.data.objects.new("air", cu), C).visible_shadow = False
    for h in heads:
        j = min(len(P) - 2, int(h * 59))
        v, f, _ = revolve([(0.0001, 0.17), (w * 3.4, -0.17), (0.0001, -0.10)], n=20)
        o = mesh_obj("head", v, f, C, mats[key])
        o.location, o.rotation_euler = P[j + 1], Vector(P[j + 1] - P[j]).to_track_quat("Z", "Y").to_euler()
        o.visible_shadow = False


lanes = []
for e_, sgn in ((OPEN0, 1), (OPEN1, -1)):
    for q_, off in enumerate((-0.28, 0.0, 0.28)):  # cool air down the bypass duct
        lanes.append(("by", e_ + sgn * 0.13, off, 0.27, 0.93 - 0.04 * abs(off) / 0.28, "#1478D4", 3, q_ * 0.11))
for q_, a_ in enumerate(np.linspace(OPEN0 + 0.25, OPEN1 - 0.25, 6)):  # hot jet
    lanes.append(("core", a_, 0.12, 0.865, 0.955, "#F0481E", 1, (q_ * 0.37) % 1))
FLOW = []
for kind, ang, off, s0, s1, key, heads, ph in lanes:
    before = set(bpy.data.objects)
    arrow(kind, ang, off, s0, s1, key, 0.034, (0.5,) * heads)
    new = [o for o in bpy.data.objects if o not in before]
    line = next(o for o in new if o.type == "CURVE")
    s_ = np.linspace(s0, s1, 240)
    rr, zz = path_air(kind, s_)
    FLOW.append((line, [o for o in new if o.type == "MESH"], np.column_stack([np.cos(ang) * (rr + off), np.sin(ang) * (rr + off), zz]), kind, ph))

softbox(sc, (-9, -9, 9), (0, 0, 1), 7, 1500, "#FFFFFF", 12)
softbox(sc, (11, -7, 2), (0, 0, 0), 4, 700, "#CFE4FF", 14)
softbox(sc, (2, -13, -9), (0, 0, -2), 7, 420, "#FFE9D6")
softbox(sc, (3, 9, 10), (0, 0, 0), 8, 900, "#E3F1FF")
pl = bpy.data.lights.new("fire", "POINT")
pl.energy, pl.color, pl.shadow_soft_size = 60, (1, 0.35, 0.08), 0.3
link(bpy.data.objects.new("fire", pl), C).location = (-0.7, -1.5, -1.6)
cam = camera(sc, (-7.5, -37, 11.5), (-0.84, 0, -0.12), fov=27.9)
from bpy_extras.object_utils import world_to_camera_view


def scr(p):
    q = world_to_camera_view(sc, cam, Vector(p))
    return [round(q.x * W, 1), round((1 - q.y) * H, 1)]


pt = lambda rr, z, deg: (math.cos(math.radians(deg)) * rr, math.sin(math.radians(deg)) * rr, z)
MARKS = dict(fan=pt(2.2, 3.55, -150), compressor=pt(1.2, 0.35, -150), combustor=pt(1.2, -1.55, -165), turbine=pt(1.35, -2.72, -150), exhaust=pt(0.62, -4.75, -150))
OPEN_AT = (120, 205)
smooth = lambda f, a, b: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, (f - a) / (b - a))))

# two shafts: the slow one carries fan, booster and rear turbine; the fast one the compressor and front turbine
slow = [o for o, z in ROTORS if z > 1.5 or z < -3.0] + [spiral] + SPIN
fast = [o for o, z in ROTORS if -3.0 <= z <= 1.5]
turn_ = 0.0
for f in range(-1, 602):
    sp_ = 0.02 + 0.105 * smooth(f, 10, 230)  # radians per frame, below half a blade gap so it never strobes backwards
    turn_ += sp_
    for group, k in ((slow, 1.0), (fast, 0.45)):
        for o in group:
            o.rotation_euler.z = -turn_ * k
            o.keyframe_insert("rotation_euler", index=2, frame=f)
sc.render.use_motion_blur, sc.render.motion_blur_shutter = True, 0.5
fire = bpy.data.objects["fire"].data
fb = next(n for n in flame.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Emission Strength"]
last = [None]


def place(f):
    cam.location = path({0: (-13, -21, 27), 110: (-15, -26, 21), 330: (-9.5, -36, 13), 599: (-7.5, -37, 11.5)}, f)
    aim(cam, Vector(path({0: (0, 0, 2.6), 110: (-0.2, 0, 1.6), 330: (-0.84, 0, -0.12), 599: (-0.84, 0, -0.12)}, f)))
    cam.data.angle_y = math.radians(path({0: 21, 110: 25, 330: 27.9, 599: 27.9}, f))
    bpy.context.view_layer.update()


def update(f):
    place(f)
    k = max(1e-5, smooth(f, *OPEN_AT))  # never exactly a full turn, which would drop the end caps
    if k != last[0]:  # the shells peel back round the axis
        last[0] = k
        mid = (OPEN0 + OPEN1) / 2
        a0, a1 = mid + (OPEN1 - mid) * k, mid + TAU + (OPEN0 - mid) * k
        for o, pr, n in SOLIDS:
            v, _, _ = revolve(pr.tolist(), a0, a1, n)
            o.data.vertices.foreach_set("co", v.astype(np.float32).ravel())
            o.data.update()
    burn = smooth(f, 215, 260)
    fl = burn * (1 + 0.16 * math.sin(f * 1.9) + 0.10 * math.sin(f * 3.7 + 1))
    fb.default_value, fire.energy = 9.0 * fl, 60 * fl
    for line, heads, P, kind, ph in FLOW:
        t0 = 235 if kind == "by" else 262
        g = smooth(f, t0, t0 + 45)
        line.hide_render = g <= 0
        line.data.bevel_factor_end = max(0.001, g)
        for i, o in enumerate(heads):
            u = ((f - t0) * (0.0085 if kind == "by" else 0.021) + ph + i / len(heads)) % 1
            j = min(238, int(u * 239))
            w_ = u * 239 - j
            o.hide_render = u > g or g <= 0
            o.location = P[j] * (1 - w_) + P[j + 1] * w_
            o.rotation_euler = Vector(P[j + 1] - P[j]).to_track_quat("Z", "Y").to_euler()
            o.scale = (min(1, u / 0.08, (1 - u) / 0.08 + 0.02),) * 3


if os.environ.get("TRACK"):
    tr = {k: [] for k in MARKS}
    for f in range(600):
        place(f)
        for k, p in MARKS.items():
            tr[k].append(scr(p))
    json.dump(tr, open(os.path.join(ROOT_, "../src/engineTrack.json"), "w"))
else:
    animate(update)
