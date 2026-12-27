"""Kola shaft: the camera falls down inside the borehole, looking down. Rough banded rock walls; cool grey granite,
then the heat beat (walls glow orange-red, strongest ~28-56% of the shot), then it cools to dark, cracked, wet rock
with glints (last ~44%). EEVEE. No text. Env as kit.animate, plus TOTAL (frames, default 1055)."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../templates/blender"))
sys.path.insert(0, HERE_)
from kit import *
from common import *

N_ = TOTAL(1055)
sc, C = setup("EEVEE", samples=16, look="AgX - Medium High Contrast", exposure=0.2)
r = np.random.RandomState(5)
HEAT, WET = Clock(), Clock()
L, R = 240.0, 1.0  # tube length and radius (stylised: the hole is "23 cm", the camera is tiny)
TRAVEL = 205.0

t = NT(sc.world.node_tree)
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": (0.0, 0.0, 0.0, 1), "Strength": 0.0}).outputs[0]})

# ---- the tube: rough rock, displaced in numpy
NA, NZ = 72, 2400
a = np.arange(NA) * TAU / NA
zs = np.linspace(2.0, -L, NZ)
A, Z = np.meshgrid(a, zs, indexing="ij")
U = np.column_stack([np.cos(A.ravel()), np.sin(A.ravel()), Z.ravel()])
P3 = np.column_stack([U[:, 0] * 2, U[:, 1] * 2, U[:, 2]])
rad = R * (1 + 0.10 * smooth_noise(P3 * 0.7, 11, 1.0) + 0.045 * smooth_noise(P3 * 2.2, 12, 1.0) + 0.02 * smooth_noise(P3 * 6, 13, 1.0))
V = np.column_stack([U[:, 0] * rad, U[:, 1] * rad, U[:, 2]])
idx = np.arange(NA * NZ).reshape(NA, NZ)
nxt = np.roll(idx, -1, 0)
faces = np.stack([idx[:, :-1], idx[:, 1:], nxt[:, 1:], nxt[:, :-1]], -1).reshape(-1, 4)

rock, t = new_mat("rock")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
sp = t.n("ShaderNodeSeparateXYZ", {0: pos})
depth = t.math("DIVIDE", t.math("MULTIPLY", sp.outputs[2], -1.0), TRAVEL)  # 0 at the top, 1 where the camera ends
# strata: tilted bands, uneven widths
tilt = t.n("ShaderNodeVectorMath", {0: pos, 1: (0.18, 0.10, 1.0)}, operation="DOT_PRODUCT").outputs["Value"]
wob = t.math("MULTIPLY", t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 0.6, "Detail": 3}).outputs[0], 0.8)
bandv = t.math("FRACT", t.math("DIVIDE", t.math("ADD", tilt, wob), 3.1))
band = t.n("ShaderNodeValToRGB", {0: bandv})
e = band.color_ramp.elements
for _ in range(4):
    e.new(0.5)
for q, (p, c) in zip(e, [(0, (1.0,) * 3), (.22, (0.55,) * 3), (.37, (1.3, 1.08, 0.95)), (.55, (0.45,) * 3), (.78, (0.9,) * 3), (1, (0.8,) * 3)]):
    q.position, q.color = p, (*c, 1)
# depth palette: grey granite -> dark grey -> dark brown-red
pal = t.n("ShaderNodeValToRGB", {0: depth})
e = pal.color_ramp.elements
e.new(0.5)
e.new(0.5)
for q, (p, c) in zip(e, [(0, "#8F8C88"), (.25, "#77716C"), (.55, "#55504A"), (1, "#4A443E")]):
    q.position, q.color = p, (*lin(c), 1)
grain = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 22.0, "Detail": 4}).outputs[0]
speck = t.n("ShaderNodeMapRange", {0: t.n("ShaderNodeTexVoronoi", {"Vector": pos, "Scale": 14.0}).outputs[0], 1: 0.0, 2: 0.18, 3: 1.0, 4: 0.0}).outputs[0]
base = t.n("ShaderNodeMix", {"Factor": 1.0, "A": pal.outputs[0], "B": band.outputs[0]}, data_type="RGBA", blend_type="MULTIPLY").outputs["Result"]
base = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", speck, 0.5), "A": base, "B": (*lin("#C79A86"), 1)}, data_type="RGBA").outputs["Result"]  # feldspar specks
base = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", grain, 0.35), "A": base, "B": (0.01, 0.01, 0.01, 1)}, data_type="RGBA").outputs["Result"]
# cracks: stretched voronoi edges, mostly vertical
cco = t.n("ShaderNodeMapping", {"Vector": pos, "Scale": (1.6, 1.6, 0.35)}).outputs[0]
edge = t.n("ShaderNodeTexVoronoi", {"Vector": cco, "Scale": 2.2}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
crack = t.n("ShaderNodeMapRange", {0: edge, 1: 0.0, 2: 0.035, 3: 1.0, 4: 0.0}).outputs[0]
wide = t.n("ShaderNodeMapRange", {0: edge, 1: 0.0, 2: 0.16, 3: 1.0, 4: 0.0}).outputs[0]
ncrk = t.math("MULTIPLY", crack, t.math("ADD", 0.06, t.math("MULTIPLY", WET.of(t), 0.9)))  # cracks open up in the wet beat
# wet: darker, glossy, streaks running down
streak = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": pos, "Scale": (6, 6, 0.25)}).outputs[0], "Scale": 1.5, "Detail": 3}).outputs[0]
wetm = t.math("MULTIPLY", WET.of(t), t.math("ADD", t.n("ShaderNodeMapRange", {0: streak, 1: 0.45, 2: 0.62}).outputs[0], t.math("MULTIPLY", wide, 0.8)), clamp=True)
base = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", wetm, 0.3), "A": base, "B": (0.006, 0.007, 0.009, 1)}, data_type="RGBA").outputs["Result"]
base = t.n("ShaderNodeMix", {"Factor": ncrk, "A": base, "B": (0.0, 0.0, 0.0, 1)}, data_type="RGBA").outputs["Result"]
rough = t.n("ShaderNodeMapRange", {0: wetm, 1: 0.0, 2: 1.0, 3: 0.85, 4: 0.06}).outputs[0]
bump = t.math("ADD", t.math("MULTIPLY", t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 5.0, "Detail": 5}).outputs[0], 1.0), t.math("MULTIPLY", ncrk, -0.6))
# heat: glow in cracks and seams, plus a dull ember wash, hotter further down the hole
hotn = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.1, "Detail": 4}).outputs[0]
wash = t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: hotn, 1: 0.42, 2: 0.7}).outputs[0], 0.9)
hglow = t.math("ADD", t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: edge, 1: 0.0, 2: 0.05, 3: 1.0, 4: 0.0}).outputs[0], 1.6), t.math("ADD", t.math("MULTIPLY", wash, 0.35), 0.02))
hcol = t.n("ShaderNodeValToRGB", {0: t.math("MULTIPLY", t.math("ADD", crack, wash), 0.6)})
e = hcol.color_ramp.elements
e.new(0.5)
for q, (p, c) in zip(e, [(0, (0.6, 0.04, 0.005, 1)), (.5, (1.0, 0.18, 0.02, 1)), (1, (1.0, 0.55, 0.15, 1))]):
    q.position, q.color = p, c
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": rough, "Specular IOR Level": 0.6,
                                     "Normal": t.n("ShaderNodeBump", {"Height": bump, "Strength": 0.5, "Distance": 0.05}).outputs[0],
                                     "Emission Color": hcol.outputs[0], "Emission Strength": t.math("MULTIPLY", hglow, t.math("MULTIPLY", HEAT.of(t), 1.0))})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
me = bpy.data.meshes.new("tube")
me.from_pydata(V.tolist(), [], faces.tolist())
me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
me.materials.append(rock)
link(bpy.data.objects.new("tube", me), C)

# water drops falling past the lens in the wet beat
ND = 50
d0 = np.column_stack([r.uniform(0, TAU, ND), r.uniform(0.35, 0.85, ND), r.uniform(0, 1, ND), r.uniform(0.7, 1.3, ND)])
dv, df = ico(1)
dm, t = new_mat("drop")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.6, 0.7, 0.8, 1), "Roughness": 0.02, "Transmission Weight": 0.0, "Emission Color": (0.7, 0.85, 1.0, 1), "Emission Strength": 0.0}).outputs[0]})
drops = mesh_obj("drops", np.zeros((ND * len(dv), 3)), [tuple(i + k * len(dv) for i in f) for k in range(ND) for f in df], C, dm)
drops.visible_shadow = False

cam = camera(sc, (0, 0, 0), (0, 0, -10), fov=78)
cam.data.clip_start = 0.02
head = bpy.data.lights.new("headlamp", "SPOT")
head.energy, head.spot_size, head.spot_blend, head.shadow_soft_size = 260, math.radians(120), 0.6, 0.05
hl = link(bpy.data.objects.new("headlamp", head), C)
glow = bpy.data.lights.new("below", "POINT")  # light coming up the hole from the hot depths
glow.color, glow.shadow_soft_size = (1.0, 0.3, 0.06), 0.4
gl_o = link(bpy.data.objects.new("below", glow), C)
bloom(sc, threshold=0.9, size=7)

HOT0, HOT1, COOL1 = 300 / 1055, 590 / 1055, 650 / 1055  # beat boundaries as fractions of the shot


def update(f):
    k = f / max(N_ - 1, 1)
    sec = f / 30
    zc = -TRAVEL * (0.12 * k * k + 0.88 * k)  # gentle ease-in, then a steady fall
    wob = Vector((0.07 * math.sin(sec * 1.3) + 0.04 * math.sin(sec * 2.9 + 1), 0.07 * math.cos(sec * 1.1) + 0.035 * math.sin(sec * 3.7), 0))
    cam.location = Vector((0, 0, zc)) + wob
    aim(cam, Vector((0.25 * math.sin(sec * 0.4), 0.25 * math.cos(sec * 0.5), zc - 10)))
    cam.rotation_euler.rotate_axis("Z", 0.25 * sec + 0.06 * math.sin(sec * 1.7))  # slow roll
    hl.location = cam.location + Vector((0, 0, 0.05))
    hl.rotation_euler = cam.rotation_euler
    # beats
    h = path({0: 0.0, HOT0 * 0.55: 0.0, HOT0: 0.55, (HOT0 + HOT1) / 2: 1.0, HOT1: 1.0, COOL1: 0.0, 1: 0.0}, k)
    w = path({0: 0.0, HOT1: 0.0, COOL1 + 0.03: 1.0, 1: 1.0}, k)
    HEAT.set(h)
    WET.set(w)
    cool = np.array((0.88, 0.92, 1.0))
    warm = np.array((1.0, 0.72, 0.5))
    head.color = tuple(cool + (warm - cool) * h)
    head.energy = 70 * (1 - 0.5 * h + 1.6 * w)
    glow.energy = 1500 * h
    gl_o.location = (0, 0, zc - 14)
    # drops: fall faster than the camera, visible only when wet
    ph = (d0[:, 2] + sec * 0.45 * d0[:, 3]) % 1
    dz = zc + 0.5 - ph * 9.0
    on = (w > 0.3)
    p = np.column_stack([np.cos(d0[:, 0]) * d0[:, 1], np.sin(d0[:, 0]) * d0[:, 1], dz]) if on else np.full((ND, 3), 1e4)
    sz = np.array((0.006, 0.006, 0.03))
    v = (dv[None] * sz + p[:, None]).reshape(-1, 3)
    drops.data.vertices.foreach_set("co", v.astype(np.float32).ravel())
    drops.data.update()


animate(update, N_)
