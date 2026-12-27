"""05 film: the eruption, Cycles, transparent sky. 600 frames. Remotion adds sky, type and lightning. Env as kit.animate."""
import os, sys
import json
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../templates/blender"))
from kit import *

sc, C = setup(samples=220, look="AgX - Medium High Contrast", exposure=0.3, transparent=True)
r = np.random.RandomState(6)
T = Clock()      # seconds
FRONT = Clock()  # how far down the slope the lava has run, 0..1
MAPS = [(Clock(), Clock()) for _ in range(2)]  # flow-map phases: offset, weight
t = NT(sc.world.node_tree)
z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
rp = t.n("ShaderNodeValToRGB", {0: t.math("MAXIMUM", z, 0.0)})
e = rp.color_ramp.elements
for q in range(2):
    e.new(0.5)
for q, (p, c) in zip(e, [(0, "#FF9A5C"), (.12, "#E2557A"), (.38, "#6A3A8E"), (1, "#1C1B4A")]):
    q.position, q.color = p, (*lin(c), 1)
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": rp.outputs[0], "Strength": 0.55}).outputs[0]})

# ---- the mountain: a height field with gullies, and lava that runs downhill on it
N, R = 620, 15.0
gx, gy = np.meshgrid(np.linspace(-R, R, N), np.linspace(-R, R, N), indexing="ij")
P2 = np.column_stack([gx.ravel(), gy.ravel(), np.zeros(N * N)])
rr = np.hypot(P2[:, 0], P2[:, 1])
an = np.arctan2(P2[:, 1], P2[:, 0])
wob = smooth_noise(P2 * 0.5, 3, 1.0) * 0.28
gul = np.zeros(len(P2))
for k, amp in ((9, .30), (17, .22), (31, .13), (53, .07)):
    gul += amp * (1 - 2 * np.abs(np.sin(an * k / 2 + 1.3 * smooth_noise(P2 * 0.35, k, 1.0) + k)))
prof = 6.4 * np.exp(-((rr + wob * 0.8) / 4.6) ** 1.12) - 0.42
hgt = prof + gul * np.clip(rr / 2.2, 0, 1) * np.clip(prof / 2.6, 0, 1) * 0.85
for k, amp in ((2.2, .085), (4.6, .05), (9.5, .028), (19, .014)):
    hgt += amp * np.abs(smooth_noise(P2, int(k * 10), k)) * np.clip(prof + 0.6, 0.15, 1.6)
crater = np.clip(1 - rr / 0.95, 0, 1)
hgt -= 2.4 * crater ** 1.1
Hf = hgt.reshape(N, N)
step = 2 * R / (N - 1)
Gx, Gy = np.gradient(Hf, step)
lava = np.zeros((N, N))
for s in range(26):
    a = r.uniform(-2.9, -0.25) if s < 20 else r.uniform(0, TAU)
    p = np.array((math.cos(a), math.sin(a))) * 1.25
    v = p * 1.0
    for q in range(int(r.uniform(180, 900) if s > 5 else 1500)):
        i, j = ((p + R) / step).astype(int)
        if not (3 < i < N - 4 and 3 < j < N - 4) or Hf[i, j] < 0.02:
            break
        g_ = -np.array((Gx[i, j], Gy[i, j]))
        v = 0.86 * v + 0.14 * g_ / (np.linalg.norm(g_) + 1e-6) + r.normal(0, 0.05, 2)
        v /= np.linalg.norm(v)
        w = 1
        lava[i - w:i + w + 1, j - w:j + w + 1] = np.maximum(lava[i - w:i + w + 1, j - w:j + w + 1], 1 - q / 2300)
        p = p + v * step * 0.7
blur = lava.copy()
for _ in range(3):
    blur = (blur + np.roll(blur, 1, 0) + np.roll(blur, -1, 0) + np.roll(blur, 1, 1) + np.roll(blur, -1, 1)) / 5
heat = np.maximum(np.clip(blur * 1.35, 0, 1), 1.0 * (crater.reshape(N, N) > 0.12))
glow = blur.copy()
for _ in range(26):
    glow = (glow + np.roll(glow, 2, 0) + np.roll(glow, -2, 0) + np.roll(glow, 2, 1) + np.roll(glow, -2, 1)) / 5
reach = lava.copy()  # 1 at the vent, falling along each stream; spread sideways so the glow follows it
for _ in range(14):
    reach = np.maximum.reduce([reach, np.roll(reach, 2, 0) * (reach == 0), np.roll(reach, -2, 0) * (reach == 0), np.roll(reach, 2, 1) * (reach == 0), np.roll(reach, -2, 1) * (reach == 0)])
reach = np.where(crater.reshape(N, N) > 0.12, 1.0, reach)
run = np.clip((1 - reach) / 0.20, 0, 1)
Hf = Hf - 0.05 * blur
idx = np.arange(N * N).reshape(N, N)
faces = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
rock, t = new_mat("rock")
at_ = lambda n: t.n("ShaderNodeAttribute", attribute_name=n).outputs["Fac"]
fr_ = t.n("ShaderNodeMapRange", {0: at_("lava_run"), 1: FRONT.of(t), 2: t.math("SUBTRACT", FRONT.of(t), 0.07), 3: 0.0, 4: 1.0}).outputs[0]
h_, gl = t.math("MULTIPLY", at_("lava_heat"), fr_), t.math("MULTIPLY", at_("lava_glow"), fr_)  # not "heat": Cycles reserves that name for volumes
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
down = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: pos, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]}, operation="NORMALIZE").outputs[0]
down = t.n("ShaderNodeVectorMath", {0: down, 1: (0, 0, -0.75)}, operation="ADD").outputs[0]
crust = None  # two noise layers slide downhill in turn and cross-fade, so the crust flows without stretching
for shift_, wt in MAPS:
    v_ = t.n("ShaderNodeVectorMath", {0: down, "Scale": shift_.of(t)}, operation="SCALE").outputs[0]
    v_ = t.n("ShaderNodeVectorMath", {0: pos, 1: v_}, operation="SUBTRACT").outputs[0]
    n_ = t.math("MULTIPLY", t.n("ShaderNodeTexNoise", {"Vector": v_, "Scale": 9.0, "Detail": 6, "Distortion": 0.8}).outputs[0], wt.of(t))
    crust = n_ if crust is None else t.math("ADD", crust, n_)
k = t.math("MULTIPLY", h_, t.n("ShaderNodeMapRange", {0: crust, 1: 0.36, 2: 0.60, 3: 0.12, 4: 1.0}).outputs[0])
cr = t.n("ShaderNodeValToRGB", {0: k})
e = cr.color_ramp.elements
e.new(0.5)
for q, (p, c) in zip(e, [(0.05, (0.35, 0.01, 0.0, 1)), (.45, (1.0, 0.13, 0.01, 1)), (1, (1.0, 0.55, 0.12, 1))]):
    q.position, q.color = p, c
em = t.math("ADD", t.math("MULTIPLY", t.math("POWER", k, 1.5), 5.5), t.math("MULTIPLY", t.math("POWER", gl, 1.5), 0.6))
nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 14.0, "Detail": 8}).outputs[0]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.030, 0.024, 0.032, 1), "Roughness": 0.72, "Normal": t.n("ShaderNodeBump", {"Height": nz, "Strength": 0.7, "Distance": 0.06}).outputs[0], "Emission Color": cr.outputs[0], "Emission Strength": em})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
me = bpy.data.meshes.new("mountain")
me.from_pydata(np.column_stack([P2[:, :2], Hf.ravel()]).tolist(), [], faces.tolist())
me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
for nme, arr in (("lava_heat", heat), ("lava_glow", glow), ("lava_run", run)):
    me.attributes.new(nme, "FLOAT", "POINT").data.foreach_set("value", arr.ravel().astype(np.float32))
me.materials.append(rock)
link(bpy.data.objects.new("mountain", me), C)
TOP = 4.35

# ---- the ash column: spheres fused into one skin, then billowed at several scales
NB = 620
u0, ang0, q0, rk = r.rand(NB), r.uniform(0, TAU, NB), np.sqrt(r.rand(NB)), r.uniform(0.7, 1.35, NB)
sv, sf = ico(3)
F_ = [tuple(i + b * len(sv) for i in f) for b in range(NB) for f in sf]


def puffs(sec):
    """Every sphere climbs the column, swelling and curling outward, and is born again in the vent."""
    k = ((u0 + sec * 0.036) % 1) ** 0.75
    w = 0.40 + 1.25 * k ** 0.8 + 2.5 * np.clip((k - 0.50) / 0.5, 0, 1) ** 1.5
    a = ang0 + 0.10 * sec * np.where(q0 > 0.5, 1, -1) * (1 - 0.6 * k)
    c = np.column_stack([0.55 * k ** 1.5 * 4.2 + np.cos(a) * q0 * w, 0.6 + np.sin(a) * q0 * w, TOP - 0.5 + 14.2 * k])
    born = np.clip(k / 0.05, 0.05, 1)
    return (sv[None] * ((0.26 + 0.62 * k) * rk * born)[:, None, None] + c[:, None]).reshape(-1, 3)


ash, t = new_mat("ash")
pz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
low = t.math("EXPONENT", t.math("MULTIPLY", t.math("MAXIMUM", t.math("SUBTRACT", pz, TOP), 0.0), -1.0))
nz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeNewGeometry").outputs["Position"], "W": t.math("MULTIPLY", T.of(t), 0.5), "Scale": 1.6, "Detail": 5}, noise_dimensions="4D").outputs[0]
pt_ = t.n("ShaderNodeNewGeometry").outputs["Pointiness"]
deep = t.n("ShaderNodeMapRange", {0: pt_, 1: 0.50, 2: 0.42}).outputs[0]
es = t.math("MULTIPLY", t.math("MULTIPLY", low, t.math("ADD", 0.25, deep)), t.math("MULTIPLY", t.math("POWER", nz, 2.0), 26.0))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.115, 0.095, 0.105, 1), "Roughness": 1.0, "Specular IOR Level": 0.05, "Emission Color": (1.0, 0.16, 0.02, 1), "Emission Strength": es})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
plume = mesh_obj("plume", puffs(20), F_, C, ash)
wind = link(bpy.data.objects.new("wind", None), C)  # the billows ride up with the ash
rm = plume.modifiers.new("fuse", "REMESH")
rm.mode, rm.voxel_size, rm.use_smooth_shade = "VOXEL", 0.045, True
for size, st, kind in ((1.25, 0.62, "VORONOI"), (0.52, 0.30, "VORONOI"), (0.22, 0.13, "VORONOI"), (0.10, 0.045, "CLOUDS")):
    tx = bpy.data.textures.new("billow", kind)
    tx.noise_scale = size
    md = plume.modifiers.new("billow", "DISPLACE")
    md.texture, md.strength, md.mid_level = tx, -st if kind == "VORONOI" else st, 0.45
    md.texture_coords, md.texture_coords_object = "OBJECT", wind

# ---- fountain: ballistic streaks in one mesh, colour cooling with age
NS = 760
sa_, sv_, su_ = r.uniform(0, TAU, NS), np.abs(r.normal(0, 1.35, NS)), r.uniform(2.6, 7.4, NS)
sl_, so_, sw_, sd_ = r.uniform(1.1, 1.7, NS), r.uniform(0, 2, NS), r.uniform(0.007, 0.021, NS), r.uniform(0.045, 0.10, NS)
ES = os.path.join(HERE_, "../src/strikes.json")
STRIKES = json.load(open(ES))
sparkm, t = new_mat("spark")
age = t.n("ShaderNodeAttribute", attribute_name="age").outputs["Fac"]
col = t.n("ShaderNodeMix", {"Factor": age, "A": (1.0, 0.52, 0.12, 1), "B": (1.0, 0.18, 0.015, 1)}, data_type="RGBA").outputs["Result"]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": col, "Strength": t.math("SUBTRACT", 26.0, t.math("MULTIPLY", age, 17.0))}).outputs[0]})
base_ = np.array([(math.cos(q), math.sin(q)) for q in np.linspace(0, TAU, 5, endpoint=False)])
prof_ = np.array([0.15, 0.7, 1.0, 0.9, 0.2])
sfaces = [(b * 25 + i * 5 + j, b * 25 + i * 5 + (j + 1) % 5, b * 25 + (i + 1) * 5 + (j + 1) % 5, b * 25 + (i + 1) * 5 + j) for b in range(NS) for i in range(4) for j in range(5)]
sparks = mesh_obj("sparks", np.zeros((NS * 25, 3)), sfaces, C, sparkm)
sparks.data.attributes.new("age", "FLOAT", "POINT")
pulse = lambda sec: 0.80 + 0.20 * np.sin(sec * 2.1) + 0.12 * np.sin(sec * 5.3 + 1)


def fountain(sec):
    n_ = np.floor((sec + so_) / sl_)
    a = (sec + so_) - n_ * sl_  # age in seconds
    jit = np.modf(np.sin((np.arange(NS) + 1) * 12.9898 + n_ * 78.233) * 43758.5453)[0]
    ang, up_ = sa_ + jit * TAU, su_ * pulse(sec - a)
    tt = a[:, None] + np.linspace(-0.5, 0.5, 5)[None] * sd_[:, None]
    out = 0.25 + sv_[:, None] * np.maximum(tt, 0)
    c = np.stack([np.cos(ang)[:, None] * out, np.sin(ang)[:, None] * out - 0.35, TOP - 0.35 + up_[:, None] * tt - 4.41 * tt ** 2], -1)
    d = c[:, -1] - c[:, 0]
    d /= np.linalg.norm(d, axis=1)[:, None]
    e1 = np.cross(d, (0, 1, 0))
    e1 /= np.linalg.norm(e1, axis=1)[:, None]
    e2 = np.cross(d, e1)
    dead = (c[:, :, 2].min(1) < TOP - 1.7) | (a < 0.03)
    w = (sw_ * np.where(dead, 0, np.clip((sl_ - a) / 0.25, 0, 1)))[:, None] * prof_[None]
    v = c[:, :, None] + w[:, :, None, None] * (base_[None, None, :, :1] * e1[:, None, None] + base_[None, None, :, 1:] * e2[:, None, None])
    sparks.data.vertices.foreach_set("co", v.astype(np.float32).ravel())
    sparks.data.attributes["age"].data.foreach_set("value", np.repeat(np.clip(a / 1.3, 0, 1), 25).astype(np.float32))
    sparks.data.update()


# ---- the sea
sea, t = new_mat("sea")
co = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeNewGeometry").outputs["Position"], "Scale": (0.8, 2.6, 1)}).outputs[0]
wv = t.math("ADD", t.n("ShaderNodeTexNoise", {"Vector": co, "W": t.math("MULTIPLY", T.of(t), 0.22), "Scale": 1.1, "Detail": 6}, noise_dimensions="4D").outputs[0], t.math("MULTIPLY", t.n("ShaderNodeTexNoise", {"Vector": co, "W": t.math("MULTIPLY", T.of(t), 0.55), "Scale": 5.0, "Detail": 4}, noise_dimensions="4D").outputs[0], 0.25))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.006, 0.008, 0.022, 1), "Roughness": 0.07, "IOR": 1.33, "Specular IOR Level": 0.8, "Normal": t.n("ShaderNodeBump", {"Height": wv, "Strength": 0.35, "Distance": 0.22}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
mesh_obj("sea", [(-120, -60, 0), (120, -60, 0), (120, 160, 0), (-120, 160, 0)], [(0, 1, 2, 3)], C, sea, smooth=False)

pl = bpy.data.lights.new("vent", "POINT")
pl.energy, pl.color, pl.shadow_soft_size = 700, (1, 0.30, 0.05), 0.5
link(bpy.data.objects.new("vent", pl), C).location = (0, -1.5, TOP + 1.0)
softbox(sc, (-22, -6, 9), (0, 0, 7), 14, 3000, "#FF7E9A")   # last light of the sunset
softbox(sc, (20, 10, 16), (1, 0, 9), 14, 2600, "#7A6CFF")
cam = camera(sc, (0.6, -29, 1.7), (0.6, 0, 6.35), fov=37)
bl = bpy.data.lights.new("bolt", "POINT")  # lightning lights the ash it runs through
bl.color, bl.shadow_soft_size = (0.55, 0.42, 1.0), 0.6
bolt = link(bpy.data.objects.new("bolt", bl), C)


def update(f):
    sec = f / 30
    T.set(sec)
    FRONT.set(path({0: 0.10, 90: 0.24, 380: 1.09, 599: 1.09}, f))
    for i, (sh, wt) in enumerate(MAPS):
        ph = (sec / 3.2 + i * 0.5) % 1
        sh.set((ph - 0.5) * 0.95)
        wt.set(1 - abs(2 * ph - 1))
    wind.location = (0.045 * sec, 0, 0.36 * sec)
    plume.data.vertices.foreach_set("co", puffs(sec).astype(np.float32).ravel())
    plume.data.update()
    fountain(sec + 10)
    pl.energy = 700 * float(pulse(sec + 10)) * (1 + 0.08 * math.sin(f * 1.7))
    g = sum(math.exp(-(f - s_["f"]) / 3.2) * (0.55 if f - s_["f"] == 2 else 1) * s_["g"] for s_ in STRIKES if 0 <= f - s_["f"] < 24)
    near_ = min(STRIKES, key=lambda s_: abs(f - s_["f"] - 5))
    bl.energy, bolt.location = 2300 * g, near_["at"]
    # start close on the vent, pull back to the whole mountain
    cam.location = path({0: (0.2, -24, 3.4), 260: (0.55, -28.4, 1.85), 599: (0.6, -29, 1.7)}, f)
    aim(cam, Vector(path({0: (0.15, 0, 5.2), 260: (0.55, 0, 6.25), 599: (0.6, 0, 6.35)}, f)))
    cam.data.angle_y = math.radians(path({0: 20, 260: 35.6, 599: 37}, f))


animate(update)
