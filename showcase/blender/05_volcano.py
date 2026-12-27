"""05: erupting volcano, Cycles, transparent sky so Remotion can put type between the sky and the ash."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../templates/blender"))
from kit import *

sc, C = setup(samples=220, look="AgX - Medium High Contrast", exposure=0.3, transparent=True)
r = np.random.RandomState(6)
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
Hf = Hf - 0.05 * blur
idx = np.arange(N * N).reshape(N, N)
faces = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
rock, t = new_mat("rock")
at_ = lambda n: t.n("ShaderNodeAttribute", attribute_name=n).outputs["Fac"]
h_, gl = at_("lava_heat"), at_("lava_glow")  # not "heat": Cycles reserves that name for volumes
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
crust = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 9.0, "Detail": 6, "Distortion": 0.8}).outputs[0]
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
for nme, arr in (("lava_heat", heat), ("lava_glow", glow)):
    me.attributes.new(nme, "FLOAT", "POINT").data.foreach_set("value", arr.ravel().astype(np.float32))
me.materials.append(rock)
link(bpy.data.objects.new("mountain", me), C)
TOP = 4.35

# ---- the ash column: spheres fused into one skin, then billowed at several scales
cen, rad = [], []
for i in range(520):
    k = r.rand() ** 0.75
    zc = TOP - 0.5 + 11.8 * k
    lean = 0.55 * k ** 1.5 * 4.2
    w = 0.40 + 1.25 * k ** 0.8 + 2.5 * np.clip((k - 0.50) / 0.5, 0, 1) ** 1.5
    a, q = r.uniform(0, TAU), math.sqrt(r.rand())
    cen.append((lean + math.cos(a) * q * w, 0.6 + math.sin(a) * q * w, zc))
    rad.append((0.26 + 0.62 * k) * r.uniform(0.7, 1.35))
parts, F_, n0 = [], [], 0
sv, sf = ico(3)
for c, q in zip(cen, rad):
    parts.append(sv * q + c)
    F_ += [tuple(i + n0 for i in f) for f in sf]
    n0 += len(sv)
ash, t = new_mat("ash")
pz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
low = t.math("EXPONENT", t.math("MULTIPLY", t.math("MAXIMUM", t.math("SUBTRACT", pz, TOP), 0.0), -1.0))
nz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeNewGeometry").outputs["Position"], "Scale": 1.6, "Detail": 5}).outputs[0]
pt_ = t.n("ShaderNodeNewGeometry").outputs["Pointiness"]
deep = t.n("ShaderNodeMapRange", {0: pt_, 1: 0.50, 2: 0.42}).outputs[0]
es = t.math("MULTIPLY", t.math("MULTIPLY", low, t.math("ADD", 0.25, deep)), t.math("MULTIPLY", t.math("POWER", nz, 2.0), 26.0))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.115, 0.095, 0.105, 1), "Roughness": 1.0, "Specular IOR Level": 0.05, "Emission Color": (1.0, 0.16, 0.02, 1), "Emission Strength": es})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
plume = mesh_obj("plume", np.concatenate(parts), F_, C, ash)
rm = plume.modifiers.new("fuse", "REMESH")
rm.mode, rm.voxel_size, rm.use_smooth_shade = "VOXEL", 0.045, True
for size, st, kind in ((1.25, 0.62, "VORONOI"), (0.52, 0.30, "VORONOI"), (0.22, 0.13, "VORONOI"), (0.10, 0.045, "CLOUDS")):
    tx = bpy.data.textures.new("billow", kind)
    tx.noise_scale = size
    md = plume.modifiers.new("billow", "DISPLACE")
    md.texture, md.strength, md.mid_level, md.texture_coords = tx, -st if kind == "VORONOI" else st, 0.45, "GLOBAL"

# ---- fountain: ballistic streaks
glowm = pbr("spark", "#FF7A20", 0.5, 0.0, Emission_Color=(1.0, 0.27, 0.03, 1), Emission_Strength=22.0)[0]
hotm = pbr("spark2", "#FFC060", 0.5, 0.0, Emission_Color=(1.0, 0.52, 0.12, 1), Emission_Strength=34.0)[0]
for i in range(620):
    a, sp_, up = r.uniform(0, TAU), abs(r.normal(0, 1.35)), r.uniform(2.6, 7.4)
    t0, dt = r.uniform(0.05, 1.5), r.uniform(0.025, 0.075)
    tt = np.linspace(t0, t0 + dt, 6)
    q = np.column_stack([math.cos(a) * (0.25 + sp_ * tt), math.sin(a) * (0.25 + sp_ * tt) - 0.35, TOP - 0.35 + up * tt - 4.9 * tt ** 2 * 0.9])
    if q[:, 2].min() < TOP - 1.7:
        continue
    cu = bpy.data.curves.new("spark", "CURVE")
    cu.dimensions, cu.bevel_depth = "3D", r.uniform(0.008, 0.026)
    s = cu.splines.new("POLY")
    s.points.add(5)
    for j, p_ in enumerate(s.points):
        p_.co, p_.radius = (*q[j], 1), (0.3, 0.7, 1, 1, 0.9, 0.5)[j]
    cu.materials.append(hotm if t0 < 0.35 else glowm)
    link(bpy.data.objects.new("spark", cu), C)

# ---- the sea
sea, t = new_mat("sea")
co = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeNewGeometry").outputs["Position"], "Scale": (0.8, 2.6, 1)}).outputs[0]
wv = t.math("ADD", t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 1.1, "Detail": 6}).outputs[0], t.math("MULTIPLY", t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 5.0, "Detail": 4}).outputs[0], 0.25))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.006, 0.008, 0.022, 1), "Roughness": 0.07, "IOR": 1.33, "Specular IOR Level": 0.8, "Normal": t.n("ShaderNodeBump", {"Height": wv, "Strength": 0.35, "Distance": 0.22}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
mesh_obj("sea", [(-120, -60, 0), (120, -60, 0), (120, 160, 0), (-120, 160, 0)], [(0, 1, 2, 3)], C, sea, smooth=False)

pl = bpy.data.lights.new("vent", "POINT")
pl.energy, pl.color, pl.shadow_soft_size = 700, (1, 0.30, 0.05), 0.5
link(bpy.data.objects.new("vent", pl), C).location = (0, -1.5, TOP + 1.0)
softbox(sc, (-22, -6, 9), (0, 0, 7), 14, 3000, "#FF7E9A")   # last light of the sunset
softbox(sc, (20, 10, 16), (1, 0, 9), 14, 2600, "#7A6CFF")
camera(sc, (0.6, -29, 1.7), (0.6, 0, 6.35), fov=37)
