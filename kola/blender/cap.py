"""Kola cap: ground-level close-up of the rusty welded metal lid (about 40 cm across) in a cracked concrete pad,
snow, gravel and broken concrete round it, an abandoned wall soft behind. Overcast, light snow. Slow push-in with a
slight orbit. EEVEE. No text. Env as kit.animate, plus TOTAL (frames, default 484). Cap centre is the origin."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../templates/blender"))
sys.path.insert(0, HERE_)
from kit import *
from common import *

N_ = TOTAL(484)
sc, C = setup("EEVEE", samples=16, look="AgX - Medium High Contrast", exposure=0.0)
r = np.random.RandomState(8)

t = NT(sc.world.node_tree)
z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
sky = t.n("ShaderNodeMix", {"Factor": t.math("MAXIMUM", z, 0.0), "A": (*lin("#B8BEC6"), 1), "B": (*lin("#8C939C"), 1)}, data_type="RGBA").outputs["Result"]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": sky, "Strength": 1.6}).outputs[0]})
sun = bpy.data.lights.new("sun", "SUN")
sun.energy, sun.color, sun.angle = 0.8, lin("#E6EAF0"), math.radians(25)  # soft overcast: big blurry sun
link(bpy.data.objects.new("sun", sun), C).rotation_euler = (math.radians(40), 0, math.radians(30))

# ---- ground: frozen gravel with drifts of snow
NG = 160
gx, gy = np.meshgrid(np.linspace(-14, 14, NG), np.linspace(-10, 18, NG), indexing="ij")
P = np.column_stack([gx.ravel(), gy.ravel(), np.zeros(NG * NG)])
gz = 0.05 * smooth_noise(P, 2, 0.8) + 0.12 * smooth_noise(P, 3, 0.25) - 0.02
idx = np.arange(NG * NG).reshape(NG, NG)
faces = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
gm, t = new_mat("ground")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
vor = t.n("ShaderNodeTexVoronoi", {"Vector": pos, "Scale": 28.0})
grav = t.n("ShaderNodeValToRGB", {0: vor.outputs["Distance"]})
grav.color_ramp.elements[0].color = (*lin("#3B3936"), 1)
grav.color_ramp.elements[1].color = (*lin("#7D7A74"), 1)
snowm = t.n("ShaderNodeMapRange", {0: t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 0.9, "Detail": 4, "Roughness": 0.6}).outputs[0], 1: 0.48, 2: 0.56}).outputs[0]
col = t.n("ShaderNodeMix", {"Factor": snowm, "A": grav.outputs[0], "B": (*lin("#E8EDF2"), 1)}, data_type="RGBA").outputs["Result"]
bmp = t.math("ADD", t.math("MULTIPLY", t.math("SUBTRACT", 1.0, vor.outputs["Distance"]), t.math("SUBTRACT", 1.0, snowm)), t.math("MULTIPLY", snowm, 0.3))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": 0.9, "Normal": t.n("ShaderNodeBump", {"Height": bmp, "Strength": 0.6, "Distance": 0.02}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
mesh_obj("ground", np.column_stack([P[:, :2], gz]), faces, C, gm)

# ---- concrete pad, cracked, rust running off the lid
pad, t = new_mat("concrete")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
sp = t.n("ShaderNodeSeparateXYZ", {0: pos})
cn = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 6.0, "Detail": 3}).outputs[0]
ccol = t.n("ShaderNodeMix", {"Factor": cn, "A": (*lin("#6E6C68"), 1), "B": (*lin("#A39F98"), 1)}, data_type="RGBA").outputs["Result"]
rad = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: pos, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]}, operation="LENGTH").outputs["Value"]
ang = t.n("ShaderNodeMath", {0: sp.outputs[1], 1: sp.outputs[0]}, operation="ARCTAN2").outputs[0]
streak = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", ang, 1.2), 1: t.math("MULTIPLY", rad, 1.5)}).outputs[0], "Scale": 2.5, "Detail": 3}).outputs[0]
rust_run = t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: rad, 1: 0.2, 2: 0.65, 3: 1.0, 4: 0.0}).outputs[0], t.n("ShaderNodeMapRange", {0: streak, 1: 0.45, 2: 0.65}).outputs[0])
ccol = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", rust_run, 0.6), "A": ccol, "B": (*lin("#5A3220"), 1)}, data_type="RGBA").outputs["Result"]
dpos = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 3.0, "Detail": 2}).outputs["Color"], 1: (0.25, 0.25, 0.25), 2: pos}, operation="MULTIPLY_ADD").outputs[0]
edge = t.n("ShaderNodeTexVoronoi", {"Vector": dpos, "Scale": 1.3}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
cmask = t.n("ShaderNodeMapRange", {0: t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.8}).outputs[0], 1: 0.44, 2: 0.52}).outputs[0]
crk = t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: edge, 1: 0.0, 2: 0.014, 3: 1.0, 4: 0.0}).outputs[0], cmask)
ccol = t.n("ShaderNodeMix", {"Factor": crk, "A": ccol, "B": (0.02, 0.02, 0.02, 1)}, data_type="RGBA").outputs["Result"]
psnow = t.n("ShaderNodeMapRange", {0: t.math("ADD", t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 2.5, "Detail": 3}).outputs[0], t.math("MULTIPLY", rad, 0.25)), 1: 0.68, 2: 0.74}).outputs[0]
ccol = t.n("ShaderNodeMix", {"Factor": psnow, "A": ccol, "B": (*lin("#E9EEF3"), 1)}, data_type="RGBA").outputs["Result"]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": ccol, "Roughness": 0.92, "Normal": t.n("ShaderNodeBump", {"Height": t.math("SUBTRACT", cn, t.math("MULTIPLY", crk, 0.5)), "Strength": 0.5, "Distance": 0.01}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
# pad outline with a broken, chipped edge
na = 90
aa = np.arange(na) * TAU / na
sq = 0.95 / np.maximum(np.abs(np.cos(aa)), np.abs(np.sin(aa)))
sq *= 1 + 0.06 * np.array([smooth_noise(np.array([[math.cos(x) * 3, math.sin(x) * 3, 0]]), 21, 1.0)[0] for x in aa]) - 0.12 * (r.rand(na) > 0.85)
outline = np.column_stack([np.cos(aa) * sq, np.sin(aa) * sq])
plate("pad", outline, [ring(0.205, 48)], 0.16, 0.012, pad, C, z=0.02)

# ---- the lid: rusty plate, weld bead, bolts, a welded strap across
rust, t = new_mat("rust")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
n1 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 18.0, "Detail": 4, "Roughness": 0.65}).outputs[0]
n2 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 4.0, "Detail": 2}).outputs[0]
rc = t.n("ShaderNodeValToRGB", {0: t.math("ADD", t.math("MULTIPLY", n1, 0.7), t.math("MULTIPLY", n2, 0.5))})
e = rc.color_ramp.elements
for _ in range(3):
    e.new(0.5)
for q, (p, c) in zip(e, [(0.30, "#1A120E"), (.40, "#3A2216"), (.50, "#5A2E17"), (.60, "#84441E"), (.72, "#38332F")]):
    q.position, q.color = p, (*lin(c), 1)
metal = t.n("ShaderNodeMapRange", {0: t.math("ADD", t.math("MULTIPLY", n1, 0.7), t.math("MULTIPLY", n2, 0.5)), 1: 0.68, 2: 0.78, 3: 0.0, 4: 0.6}).outputs[0]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": rc.outputs[0], "Roughness": t.math("SUBTRACT", 0.92, t.math("MULTIPLY", metal, 0.5)), "Metallic": metal,
                                     "Normal": t.n("ShaderNodeBump", {"Height": n1, "Strength": 0.8, "Distance": 0.004}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
weld, t, bw = pbr("weld", "#3A2A22", 0.7, 0.4)
lid = plate("lid", ring(0.2, 96), [], 0.035, 0.006, rust, C, z=0.118)
plate("lid_boss", ring(0.075, 64), [], 0.03, 0.006, rust, C, z=0.145)
sv, sf = ico(2)
beads = []
for i in range(150):  # weld bead where the lid meets the pad, lumpy
    x = i * TAU / 150
    s = np.array((0.012, 0.012, 0.008)) * r.uniform(0.85, 1.2)
    beads.append((sv * s + np.array((math.cos(x) * 0.203, math.sin(x) * 0.203, 0.103)), sf))
for i in range(60):  # weld seam across, holding a strap
    x = -0.18 + 0.36 * i / 59
    for yy in (-0.03, 0.03):
        beads.append((sv * np.array((0.007, 0.007, 0.005)) * r.uniform(0.8, 1.2) + np.array((x, yy, 0.137)), sf))
mesh_obj("welds", *merge(beads), C, weld)
mesh_obj("strap", *box((0, 0, 0.142), (0.37, 0.05, 0.012)), C, rust, smooth=False)
bolts = []
hv = [(math.cos(k * TAU / 6) * 0.016, math.sin(k * TAU / 6) * 0.016) for k in range(6)]
for i in range(8):
    x = (i + 0.5) * TAU / 8
    c = np.array((math.cos(x) * 0.165, math.sin(x) * 0.165))
    for zz0, zz1, s in ((0.136, 0.152, 1.0), (0.152, 0.17, 0.55)):  # hex head, then the stud
        v = [(c[0] + p[0] * s, c[1] + p[1] * s, zz) for zz in (zz0, zz1) for p in hv]
        f = [(j, (j + 1) % 6, 6 + (j + 1) % 6, 6 + j) for j in range(6)] + [tuple(range(6))[::-1], tuple(range(6, 12))]
        bolts.append((v, f))
mesh_obj("bolts", *merge(bolts), C, rust, smooth=False)

# ---- debris: broken concrete chunks, gravel, a bent rebar, snow lumps
chunks = []
for i in range(14):
    a_, d_ = r.uniform(0, TAU), r.uniform(1.15, 3.2)
    if -2.3 < a_ < -0.9 and d_ < 1.8:
        continue  # keep the camera's way in clear
    v, f = box((0, 0, 0), r.uniform(0.08, 0.35, 3) * (1, 1, 0.5))
    v = v * (1 + 0.15 * r.uniform(-1, 1, v.shape))
    rot = Matrix.Rotation(r.uniform(0, TAU), 3, "Z") @ Matrix.Rotation(r.uniform(-0.4, 0.4), 3, "X")
    v = np.array([rot @ Vector(p) for p in v]) + np.array((math.cos(a_) * d_, math.sin(a_) * d_, 0.03))
    chunks.append((v, f))
mesh_obj("chunks", *merge(chunks), C, pad, smooth=False)
stones, t, _ = pbr("stones", "#5C5953", 0.85)
gr = []
gv, gf = ico(1)
for i in range(900):
    a_, d_ = r.uniform(0, TAU), 0.95 + r.exponential(1.4)
    s = r.uniform(0.008, 0.035) * np.array((1, r.uniform(0.6, 1), r.uniform(0.4, 0.7)))
    gr.append((gv * s + np.array((math.cos(a_) * d_, math.sin(a_) * d_, 0.0)), gf))
mesh_obj("gravel", *merge(gr), C, stones)
steel, _, _ = pbr("rebar", "#4A2C1C", 0.8, 0.5)
pts = [(1.25, 0.9, 0.02), (1.6, 1.05, 0.05), (1.85, 1.35, 0.25), (1.9, 1.5, 0.55)]
mesh_obj("rebar", *struts(list(zip(pts[:-1], pts[1:])), 0.008, 8), C, steel)
snowmat, _, _ = pbr("snowlump", "#EEF2F6", 0.85)
lumps = [(sv * np.array((r.uniform(0.2, 0.7), r.uniform(0.2, 0.6), r.uniform(0.05, 0.12))) + np.array((x, y, 0)), sf) for x, y in [(-1.5, 1.2), (1.3, -1.6), (2.4, 2.0), (-2.6, 3.4), (-1.2, -1.4), (0.9, 2.9)]]
mesh_obj("lumps", *merge(lumps), C, snowmat)

# ---- abandoned building behind: concrete wall with dark broken windows, rusty pipe
wall, t = new_mat("wall")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
sp = t.n("ShaderNodeSeparateXYZ", {0: pos})
panel = t.n("ShaderNodeTexBrick", {"Vector": t.n("ShaderNodeCombineXYZ", {0: sp.outputs[0], 1: sp.outputs[2]}).outputs[0], "Color1": (*lin("#8E8A84"), 1), "Color2": (*lin("#77736D"), 1), "Mortar": (*lin("#4A4744"), 1), "Scale": 0.35, "Mortar Size": 0.01}).outputs[0]
stain = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": pos, "Scale": (3, 3, 0.4)}).outputs[0], "Scale": 1.2, "Detail": 2}).outputs[0]
wc = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", stain, 0.6), "A": panel, "B": (*lin("#3E3B37"), 1)}, data_type="RGBA").outputs["Result"]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": wc, "Roughness": 0.95}).outputs[0]})
WY = 7.5
mesh_obj("wall", [(-14, WY, -0.2), (14, WY, -0.2), (14, WY, 8), (-14, WY, 8)], [(0, 1, 2, 3)], C, wall, smooth=False)
dark, _, _ = pbr("void", "#0B0C0E", 0.9)
mesh_obj("windows", *merge([box((x, WY - 0.02, zz), (1.3, 0.05, 1.5)) for x in (-6, -3, 0.5, 4, 7) for zz in (1.6, 4.6)] + [box((-1.5, WY - 0.02, 1.2), (2.2, 0.05, 2.6))]), C, dark, smooth=False)
mesh_obj("pipe", *struts([((-14, WY - 0.3, 3.2), (14, WY - 0.3, 3.2)), ((2.5, WY - 0.3, 3.2), (2.5, WY - 0.3, 0))], 0.12, 12), C, steel)

# light snow
NF = 900
fl0 = np.column_stack([r.uniform(-2.5, 2.5, NF), r.uniform(0.3, 6, NF), r.uniform(0, 3, NF)])
fv, ff = ico(1)
flm, t = new_mat("flake")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": (1, 1, 1, 1), "Roughness": 0.6, "Emission Color": (1, 1, 1, 1), "Emission Strength": 0.6}).outputs[0]})
flakes = mesh_obj("flakes", np.zeros((NF * len(fv), 3)), [tuple(i + k * len(fv) for i in f) for k in range(NF) for f in ff], C, flm)
flakes.visible_shadow = False
fsz = r.uniform(0.003, 0.008, NF)

FOCUS = (0, 0, 0.13)
cam = camera(sc, (0, -1.6, 0.5), FOCUS, fov=32, fstop=2.2)
cam.data.clip_start = 0.01
cam.data.shift_y = -0.07  # lid sits a little above centre, calm ground under it for captions


def update(f):
    k = f / max(N_ - 1, 1)
    sec = f / 30
    a_ = math.radians(path({0: -112, 1: -80}, k))
    d_ = path({0: 1.75, 1: 1.3}, k)
    h_ = path({0: 0.52, 1: 0.42}, k)
    cam.location = Vector((math.cos(a_) * d_, math.sin(a_) * d_, h_))
    aim(cam, Vector(FOCUS))
    refocus(cam, FOCUS)
    p = fl0.copy()
    p[:, 2] = (fl0[:, 2] - sec * 0.35) % 3.0
    p[:, 0] += 0.08 * np.sin(sec * 0.9 + fl0[:, 1] * 3)
    p[:, 1] += 0.05 * np.sin(sec * 0.6 + fl0[:, 0] * 2)
    v = (fv[None] * fsz[:, None, None] + p[:, None]).reshape(-1, 3)
    flakes.data.vertices.foreach_set("co", v.astype(np.float32).ravel())
    flakes.data.update()


animate(update, N_)
