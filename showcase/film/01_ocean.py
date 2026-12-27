"""01 film: a shark swims out of the blue and splits a swirling bait ball. Cycles, 600 frames. See kit.animate for OUT, FRAMES, SPP."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../templates/blender"))
from kit import *

sc, C = setup(samples=160, look="AgX - Punchy", exposure=0.15)
r = np.random.RandomState(4)
T = Clock()  # seconds before the end
WATER = [(0.0, "#013E72"), (0.30, "#0070B4"), (0.62, "#00A9D8"), (1.0, "#3FD8E6")]


def water(t):
    y = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Window"]}).outputs[1]
    n = t.n("ShaderNodeValToRGB", {0: y})
    e = n.color_ramp.elements
    while len(e) < len(WATER):
        e.new(0.5)
    for q, (p, c) in zip(e, WATER):
        q.position, q.color = p, (*lin(c), 1)
    return n.outputs[0]


def fogged(m, t, shader, far):
    """Fade into the water colour with distance."""
    d = t.math("DIVIDE", t.n("ShaderNodeCameraData").outputs["View Distance"], far)
    k = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", d, 1.7), -1.0)))
    k = t.math("MULTIPLY", k, t.n("ShaderNodeLightPath").outputs["Is Camera Ray"])
    fog = t.n("ShaderNodeEmission", {"Color": water(t)}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeMixShader", {0: k, 1: shader, 2: fog}).outputs[0]})


t = NT(sc.world.node_tree)
cam_bg = t.n("ShaderNodeBackground", {"Color": water(t)}).outputs[0]
up = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
amb = t.n("ShaderNodeBackground", {"Color": (0.16, 0.55, 0.72, 1), "Strength": t.math("ADD", 0.45, t.math("MULTIPLY", t.math("POWER", t.math("MAXIMUM", up, 0.0), 2.5), 3.2))}).outputs[0]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: amb, 2: cam_bg}).outputs[0]})


def skin(name, back, side, belly, split, soft, rough, metal, far, spec=0.5, stripe=None):
    m, t = new_mat(name)
    z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Object"]}).outputs[2]
    ramp_ = t.n("ShaderNodeValToRGB", {0: t.n("ShaderNodeMapRange", {0: z, 1: split - soft, 2: split + soft}).outputs[0]})
    e = ramp_.color_ramp.elements
    e.new(0.5)
    for q, p, c in zip(e, (0.12, 0.5, 0.86), (belly, side, back)):
        q.position, q.color = p, (*lin(c), 1)
    # sunlight broken up by the surface
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    v = t.n("ShaderNodeTexNoise", {"Vector": pos, "W": t.math("MULTIPLY", T.of(t), 0.42), "Scale": 1.1, "Detail": 2, "Distortion": 1.2}, noise_dimensions="4D").outputs[0]
    web = t.math("POWER", t.math("SUBTRACT", 1.0, t.math("ABSOLUTE", t.math("SUBTRACT", t.math("MULTIPLY", v, 2.0), 1.0))), 14.0)
    ny = t.math("MAXIMUM", t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[2], 0.0)
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": ramp_.outputs[0], "Roughness": rough, "Metallic": metal, "Specular IOR Level": spec, "Emission Color": (0.75, 1, 0.98, 1), "Emission Strength": t.math("MULTIPLY", t.math("MULTIPLY", web, ny), 1.1)})
    fogged(m, t, b.outputs[0], far)
    return m


def fin(root0, root1, tip0, tip1, thick, n=16):
    """Swept fin from a root edge to a tip edge."""
    rings = []
    for s in np.linspace(0, 1, n):
        k = s ** 1.0
        a = np.array(root0) * (1 - k) + np.array(tip0) * k
        b = np.array(root1) * (1 - k) + np.array(tip1) * k
        a = a + (np.array(root0) - root1) * 0.10 * math.sin(s * math.pi)  # bowed leading edge, hollow trailing edge
        b = b + (np.array(root0) - root1) * 0.26 * math.sin(s * math.pi) ** 0.9
        nrm = np.cross(np.array(root1, float) - root0, np.array(tip0, float) - root0)
        nrm /= np.linalg.norm(nrm)
        u = np.linspace(0, TAU, 14, endpoint=False)
        rings.append(np.array([(a + b) / 2 + (a - b) / 2 * math.cos(q) + nrm * thick * (1 - s) ** 0.6 * math.sin(q) * (0.6 + 0.4 * math.cos(q)) for q in u]))
    return loft(rings)


def join(parts):
    V, F_, n = [], [], 0
    for v, f in parts:
        V.append(v)
        F_ += [tuple(i + n for i in q) for q in f]
        n += len(v)
    return np.concatenate(V), F_


def body(stations, n=22):
    """stations: x, half-height above, half-height below, half-width, z offset."""
    a = np.linspace(0, TAU, n, endpoint=False)
    return loft([np.column_stack([np.full(n, x), np.sign(np.cos(a)) * np.abs(np.cos(a)) ** 0.92 * w, np.where(np.sin(a) > 0, up, dn) * np.sin(a) + z]) for x, up, dn, w, z in stations])


def interp(st, n):
    st = np.array(st, float)
    x = np.linspace(st[0, 0], st[-1, 0], n)
    s = np.arange(len(st))
    # smooth through the control stations
    out = [x]
    for k in range(1, st.shape[1]):
        m = np.gradient(st[:, k], st[:, 0])
        i = np.clip(np.searchsorted(st[:, 0], x) - 1, 0, len(st) - 2)
        h = st[i + 1, 0] - st[i, 0]
        u = (x - st[i, 0]) / h
        out.append((2 * u ** 3 - 3 * u ** 2 + 1) * st[i, k] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (3 * u ** 2 - 2 * u ** 3) * st[i + 1, k] + (u ** 3 - u ** 2) * h * m[i + 1])
    return np.maximum(np.column_stack(out), (-9, 0.0015, 0.0015, 0.0015, -9))


# ---- shark
S = 8.2
st = [(-0.47, .012, .012, .010, .012), (-0.42, .017, .017, .020, .010), (-0.30, .036, .034, .026, .006), (-0.15, .066, .060, .052, 0), (0.05, .090, .082, .076, 0), (0.20, .088, .080, .078, 0),
      (0.33, .067, .058, .064, .002), (0.43, .040, .030, .045, .006), (0.485, .017, .012, .024, .010), (0.50, .003, .003, .004, .010)]
parts = [body(interp(st, 60), 36),
         fin((.13, 0, .078), (-.02, 0, .072), (-.062, 0, .205), (-.066, 0, .203), .010), fin((-.27, 0, .036), (-.32, 0, .030), (-.335, 0, .062), (-.35, 0, .055), .004),
         fin((-.42, 0, .015), (-.475, 0, .012), (-.612, 0, .215), (-.617, 0, .212), .008), fin((-.42, 0, .012), (-.475, 0, .01), (-.534, 0, -.118), (-.538, 0, -.116), .007),
         fin((-.25, 0, -.030), (-.30, 0, -.028), (-.325, 0, -.062), (-.335, 0, -.056), .004)]
for s in (1, -1):
    parts += [fin((.24, .060 * s, -.040), (.10, .058 * s, -.045), (.012, .290 * s, -.098), (.007, .289 * s, -.097), .009), fin((-.13, .034 * s, -.045), (-.20, .028 * s, -.040), (-.222, .085 * s, -.075), (-.230, .084 * s, -.074), .005)]
v, f = join(parts)
PH = [0.0]
bend = lambda x: 0.055 * np.sin((x - 0.35) * 5.2 + PH[0]) * np.clip(0.42 - x, 0, 1) ** 1.1
rest = v.copy()
v[:, 1] += bend(v[:, 0])
sharkm = skin("shark", "#1E3644", "#6C8895", "#F4F7F5", -0.012 * S, 0.020 * S, 0.42, 0.0, 66)
shark = mesh_obj("shark", v * S, f, C, sharkm)
dark, dt = new_mat("dark")
fogged(dark, dt, dt.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.004, 0.006, 0.008, 1), "Roughness": 0.08}).outputs[0], 60)
sti = interp(st, 200)
def on_skin(x, z_frac, side, out=1.004):
    row = sti[np.argmin(np.abs(sti[:, 0] - x))]
    sgn = np.sign(z_frac)
    z = z_frac * (row[1] if sgn > 0 else row[2])
    y = row[3] * abs(max(1e-6, 1 - z_frac ** 2)) ** 0.46 * out * side
    return np.array((x, y + bend(x), z + row[4])) * S
eyev, eyef = ico(3)
eyes, lines = [], []
for s in (1, -1):
    eyes.append((mesh_obj("eye", eyev * 0.007 * S, eyef, C, dark, parent=shark), s))
    for g in range(5):  # gill slits
        cu = bpy.data.curves.new("gill", "CURVE")
        cu.dimensions, cu.bevel_depth = "3D", 0.0016 * S
        sp = cu.splines.new("POLY")
        at = lambda g=g, s=s: [on_skin(0.262 - 0.016 * g - 0.008 * math.cos(z * 1.6), z, s) for z in np.linspace(-0.55, 0.52, 14)]
        q = at()
        lines.append((sp, at))
        sp.points.add(13)
        for p_, c_ in zip(sp.points, q):
            p_.co = (*c_, 1)
        cu.materials.append(dark)
        link(bpy.data.objects.new("gill", cu), C).parent = shark
    cu = bpy.data.curves.new("mouth", "CURVE")
    cu.dimensions, cu.bevel_depth = "3D", 0.0022 * S
    sp = cu.splines.new("POLY")
    at = lambda s=s: [on_skin(0.452 - 0.085 * k ** 1.5, -0.93 + 0.48 * k, s, 1.0) for k in np.linspace(0, 1, 16)]
    q = at()
    lines.append((sp, at))
    sp.points.add(15)
    for p_, c_ in zip(sp.points, q):
        p_.co = (*c_, 1)
    cu.materials.append(dark)
    link(bpy.data.objects.new("mouth", cu), C).parent = shark
shark.location, shark.rotation_euler = (-0.5, -7.0, -0.9), (math.radians(-14), math.radians(-24), math.radians(-24))
bpy.context.view_layer.update()
nose, tail = (shark.matrix_world @ Vector((x * S, 0, 0)) for x in (0.72, -0.5))

# ---- sardines: six swimming poses shared by thousands of instances
fst = [(-0.42, .012, .012, .008, 0), (-0.30, .040, .042, .022, 0), (-0.05, .088, .098, .050, 0), (0.15, .095, .105, .056, 0), (0.33, .070, .072, .046, 0), (0.45, .032, .030, .024, 0), (0.49, .008, .008, .006, 0)]
silver = skin("silver", "#0E4F63", "#BFDDE2", "#F6FBFA", 0.035, 0.05, 0.22, 0.72, 40)
poses = []
for k in range(6):
    fv, ff = join([body(interp(fst, 15), 12), fin((-.40, 0, .010), (-.44, 0, 0), (-.60, 0, .125), (-.62, 0, .115), .004, 4), fin((-.40, 0, -.010), (-.44, 0, 0), (-.60, 0, -.125), (-.62, 0, -.115), .004, 4),
                   fin((.10, 0, .090), (-.06, 0, .085), (-.04, 0, .155), (-.08, 0, .140), .003, 4), fin((.20, .04, -.05), (.14, .04, -.055), (.08, .09, -.10), (.06, .085, -.095), .003, 3)])
    fish_rest = fv.copy()
    fv[:, 1] += 0.055 * np.sin(fv[:, 0] * 5 + k * TAU / 6) * np.clip(0.45 - fv[:, 0], 0, 1)
    me = mesh_obj(f"fish{k}", fv, ff, C, silver).data
    poses.append(me)
    bpy.data.objects.remove(bpy.data.objects[f"fish{k}"])
c0, n = np.array((0.4, 1.5, 4.2)), 5200
d = r.normal(size=(n, 3))
d /= np.linalg.norm(d, axis=1)[:, None]
lump = 1 + 0.10 * smooth_noise(d * 2.2, 3, 1.4)
p = c0 + d * (r.uniform(0.45, 1, n) ** 0.55 * lump)[:, None] * (5.6, 5.6, 7.4)
stray = r.rand(n) < 0.07
p[stray] += r.normal(0, 1.7, (stray.sum(), 3))
flow = np.cross((0.12, 0.0, 1.0), p - c0)
flow /= np.linalg.norm(flow, axis=1)[:, None] + 1e-6
flow += np.column_stack([0.20 * smooth_noise(p, 8 + k, 0.5) for k in range(3)]) + r.normal(0, 0.07, (n, 3))
CAM = np.array((-1.2, -21.5, -4.8))
axis = np.array((0.12, 0.0, 1.0)) / np.linalg.norm((0.12, 0.0, 1.0))
rad_ = np.linalg.norm(p - c0, axis=1)
spin = 0.30 * (1.25 - 0.45 * rad_ / 6.5) * r.uniform(0.92, 1.08, n)  # rad/s, inner fish lap the outer ones
rolls, size_ = r.normal(0, 0.18, n), r.uniform(0.68, 0.98, n)
bob = r.uniform(0, TAU, n)
fish = [link(bpy.data.objects.new("f", poses[i % 6]), C) for i in range(n)]


def turn(q, ang):
    """Rotate each row of q round the school's axis by its own angle."""
    c, s = np.cos(ang)[:, None], np.sin(ang)[:, None]
    return q * c + np.cross(axis, q) * s + axis * (q @ axis)[:, None] * (1 - c)


def school(sec, a, b):
    """sec = seconds before the end; a, b = tail and nose of the shark."""
    ang = -spin * sec
    q = c0 + turn(p - c0, ang)
    q[:, 2] += 0.16 * np.sin(bob + sec * 1.1)
    fl = turn(flow, ang)
    u = np.clip(((q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)[:, None]
    off = q - (a + (b - a) * u)
    dist = np.linalg.norm(off, axis=1) + 1e-6
    k = np.clip(1 - dist / 3.9, 0, 1)
    k = k * k * (3 - 2 * k)
    q += off / dist[:, None] * (k * 2.5)[:, None]
    fl += off / dist[:, None] * (k * 1.2)[:, None]
    # keep the lens clear
    lens = q - CAM_NOW[0]
    far_ = np.linalg.norm(lens, axis=1)
    hide = (far_ < 7) | ((q[:, 1] < -9.5) & (np.abs(q[:, 0]) < 5))
    for i, o in enumerate(fish):
        sc_ = 0.0001 if hide[i] else size_[i]
        o.matrix_world = Matrix.Translation(q[i]) @ Vector(fl[i]).to_track_quat("X", "Z").to_matrix().to_4x4() @ Matrix.Rotation(rolls[i], 4, "X") @ Matrix.Scale(sc_, 4)


CAM_NOW = [CAM]
# ---- the surface from below, and shafts of light
sun_xy = (2.6, 1.0)
m, t = new_mat("surface")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
wob = t.n("ShaderNodeTexNoise", {"Vector": pos, "W": t.math("MULTIPLY", T.of(t), 0.16), "Scale": 0.30, "Detail": 5, "Distortion": 1.6}, noise_dimensions="4D").outputs[0]
web = t.math("POWER", t.math("SUBTRACT", 1.0, t.math("ABSOLUTE", t.math("SUBTRACT", t.math("MULTIPLY", wob, 2.0), 1.0))), 9.0)
fine = t.n("ShaderNodeTexNoise", {"Vector": pos, "W": t.math("MULTIPLY", T.of(t), 0.30), "Scale": 0.9, "Detail": 4, "Distortion": 2.2}, noise_dimensions="4D").outputs[0]
fine = t.math("POWER", t.math("SUBTRACT", 1.0, t.math("ABSOLUTE", t.math("SUBTRACT", t.math("MULTIPLY", fine, 2.0), 1.0))), 12.0)
ds = t.n("ShaderNodeVectorMath", {0: pos, 1: (*sun_xy, 15.5)}, operation="DISTANCE").outputs["Value"]
glow = t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", ds, 7.0), 1.4), -1.0))
core_ = t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", t.math("ADD", ds, t.math("MULTIPLY", wob, -3.0)), 2.6), 2.0), -1.0))
s_ = t.math("ADD", t.math("ADD", 0.30, t.math("MULTIPLY", t.math("ADD", web, t.math("MULTIPLY", fine, 0.8)), t.math("ADD", 0.30, t.math("MULTIPLY", glow, 3.4)))), t.math("ADD", t.math("MULTIPLY", glow, 0.55), t.math("MULTIPLY", core_, 13.0)))
fogged(m, t, t.n("ShaderNodeEmission", {"Color": (0.10, 0.66, 0.80, 1), "Strength": s_}).outputs[0], 46)
top = mesh_obj("surface", [(-90, -40, 15.5), (90, -40, 15.5), (90, 120, 15.5), (-90, 120, 15.5)], [(0, 1, 2, 3)], C, m, smooth=False)
top.visible_shadow = top.visible_diffuse = top.visible_glossy = False
for depth, power, seed in ((-3.0, 0.75, 1.0), (4.5, 0.95, 5.0), (-10.5, 0.26, 9.0)):
    m, t = new_mat("shafts", blended=True)
    o_ = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]})
    x_, z_ = t.math("SUBTRACT", o_.outputs[0], sun_xy[0] + 0.6), t.math("SUBTRACT", 24.0, o_.outputs[2])
    ang = t.math("DIVIDE", x_, z_)
    nz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", ang, 13.0), 1: t.math("ADD", seed, t.math("MULTIPLY", T.of(t), 0.16))}).outputs[0], "Scale": 1.0, "Detail": 3}).outputs[0]
    beam = t.math("POWER", t.math("MAXIMUM", t.math("MULTIPLY", t.math("SUBTRACT", nz, 0.42), 3.6), 0.0), 1.5)
    fall = t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", z_, 21.0), 3.0), -1.0)), t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("MULTIPLY", ang, 1.9), 2.0), -1.0)))
    e = t.n("ShaderNodeEmission", {"Color": (0.62, 0.97, 0.95, 1), "Strength": t.math("MULTIPLY", t.math("MULTIPLY", beam, fall), power)}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeAddShader", {0: e, 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
    s1 = mesh_obj("shafts", [(-30, depth, -20), (30, depth, -20), (30, depth, 15.4), (-30, depth, 15.4)], [(0, 1, 2, 3)], C, m, smooth=False)
    s1.visible_shadow = s1.visible_diffuse = s1.visible_glossy = False
sc.cycles.transparent_max_bounces = 16

ld = bpy.data.lights.new("sun", "SUN")
ld.energy, ld.angle, ld.color = 6.5, 0.12, (1, 0.98, 0.90)
o = link(bpy.data.objects.new("sun", ld), C)
o.location = (3, 2, 20)
aim(o, (0, -4, 0))
softbox(sc, (-7, -19, -7), (0.5, -7, -0.5), 3.0, 2700, "#FFF6E8")  # the photographer's strobe
cam = camera(sc, CAM, (0.1, 0, 2.6), fov=57, fstop=0.18, focus=(1.5, -8.0, 0.4))

# ---- motion
END = np.array((-0.5, -7.0, -0.9))
RF = Matrix.Rotation(math.radians(-24), 3, "Z") @ Matrix.Rotation(math.radians(-24), 3, "Y") @ Matrix.Rotation(math.radians(-14), 3, "X")
head1 = np.array(RF @ Vector((1, 0, 0)))
KP = np.array([(10, 31, 6.5), (7.0, 21, 5.0), (3.4, 12, 3.2), (-0.8, 4.5, 1.4), (-3.9, -1.8, -1.2), END - head1 * 2.6 + (-.5, .6, -.1), END, END + head1 * 3])


def track(u):
    """Uniform Catmull-Rom through KP, u in 0..6."""
    i = min(int(u), len(KP) - 3) if u >= 0 else 0
    q = np.vstack([2 * KP[0] - KP[1], KP])
    a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
    w = u - i
    return 0.5 * ((2 * b) + (c - a) * w + (2 * a - 5 * b + 4 * c - d) * w ** 2 + (-a + 3 * b - 3 * c + d) * w ** 3)


us = np.linspace(0, 6, 1200)
pts_ = np.array([track(u) for u in us])
arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts_, axis=0), axis=1))])
at_arc = lambda d_: np.array([np.interp(d_, arc, pts_[:, k]) for k in range(3)])


def heading(d_):
    h_ = at_arc(min(arc[-1], d_ + 1.6)) - at_arc(max(0, d_ - 1.6))
    return h_ / np.linalg.norm(h_)


def update(f):
    sec = (599 - f) / 30
    T.set(sec)
    # shark: even cruise with a lazy tail beat that ; fast in, slow glide past the lens
    k = f / 599
    d_ = arc[-1] * (1.5 * k - 0.5 * k * k)
    x = heading(d_)
    late = np.clip((k - 0.72) / 0.28, 0, 1)
    late = late * late * (3 - 2 * late)
    x = x * (1 - late) + head1 * late
    x /= np.linalg.norm(x)
    side = np.cross((0, 0, 1), x)
    side /= np.linalg.norm(side)
    bend_ = np.cross(heading(max(0, d_ - 3)), heading(min(arc[-1], d_ + 3)))[2]
    m_ = Matrix(np.column_stack([x, side, np.cross(x, side)]).tolist())
    still_roll = math.radians(-14)
    roll = (1 - late) * np.clip(-bend_ * 0.5, -0.4, 0.4) + late * still_roll
    shark.matrix_world = Matrix.Translation(at_arc(d_)) @ (m_ @ Matrix.Rotation(roll, 3, "X")).to_4x4()
    PH[0] = -sec * TAU * 0.55
    vv = rest.copy()
    vv[:, 1] += bend(vv[:, 0])
    shark.data.vertices.foreach_set("co", (vv * S).astype(np.float32).ravel())
    shark.data.update()
    for o, s in eyes:
        o.location = on_skin(0.415, 0.30, s, 0.95)
    for sp, at in lines:
        for p_, c_ in zip(sp.points, at()):
            p_.co = (*c_, 1)
        sp.id_data.update_tag()
    bpy.context.view_layer.update()
    for k_, me in enumerate(poses):
        w = fish_rest.copy()
        w[:, 1] += 0.055 * np.sin(w[:, 0] * 5 + k_ * TAU / 6 - sec * TAU * 2.3) * np.clip(0.45 - w[:, 0], 0, 1)
        me.vertices.foreach_set("co", w.astype(np.float32).ravel())
        me.update()
    # camera drifts up and in
    cam.location = CAM_NOW[0] = CAM + np.array(path({0: (-3.4, -2.6, -2.2), 330: (-1.3, -0.9, -0.9), 599: (0, 0, 0)}, f))
    aim(cam, Vector(path({0: (1.0, 0, 3.4), 330: (0.3, 0, 2.7), 599: (0.1, 0, 2.6)}, f)))
    nose, tail = (np.array(shark.matrix_world @ Vector((q * S, 0, 0))) for q in (0.72, -0.5))
    school(sec, tail, nose)
    refocus(cam, path({0: (0, -3.5, 3), 240: (0, -4, 2), 420: (-1, -7.0, 0), 599: (1.5, -8.0, 0.4)}, f))


animate(update)
