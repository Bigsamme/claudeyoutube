"""Kola rig: a lone drilling derrick on Arctic tundra at dusk; the camera pushes in, then sinks into the ground,
which is a cutaway of rock strata with the glowing borehole line running down. EEVEE. No text.
Env as kit.animate, plus TOTAL (frames, default 389). The ground is cut at y=0; the hole runs down x=0 there."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../templates/blender"))
sys.path.insert(0, HERE_)
from kit import *
from common import *

N_ = TOTAL(389)
sc, C = setup("EEVEE", samples=16, look="AgX - Medium High Contrast", exposure=0.35)
r = np.random.RandomState(3)
FOG = lin("#8C9AAE")

# ---- sky: overcast dusk, cold blue-grey with a faint warm band low on the horizon
t = NT(sc.world.node_tree)
z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
rp = t.n("ShaderNodeValToRGB", {0: t.math("MAXIMUM", z, 0.0)})
e = rp.color_ramp.elements
e.new(0.5)
e.new(0.5)
for q, (p, c) in zip(e, [(0, "#B9A59A"), (.04, "#9AA3B4"), (.25, "#6E7C93"), (1, "#3A4560")]):
    q.position, q.color = p, (*lin(c), 1)
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": rp.outputs[0], "Strength": 1.0}).outputs[0]})


def hgt(x, y):
    """Gently rolling snowfield, flat near the rig, low ridges far away."""
    p = np.column_stack([x, y, np.zeros_like(x)])
    far = np.clip((np.hypot(x, y) - 25) / 120, 0, 1)
    return 0.25 * smooth_noise(p, 4, 0.08) + far * (2.5 * smooth_noise(p, 9, 0.02) + 4.0) * far


# ---- snowfield (backface-culled, so once the camera dips below it the front ground vanishes)
NX, NY = 220, 220
gx, gy = np.meshgrid(np.linspace(-260, 260, NX), np.linspace(-120, 520, NY), indexing="ij")
gz = hgt(gx.ravel(), gy.ravel())
idx = np.arange(NX * NY).reshape(NX, NY)
faces = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
snow, t = new_mat("snow")
snow.use_backface_culling = True
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 0.6, "Detail": 6}).outputs[0]
col = t.n("ShaderNodeMix", {"Factor": nz, "A": (*lin("#C9D2DE"), 1), "B": (*lin("#E9EEF4"), 1)}, data_type="RGBA").outputs["Result"]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": 0.85, "Normal": t.n("ShaderNodeBump", {"Height": t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 3.0, "Detail": 4}).outputs[0], "Strength": 0.25}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], FOG, 220.0)})
me = bpy.data.meshes.new("snow")
me.from_pydata(np.column_stack([gx.ravel(), gy.ravel(), gz]).tolist(), [], faces.tolist())
me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
me.materials.append(snow)
ground = link(bpy.data.objects.new("snow", me), C)

# ---- the cut face: rock strata from the surface down, self-lit like a diagram, with the borehole line
SX, DEPTH = 160, 400
xs = np.linspace(-200, 200, SX)
top = hgt(xs, np.zeros_like(xs)) - 0.02
V = np.concatenate([np.column_stack([xs, np.zeros(SX), top]), np.column_stack([xs, np.zeros(SX), np.full(SX, -DEPTH)])])
Fs = [(i, i + 1, SX + i + 1, SX + i) for i in range(SX - 1)]
strata, t = new_mat("strata")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
sp = t.n("ShaderNodeSeparateXYZ", {0: pos})
wob = t.math("MULTIPLY", t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 0.05, "Detail": 3}).outputs[0], 3.0)
zz = t.math("ADD", sp.outputs[2], t.math("ADD", wob, t.math("MULTIPLY", sp.outputs[0], 0.03)))
band = t.n("ShaderNodeValToRGB", {0: t.math("FRACT", t.math("DIVIDE", t.math("MULTIPLY", zz, -1.0), 19.0))})
e = band.color_ramp.elements
for _ in range(5):
    e.new(0.5)
for q, (p, c) in zip(e, [(0, "#6E747C"), (.09, "#545C68"), (.31, "#7A746C"), (.38, "#4B525E"), (.62, "#646C78"), (.71, "#3E4550"), (.93, "#585E68")]):
    q.position, q.color = p, (*lin(c), 1)
band.color_ramp.interpolation = "CONSTANT"
grit = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.2, "Detail": 5}).outputs[0]
deep = t.n("ShaderNodeMapRange", {0: sp.outputs[2], 1: 0.0, 2: -40.0, 3: 1.0, 4: 0.5}).outputs[0]
c1 = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", grit, 0.35), "A": band.outputs[0], "B": (0.05, 0.05, 0.06, 1)}, data_type="RGBA").outputs["Result"]
topsoil = t.n("ShaderNodeMapRange", {0: sp.outputs[2], 1: -0.15, 2: -1.4, 3: 1.0, 4: 0.0}).outputs[0]  # thin frozen soil under the snow
c1 = t.n("ShaderNodeMix", {"Factor": topsoil, "A": c1, "B": (*lin("#3A3630"), 1)}, data_type="RGBA").outputs["Result"]
sn = t.n("ShaderNodeMapRange", {0: sp.outputs[2], 1: 0.0, 2: -0.25, 3: 1.0, 4: 0.0}).outputs[0]
c1 = t.n("ShaderNodeMix", {"Factor": sn, "A": c1, "B": (*lin("#DDE4EC"), 1)}, data_type="RGBA").outputs["Result"]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": c1, "Strength": t.math("MULTIPLY", deep, 0.9)}).outputs[0]})
mesh_obj("cut", V, Fs, C, strata, smooth=False)

hole, t = new_mat("hole")
sp = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
fade = t.n("ShaderNodeMapRange", {0: sp, 1: -0.3, 2: -2.0, 3: 0.0, 4: 1.0}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1.0, 0.78, 0.45, 1), "Strength": t.math("MULTIPLY", fade, 14.0)}).outputs[0]})
HW = 0.05
mesh_obj("bore", [(-HW, -0.03, 0.2), (HW, -0.03, 0.2), (HW, -0.03, -DEPTH), (-HW, -0.03, -DEPTH)], [(0, 1, 2, 3)], C, hole, smooth=False)
gl_, t = new_mat("bore_glow", blended=True)
xx = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Object"]}).outputs[0]
sp = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
fade = t.n("ShaderNodeMapRange", {0: sp, 1: -0.3, 2: -3.0, 3: 0.0, 4: 1.0}).outputs[0]
g_ = t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", xx, xx), -18.0)), t.math("MULTIPLY", fade, 0.9))
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeEmission", {"Color": (1.0, 0.55, 0.22, 1), "Strength": g_}).outputs[0], 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
mesh_obj("bore_glow", [(-1.2, -0.06, 0.2), (1.2, -0.06, 0.2), (1.2, -0.06, -DEPTH), (-1.2, -0.06, -DEPTH)], [(0, 1, 2, 3)], C, gl_, smooth=False)

# ---- derrick: tapered four-leg lattice tower straddling the hole
steel, t, b = pbr("steel", "#5B636C", 0.55, 0.85)
t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], FOG, 220.0)})
HT, B0, B1 = 42.0, 3.6, 0.9
cy = 2.2  # tower centre sits just behind the cut


def leg(i, zz, grow=1.0):
    s = (B0 + (B1 - B0) * zz / HT) * grow
    sx, sy = (1 if i in (0, 3) else -1), (1 if i < 2 else -1)
    return (sx * s, cy + sy * s, zz)


segs = [(leg(i, 0), leg(i, HT)) for i in range(4)]
lv = np.linspace(0, HT, 12)
for a, b_ in zip(lv[:-1], lv[1:]):
    for i in range(4):
        j = (i + 1) % 4
        segs += [(leg(i, b_), leg(j, b_)), (leg(i, a), leg(j, b_))]
v1, f1 = struts(segs, 0.09, 6)
crown = box((0, cy, HT + 0.9), (2.6, 2.6, 1.8))
floor_ = box((0, cy, 3.2), (9.5, 9.5, 0.5))
pillars = merge([box((sx * 4.2, cy + sy * 4.2, 1.5), (0.6, 0.6, 3.2)) for sx in (-1, 1) for sy in (-1, 1)])
pipe = struts([((0, cy, 3.4), (0, cy, HT))], 0.16, 10)
mesh_obj("derrick", *merge([(v1, f1), crown, floor_, pillars, pipe]), C, steel, smooth=False)

# windbreak cladding on the lower tower + low sheds with snowy roofs
clad, t, b = pbr("clad", "#4A5A66", 0.6, 0.5)
wv = t.n("ShaderNodeTexWave", {"Vector": t.n("ShaderNodeNewGeometry").outputs["Position"], "Scale": 4.0, "Distortion": 0.0}, wave_type="BANDS", bands_direction="Z", wave_profile="SAW").outputs[0]
t.t.links.new(t.n("ShaderNodeBump", {"Height": wv, "Strength": 0.9, "Distance": 0.05}).outputs[0], b.inputs["Normal"])
t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], FOG, 220.0)})
SHEDS = [((0, cy, 7.0), (7.6, 7.6, 7.0)), ((-14, 9, 2.6), (16, 8, 5.2)), ((13, 12, 2.0), (9, 14, 4.0)), ((-3, 22, 3.4), (22, 9, 6.8)), ((26, 4, 1.6), (6, 5, 3.2))]
mesh_obj("sheds", *merge([box(c, s) for c, s in SHEDS]), C, clad, smooth=False)
roofsnow, _, _ = pbr("roofsnow", "#E4EAF1", 0.8)
mesh_obj("roofs", *merge([box((c[0], c[1], c[2] + s[2] / 2 + 0.1), (s[0] + 0.3, s[1] + 0.3, 0.2)) for c, s in SHEDS]), C, roofsnow, smooth=False)

# warm windows and sodium lamps
win, t = new_mat("win")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1.0, 0.62, 0.25, 1), "Strength": 6.0}).outputs[0]})
wins = [box((-14 + dx, 9 - 4.05, 3.0), (1.2, 0.1, 0.9)) for dx in (-5, -1.5, 2, 5.5)] + [box((13 - 4.55, 12 + dy, 2.2), (0.1, 1.2, 0.8)) for dy in (-3, 1)]
wins += [box((-3 + dx, 22 - 4.55, 4.2), (1.4, 0.1, 1.0)) for dx in (-8, -4, 4, 8)] + [box((26 + dx, 4 - 2.55, 1.8), (0.9, 0.1, 0.7)) for dx in (-1.5, 1.5)]
mesh_obj("windows", *merge(wins), C, win, smooth=False)
lamp_pts = [leg(i, zz, 1.15) for zz in (11.0, 25.0, 38.0) for i in range(4)] + [(-14, 4.6, 5.6), (13, 4.6, 4.4), (-3, 17, 7.2)]
bulbs = []
sv, sf = ico(2)
for p in lamp_pts:
    bulbs.append((sv * 0.22 + np.array(p), sf))
    ld = bpy.data.lights.new("sodium", "POINT")
    ld.energy, ld.color, ld.shadow_soft_size = 900 if p[2] < 12 else 600, (1.0, 0.55, 0.18), 0.3
    ld.use_shadow = p[2] < 12  # only the low lamps cast shadows: keeps EEVEE's shadow pool from overflowing
    link(bpy.data.objects.new("sodium", ld), C).location = p
bm, t = new_mat("bulb")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1.0, 0.62, 0.28, 1), "Strength": 40.0}).outputs[0]})
mesh_obj("bulbs", *merge(bulbs), C, bm)
beacon = bpy.data.lights.new("beacon", "POINT")
beacon.energy, beacon.color = 300, (1.0, 0.15, 0.08)
link(bpy.data.objects.new("beacon", beacon), C).location = (0, cy, HT + 2.2)
bm2, t = new_mat("beacon")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1.0, 0.12, 0.06, 1), "Strength": 30.0}).outputs[0]})
mesh_obj("beacon_b", sv * 0.3 + np.array((0, cy, HT + 2.0)), sf, C, bm2)

# dim overcast sun, cold
sun = bpy.data.lights.new("sun", "SUN")
sun.energy, sun.color, sun.angle = 1.2, lin("#C7D3E6"), math.radians(12)
so = link(bpy.data.objects.new("sun", sun), C)
so.rotation_euler = (math.radians(72), 0, math.radians(-150))

# light falling snow round the camera path
NF = 1600
fl0 = np.column_stack([r.uniform(-30, 30, NF), r.uniform(-75, 15, NF), r.uniform(-2, 30, NF)])
fv, ff = ico(0)
flm, t = new_mat("flake")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (0.85, 0.9, 1.0, 1), "Strength": 1.4}).outputs[0]})
flakes = mesh_obj("flakes", np.zeros((NF * len(fv), 3)), [tuple(i + k * len(fv) for i in f) for k in range(NF) for f in ff], C, flm, smooth=False)
flakes.visible_shadow = False
fsz = r.uniform(0.02, 0.05, NF)

cam = camera(sc, (-30, -72, 1.6), (0, cy, 12), fov=44)
cam.data.clip_start = 0.05
sc.eevee.shadow_pool_size = "1024"
bloom(sc, threshold=1.2, size=6)


def update(f):
    k = f / max(N_ - 1, 1)
    B = 0.65  # push-in until 65%, then tilt down and sink through the surface
    cam.location = Vector(path({0: (-30, -72, 1.6), B: (-5, -26, 2.4), 0.82: (-2, -30, -1.0), 1: (0, -40, -2.5)}, k))
    aim(cam, Vector(path({0: (0, cy, 12), B: (0, cy, 8), 0.82: (0, 0, -5), 1: (0, 0, -13)}, k)))
    cam.data.angle_y = math.radians(path({0: 44, B: 46, 1: 54}, k))
    sec = f / 30
    p = fl0.copy()
    p[:, 2] = (fl0[:, 2] - sec * 1.1) % 32 - 2
    p[:, 0] += 0.6 * np.sin(sec * 0.7 + fl0[:, 1])
    p[p[:, 2] < 0.1] = (0, 0, 1e4)  # flakes that reach the ground are gone (never underground)
    v = (fv[None] * fsz[:, None, None] + p[:, None]).reshape(-1, 3)
    flakes.data.vertices.foreach_set("co", v.astype(np.float32).ravel())
    flakes.data.update()
    beacon.energy = 300 * (0.5 + 0.5 * math.sin(sec * 3.0))


animate(update, N_)
