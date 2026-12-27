"""A wall of hot solid mantle rock that creeps like toffee, left to right: folded olive-green and orange bands with glowing seams.
Fills the frame. EEVEE, no text. Env as kit.animate, plus TOTAL (default 330)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "templates", "blender"))
from kit import *
from extras import *

N_ = TOTAL(330)
sc, C = setup("EEVEE", samples=8, look="AgX - Medium High Contrast", exposure=0.1, size=(1920, 1080))
sc.eevee.use_raytracing = False
r = np.random.RandomState(2)
TIME = Clock()


def mixc(t, k, a, b):
    f = lambda c: c if isinstance(c, bpy.types.NodeSocket) else (*(lin(c) if isinstance(c, str) else c), 1)
    return t.n("ShaderNodeMix", {"Factor": k, "A": f(a), "B": f(b)}, data_type="RGBA").outputs["Result"]


def rng(t, x, a, b, c=0.0, d=1.0, smooth=False):
    return t.n("ShaderNodeMapRange", {0: x, 1: a, 2: b, 3: c, 4: d}, interpolation_type="SMOOTHSTEP" if smooth else "LINEAR").outputs[0]


def rampc(t, x, stops):
    nd = t.n("ShaderNodeValToRGB", {0: x})
    e = nd.color_ramp.elements
    for _ in range(len(stops) - 2):
        e.new(.5)
    for q, (p, c) in zip(e, stops):
        q.position, q.color = p, (*lin(c), 1)
    return nd.outputs[0]


t = NT(sc.world.node_tree)
sp = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]})
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": mixc(t, rng(t, sp.outputs[2], -.8, .8), "#7A2E10", "#8C8A5A"), "Strength": .35}).outputs[0]})

m, t = new_mat("mantle")
tm = TIME.of(t)
pos = t.n("ShaderNodeTexCoord").outputs["Object"]
# rock coordinates: everything slides right; the fold field itself changes slowly, so bands stretch and curl as they go
p = t.n("ShaderNodeVectorMath", {0: pos, 1: t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", tm, -.17)}).outputs[0]}, operation="ADD").outputs[0]


def noise4(vec, w, scale, detail=2, rough=.5, out=0):
    return t.n("ShaderNodeTexNoise", {"Vector": vec, "W": w, "Scale": scale, "Detail": detail, "Roughness": rough}, noise_dimensions="4D").outputs[out]


def warp(vec, col, amt):
    v = t.n("ShaderNodeVectorMath", {0: col, 1: (.5, .5, .5)}, operation="SUBTRACT").outputs[0]
    return t.n("ShaderNodeVectorMath", {0: vec, 1: t.n("ShaderNodeVectorMath", {0: v, 1: amt}, operation="MULTIPLY").outputs[0]}, operation="ADD").outputs[0]


w = t.math("MULTIPLY", tm, .05)
q1 = warp(p, noise4(p, w, .22, 1, .4, "Color"), (3.0, 5.2, 0))
q2 = warp(q1, noise4(q1, t.math("ADD", w, 4.0), .55, 1.5, .4, "Color"), (1.2, 1.7, 0))
sq = t.n("ShaderNodeSeparateXYZ", {0: q2})
yb = t.math("ADD", sq.outputs[1], t.math("MULTIPLY", sq.outputs[0], .22))  # bands lean a little
bv = t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", sq.outputs[0], .05), 1: yb}).outputs[0]
bands = t.n("ShaderNodeTexNoise", {"Vector": bv, "Scale": 1.05, "Detail": 4, "Roughness": .55}).outputs[0]
lam = t.n("ShaderNodeTexNoise", {"Vector": bv, "Scale": 6.0, "Detail": 3, "Roughness": .6}).outputs[0]
which = t.n("ShaderNodeTexNoise", {"Vector": bv, "Scale": .55, "Detail": 1}).outputs[0]
# olivine-like grains, stretched along the flow
gv = t.n("ShaderNodeMapping", {"Vector": q2, "Scale": (.55, 1.25, 1)}).outputs[0]
gre = t.n("ShaderNodeTexVoronoi", {"Vector": gv, "Scale": 15.0}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
fine = t.n("ShaderNodeTexNoise", {"Vector": q2, "Scale": 9.0, "Detail": 5, "Roughness": .68}).outputs[0]
x = t.math("ADD", bands, t.math("ADD", t.math("MULTIPLY", t.math("SUBTRACT", lam, .5), .22), t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .16)))
col = rampc(t, rng(t, x, .28, .74), [(0, "#26300F"), (.18, "#55661C"), (.34, "#8E9A35"), (.46, "#5E6B22"), (.58, "#A8621E"), (.70, "#D9812A"), (.84, "#8A3F14"), (1, "#5A2A12")])
col = mixc(t, t.math("MULTIPLY", t.math("SUBTRACT", 1.0, rng(t, gre, 0, .08)), .16), col, "#1C1A0A")
# glowing seams follow some of the band edges
sd = t.math("ABSOLUTE", t.math("SUBTRACT", t.math("ADD", bands, t.math("MULTIPLY", t.math("SUBTRACT", lam, .5), .05)), .525))
puls = noise4(q2, t.math("MULTIPLY", tm, .16), .5, 2)
on = rng(t, puls, .38, .62, smooth=True)
seam = t.math("MULTIPLY", t.math("POWER", rng(t, sd, .012, 0), 1.6), on)
soft = t.math("MULTIPLY", t.math("POWER", rng(t, sd, .075, 0), 2.4), on)
b_ = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": rng(t, fine, .3, .7, .5, .8), "Specular IOR Level": .4,
    "Emission Color": mixc(t, seam, "#E8480C", "#FF9A2A"), "Emission Strength": t.math("ADD", t.math("MULTIPLY", seam, 2.6), t.math("ADD", t.math("MULTIPLY", soft, .75), t.math("MULTIPLY", rng(t, x, .50, .62), .06)))})
hh = t.n("ShaderNodeTexNoise", {"Vector": bv, "Scale": 1.05, "Detail": 1.5, "Roughness": .5}).outputs[0]  # smooth relief: the mesh is coarser than the picture
b_.inputs["Normal"].default_value = (0, 0, 0)
bp = t.n("ShaderNodeBump", {"Height": t.math("ADD", t.math("MULTIPLY", lam, .5), t.math("ADD", t.math("MULTIPLY", fine, .55), t.math("MULTIPLY", rng(t, gre, 0, .10), .045))), "Strength": .7, "Distance": .16}).outputs[0]
t.t.links.new(bp, b_.inputs["Normal"])
disp = t.n("ShaderNodeDisplacement", {"Height": hh, "Midlevel": .5, "Scale": 1.7}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: b_.outputs[0], 2: disp})
m.displacement_method = "DISPLACEMENT"
nx_, ny_ = 560, 330
X, Y = np.meshgrid(np.linspace(-8.6, 8.6, nx_), np.linspace(-5.2, 5.2, ny_), indexing="ij")
idx = np.arange(nx_ * ny_).reshape(nx_, ny_)
wall = mesh_obj("wall", np.column_stack([X.ravel(), Y.ravel(), np.zeros(X.size)]), np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4).tolist(), C, m)

softbox(sc, (-9, 7, 4.2), (0, 0, 0), 4, 1500, "#FFE2B0")
for l_ in (softbox(sc, (9, -6, 3.5), (1, 0, 0), 5, 700, "#FF6A24"), softbox(sc, (3, 8, 7), (0, 0, 0), 8, 380, "#C8D890")):
    l_.data.use_shadow = False

# heat motes in front of the wall
NM = 150
mp, ms = np.column_stack([r.uniform(-7, 7, NM), r.uniform(-4, 4, NM), r.uniform(1.2, 5, NM)]), r.uniform(.006, .017, NM)
motes = Particles("motes", NM, C)
motes.ob.visible_shadow = False
cam = camera(sc, (0, 0, 11), (0, 0, 0), fov=40)
cam.rotation_mode = "XYZ"
bloom(sc, threshold=1.2, size=6)


def update(f):
    s = f / 30
    TIME.set(s + 40)
    cam.location = (.35 * math.sin(s * .35), .2 * math.sin(s * .27), 11 - .9 * f / N_)
    # explicit angles: a track quaternion rolls freely when looking straight down
    cam.rotation_euler = (-math.atan2(cam.location.y * .6, 11), math.atan2(cam.location.x * .6, 11), .012 * math.sin(s * .3))
    P = mp.copy()
    P[:, 0] = (mp[:, 0] + 7 + .3 * s) % 14 - 7
    P[:, 1] = (mp[:, 1] + 4.5 + (.18 + .1 * ms * 60) * s) % 9 - 4.5
    motes.set(P, ms, np.outer(2.2 + 1.6 * np.sin(s * 3 + mp[:, 0] * 7), (1, .45, .12)))


animate(update, N_)
