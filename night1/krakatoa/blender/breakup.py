"""Krakatoa cut in half: cracks light up (0-20), the top is blown off in chunks (22), the middle falls into the sea (26-56). 72 frames. No text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kraklib import *

N_ = TOTAL(72)
BOOM = 21
sc, C = setup("EEVEE", samples=20, look="AgX - Punchy", exposure=0.25, size=(1080, 1920))
T, RING, HEAT, STR, CRACK = Clock(), Clock(), Clock(), Clock(), Clock()
sky(sc, [(0, "#FFC277"), (.09, "#FFD9A6"), (.22, "#8FE0DC"), (.55, "#3FB4CE"), (1, "#1E7FB0")], ambient=0.75, tint="#8CC4D6")
sun(sc, (-14, -12, 7), 4.4, "#FFC08A", 3)
sea(C, T, RING, "#0A7F95", "#4FE0CF", "#FFD2A0", shore=5.6, emit=0.35, y0=0.0)
TOP, FLOOR = 4.4, -12.5
NX, NY = 460, 170
P2, F_ = grid(NX, NY, -14, 14, 0, 8.5)
rr = np.hypot(P2[:, 0], P2[:, 1])
z0 = height(P2, top=5.9, spread=3.0, crater=0.6, depth=0.9) - 0.42 * np.clip(rr - 5.6, 0, None) ** 1.1
bowl = np.exp(-((rr / 3.3) ** 4)) * (1 + 0.10 * smooth_noise(np.column_stack([P2, 0 * rr]), 4, 1.6))
top_ = mesh_obj("half", np.column_stack([P2, z0]), F_.tolist(), C, rock("slope", HEAT, TOP, vent=0.55))

# ---- the cut face, with layers, magma chamber, pipe and cracks
m, t = new_mat("face")
at_ = lambda n: t.n("ShaderNodeAttribute", attribute_name=n).outputs["Fac"]
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
sp = t.n("ShaderNodeSeparateXYZ", {0: pos})
x, z = sp.outputs[0], sp.outputs[2]
nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.1, "Detail": 5}).outputs[0]
w = t.math("MULTIPLY", t.math("SUBTRACT", nz, 0.5), 1.5)
lay = t.math("FRACT", t.math("MULTIPLY", t.math("ADD", at_("depth"), w), 0.62))
rp = t.n("ShaderNodeValToRGB", {0: lay})
rp.color_ramp.interpolation = "CONSTANT"
e = rp.color_ramp.elements
for _ in range(4):
    e.new(.5)
for q, (p_, c_) in zip(e, [(0, "#8A5238"), (.22, "#5B3A34"), (.4, "#B07A4E"), (.58, "#6E4A42"), (.74, "#94644A"), (.9, "#45302F")]):
    q.position, q.color = p_, (*lin(c_), 1)
dx = t.math("DIVIDE", t.math("ADD", x, t.math("MULTIPLY", w, 0.35)), 4.1)
dz = t.math("DIVIDE", t.math("ADD", t.math("ADD", z, 5.0), t.math("MULTIPLY", w, 0.3)), 1.75)
cham = t.n("ShaderNodeMapRange", {0: t.math("ADD", t.math("MULTIPLY", dx, dx), t.math("MULTIPLY", dz, dz)), 1: 1.06, 2: 0.86}).outputs[0]
pipe = t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: t.math("ABSOLUTE", t.math("ADD", x, t.math("MULTIPLY", w, 0.42))), 1: 0.46, 2: 0.32}).outputs[0], t.math("GREATER_THAN", z, -5.0))
hot = t.math("MAXIMUM", cham, pipe)
vor = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeVectorMath", {0: pos, 1: t.n("ShaderNodeCombineXYZ", {0: w, 1: 0.0, 2: w}).outputs[0]}, operation="ADD").outputs[0], "Scale": 0.62}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
rad = t.n("ShaderNodeVectorMath", {0: pos, 1: (0, 0, 1.0)}, operation="DISTANCE").outputs["Value"]
crk = t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: vor, 1: 0.055, 2: 0.012}).outputs[0], t.n("ShaderNodeMapRange", {0: rad, 1: CRACK.of(t), 2: t.math("SUBTRACT", CRACK.of(t), 0.8)}).outputs[0])
near = t.n("ShaderNodeMapRange", {0: t.math("ADD", t.math("MULTIPLY", dx, dx), t.math("MULTIPLY", dz, dz)), 1: 2.6, 2: 0.9}).outputs[0]
k = t.math("MAXIMUM", hot, t.math("MULTIPLY", crk, 0.9))
swirl = t.n("ShaderNodeTexNoise", {"Vector": pos, "W": T.of(t), "Scale": 1.3, "Detail": 5, "Distortion": 1.2}, noise_dimensions="4D").outputs[0]
em = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", k, t.n("ShaderNodeMapRange", {0: swirl, 1: 0.35, 2: 0.65, 3: 0.1, 4: 1.0}).outputs[0]), "A": (1.0, 0.03, 0.0, 1), "B": (1.0, 0.27, 0.008, 1)}, data_type="RGBA").outputs["Result"]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": t.n("ShaderNodeMix", {"Factor": k, "A": rp.outputs[0], "B": (0.02, 0.002, 0, 1)}, data_type="RGBA").outputs["Result"], "Roughness": 0.9, "Specular IOR Level": 0.1, "Emission Color": em, "Emission Strength": t.math("ADD", t.math("MULTIPLY", k, 1.25), t.math("MULTIPLY", near, 0.16)), "Normal": t.n("ShaderNodeBump", {"Height": t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 7.0, "Detail": 7}).outputs[0], "Strength": 0.6, "Distance": 0.15}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
SX, SZ = NX, 60
fx = np.linspace(-14, 14, SX)
idx = np.arange(SX * SZ).reshape(SX, SZ)
FF = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
face = mesh_obj("face", np.zeros((SX * SZ, 3)), FF.tolist(), C, m, smooth=False)
face.data.attributes.new("depth", "FLOAT", "POINT")
wm, wt = new_mat("waterface")
zz = wt.n("ShaderNodeSeparateXYZ", {0: wt.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
wc = wt.n("ShaderNodeMix", {"Factor": wt.n("ShaderNodeMapRange", {0: zz, 1: 0.0, 2: -3.5}).outputs[0], "A": (*lin("#35C6CF"), 1), "B": (*lin("#0A4C78"), 1)}, data_type="RGBA").outputs["Result"]
wt.n("ShaderNodeOutputMaterial", {0: wt.n("ShaderNodeBsdfPrincipled", {"Base Color": wc, "Roughness": 0.3, "Emission Color": wc, "Emission Strength": 0.35}).outputs[0]})
wf = np.arange(SX * 2).reshape(SX, 2)
water = mesh_obj("water", np.zeros((SX * 2, 3)), np.stack([wf[:-1, 0], wf[1:, 0], wf[1:, 1], wf[:-1, 1]], -1).tolist(), C, wm, smooth=False)

ash = cloud_mat("ash", "#8F8C92", "#37353C", 0, HEAT, reach=3.6, fire=2.4, vent_z=TOP - 0.6)
NC = 220
col = Puffs(NC, ash, C, 1)
r = np.random.RandomState(8)
u, an, q, rk = r.rand(NC), r.uniform(0, TAU, NC), np.sqrt(r.rand(NC)), r.uniform(.75, 1.3, NC)
D = dome(C, STR)
bombs = Bombs(90, C, (0, 0.3, 2.6), speed=(9, 19), life=2.4, start=(BOOM / 30 - 0.02, BOOM / 30 + 0.12), loop=False)
rk_mat = rock("chunk", HEAT, 99, green=False, vent=0.0)
NK = 46
chunks = Puffs(NK, rk_mat, C, 3, sub=4)
ca, ce, cs, cz = r.uniform(0, TAU, NK), np.radians(r.uniform(35, 85, NK)), r.uniform(6, 15, NK), r.uniform(.22, .75, NK)
vent = bpy.data.lights.new("vent", "POINT")
vent.use_shadow = False
vent.color, vent.shadow_soft_size = (1, .32, .06), .8
link(bpy.data.objects.new("vent", vent), C).location = (0, -2.6, 3.6)
cam = camera(sc, (0, -27, 2.8), (0, 0, 1.6), fov=45)
bloom(sc, 1.6, 5)


def update(f):
    sec = f / 30
    T.set(sec + 3)
    age = f - BOOM
    blown = 1.0 if age >= 0 else 0.0
    fall = float(ramp(f, BOOM + 3, 58, lambda t_: t_ * t_ * (3 - 2 * t_)))
    sag = 0.5 * float(ramp(f, 6, BOOM))
    lim = 2.7 + 0.45 * smooth_noise(np.column_stack([P2, 0 * rr]), 9, 2.4)
    zt = np.minimum(z0, lim) if blown else z0 + 0.25 * sag * np.exp(-(rr / 2.0) ** 2)
    zt = zt - bowl * 6.4 * fall
    co = np.column_stack([P2, zt]).astype(np.float32)
    top_.data.vertices.foreach_set("co", co.ravel())
    top_.data.update()
    edge = zt.reshape(NX, NY)[:, 0]
    s_ = np.linspace(0, 1, SZ)
    fz = FLOOR + (edge[:, None] - FLOOR) * s_[None]
    face.data.vertices.foreach_set("co", np.stack([np.repeat(fx[:, None], SZ, 1), np.zeros((SX, SZ)), fz], -1).astype(np.float32).ravel())
    face.data.attributes["depth"].data.foreach_set("value", (z0.reshape(NX, NY)[:, 0][:, None] - (fz + 6.4 * fall * bowl.reshape(NX, NY)[:, 0][:, None])).astype(np.float32).ravel())
    face.data.update()
    lo = np.minimum(edge, 0.0)
    lo = np.where((np.abs(fx) < 5) & (f < BOOM + 14), 0.0, lo)
    water.data.vertices.foreach_set("co", np.stack([np.repeat(fx[:, None], 2, 1), np.full((SX, 2), -0.03), np.stack([lo, 0 * lo], 1)], -1).astype(np.float32).ravel())
    water.data.update()
    CRACK.set(0.5 + 8.5 * float(ramp(f, 0, 18, out_quad)))
    HEAT.set(0.9 + 0.9 * hit(f, BOOM, 10) + 0.1 * math.sin(f * 0.8))
    vent.energy = 600 + 2600 * hit(f, BOOM, 9)
    R = 0.6 + 1.05 * max(age, 0)
    D.hide_render = age < 0 or age > 34
    D.scale = (R, R, R)
    STR.set(math.exp(-max(0, age - 6) / 14))
    RING.set(R if age >= 0 else -20)
    es = sec + (1.4 * (1 - math.exp(-age / 9)) if age >= 0 else 0)
    for i in range(NC):
        column(col, es, i, u[i], an[i], q[i], rk[i], 3.0 - 2.4 * fall * (age > 0), rate=0.07, w0=0.55 + 1.3 * blown * float(ramp(f, BOOM, BOOM + 12, out_quad)))
    bombs.pose(sec)
    for i in range(NK):
        a = age / 30
        if a < 0:
            chunks.pose(i, (0, 0, 0), 0, sec)
            continue
        p_ = (math.cos(ca[i]) * (0.4 + math.cos(ce[i]) * cs[i] * a), 0.2 + 0.7 * math.sin(ca[i]) * math.cos(ce[i]) * cs[i] * a, 2.8 + math.sin(ce[i]) * cs[i] * a - 5.5 * a * a)
        chunks.pose(i, p_, cz[i] if p_[2] > -0.6 else 0, sec * 9)
    j = 0.03 * float(ramp(f, 0, BOOM)) + 0.10 * hit(f, BOOM, 9)
    cam.location = (j * math.sin(f * 2.3), -27 + 1.6 * float(ramp(f, 0, 71)), 2.8 + j * math.cos(f * 2.9))
    aim(cam, (0, 0, 1.6))


animate(update, N_)
