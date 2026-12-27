"""Two billion years ago: bare red-green land under a hazy sky, the ground cut open, a pocket of ore glowing blue deep in the rock.
350 frames. 0-69 leads into the loop (glow wakes up); plate frame 70 = film frame 0."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from oklolib import *
N = TOTAL(350)
FOG, FK = lin("#E9B48C"), 170.0
sc, C = setup("EEVEE", samples=int(os.environ.get("SPP", 20)), look="AgX - Medium High Contrast", exposure=.35, size=(1080, 1920))
sc.eevee.use_raytracing = False
GL, HOT, SEEP, T = Clock(), Clock(), Clock(), Clock()
# ---- top of the ground
hills = lambda x, y: sst(12, 46, y) * (15 * fbm(x * .055 + 3, y * .05, 21, 5, True) - 4.2) * (.35 + .65 * sst(4, 20, np.abs(x - 2))) + .5 * (fbm(x * .3, y * .3, 8, 4) - .5) * 1.6 + .13 * (fbm(x * 1.7, y * 1.7, 5, 4) - .5)
mid = lambda y: 1.6 + 2.6 * np.sin(y * .16 + .4) + .06 * y
def ground(x, y):
    d = np.abs(x - mid(y)) / (1.05 + .035 * y)
    return hills(x, y) * sst(.7, 2.6, d) - .32 * (1 - sst(.75, 1.25, d)), d
# ---- cut face
nx, nz = 640, 1000
x = np.linspace(-11, 11, nx); v = np.linspace(0, 1, nz)
X, V_ = np.meshgrid(x, v)
top = ground(x, np.zeros(nx))[0]
Z = top[None] * (1 - V_) + -19 * V_
def lens(cx, cz, a, b, rot, seed):
    c, s = math.cos(rot), math.sin(rot); u, w = (X - cx) * c + (Z - cz) * s, -(X - cx) * s + (Z - cz) * c
    q = np.hypot(u / a, w / b)
    return (q - 1 - .34 * (fbm(X * .9, Z * .9, seed, 4) - .5) * 2) * min(a, b)
L0 = lens(0, -5.0, 3.3, 1.95, .16, 40)
L1, L2 = lens(-3.9, -10.2, 1.3, .6, -.2, 41), lens(3.9, -9.2, 1.1, .5, .3, 42)
D = np.minimum(L0, np.minimum(L1 + .1, L2 + .1))
crk = np.zeros(X.shape); run = np.zeros(X.shape)
for k, (a, b, n, am) in enumerate([((-1.0, -3.2), (-2.2, .4), 11, .3), ((1.1, -3.3), (2.0, .3), 10, .28), ((2.6, -4.6), (6.6, -2.6), 12, .3), ((-2.7, -5.1), (-6.4, -6.4), 12, .3), ((.4, -6.2), (-.7, -11), 12, .35), ((-3.4, -9.9), (-1.0, -6.5), 9, .2), ((3.6, -8.9), (1.6, -6.4), 8, .2)]):
    d, u = seg_dist(X, Z, wiggle(a, b, n, am, k + 3))
    c = 1 - sst(.02, .085 * (1.15 - .5 * u), d); crk = np.maximum(crk, c); run = np.where(c > 0, u, run)
ore = 1 - sst(-.1, .1, D)
Yd = 1.15 * sst(.12, -.9, D) - .42 * ore * (1 - np.abs(2 * vnoise(X * 1.7, Z * 1.7, 9) - 1)) ** 2 + .12 * crk
Yd += .55 * (fbm(X * .35, Z * 1.1, 70, 5, True) - .6) * (1 - ore) + .1 * (fbm(X * 2.4, Z * 3.2, 71, 4) - .5)
Yd = np.where(V_ < .01, np.minimum(Yd, .05), Yd)
face = fast_mesh("face", np.column_stack([X.ravel(), Yd.ravel(), Z.ravel()]), nx, nz, C, face_mat(GL, HOT, SEEP, ("#33140F", "#6E2A1C", "#8C4A2C", "#3F5238", "#571E18", "#9A6A48")))
halo = np.exp(-np.maximum(L0, 0) / 1.9) + .5 * np.exp(-np.maximum(np.minimum(L1, L2), 0) / .8)
for n, q in (("ore", ore * np.where(L0 < .3, 1, .55)), ("halo", np.clip(halo, 0, 1)), ("crk", crk), ("run", run), ("wetc", 0 * crk), ("deep", 0 * crk)):
    attr(face, n, q)
# ---- land
gx, gy = np.meshgrid(np.linspace(-1, 1, 560), np.linspace(0, 1, 620) ** 2.1 * 130)
gx = gx * (11 + gy * .62)
h, rd = ground(gx, gy)
m, t = new_mat("land")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
f1 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .5, "Detail": 7, "Roughness": .65}).outputs[0]
f2 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 5.0, "Detail": 6}).outputs[0]
ri = t.n("ShaderNodeAttribute", attribute_name="riv").outputs["Fac"]
col = mixc(t, rng(t, f1, .35, .65), "#9A3F22", "#D98B52")
col = mixc(t, t.math("MULTIPLY", rng(t, t.math("ADD", ri, t.math("MULTIPLY", t.math("SUBTRACT", f1, .5), 2.0)), 2.6, 1.3), .85), col, "#6F8A3E")
col = scale(t, col, rng(t, f2, .3, .7, .75, 1.2))
wat = rng(t, ri, 1.0, .9)
wv = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: pos, 1: (2.5, .8, 1)}, operation="MULTIPLY").outputs[0], 1: t.n("ShaderNodeCombineXYZ", {1: t.math("MULTIPLY", T.of(t), .03)}).outputs[0]}, operation="ADD").outputs[0], "Scale": 1.6, "Detail": 4}).outputs[0]
wc = mixc(t, rng(t, wv, .4, .66), "#1C8F9C", "#BFF3EA")
b1 = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .92, "Normal": t.n("ShaderNodeBump", {"Height": t.math("ADD", f1, t.math("MULTIPLY", f2, .3)), "Strength": .6, "Distance": .4}).outputs[0]}).outputs[0]
b2 = t.n("ShaderNodeBsdfPrincipled", {"Base Color": wc, "Roughness": .15, "Emission Color": wc, "Emission Strength": .35}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: fog(t, t.n("ShaderNodeMixShader", {0: wat, 1: b1, 2: b2}).outputs[0], FOG, FK)})
land = fast_mesh("land", np.column_stack([gx.ravel(), gy.ravel(), h.ravel()]), 560, 620, C, m); attr(land, "riv", rd)
# stromatolites: low green domes along the river, and boulders
r = np.random.RandomState(6); iv, fc = ico(2); parts = []
for k in range(190):
    y = r.uniform(.25, 26); side = r.choice([-1, 1]); w = (1.05 + .035 * y)
    px = mid(y) + side * w * r.uniform(1.15, 2.3); s = r.uniform(.08, .26) * (1 + .03 * y)
    g = ground(np.array([px]), np.array([y]))[0][0]
    parts.append((iv * (s, s, s * r.uniform(.6, 1.1)) * (1 + .12 * smooth_noise(iv, k, 3))[:, None] + (px, y, g), fc))
m2, t = new_mat("stro"); p2 = t.n("ShaderNodeNewGeometry").outputs["Position"]
nn = t.n("ShaderNodeTexNoise", {"Vector": p2, "Scale": 6.0, "Detail": 4}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: fog(t, t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, rng(t, nn, .35, .65), "#55702E", "#B7A45C"), "Roughness": .9}).outputs[0], FOG, FK)})
mesh_obj("stro", *merge(parts), C, m2)
sunlight(C, (-.62, -.62, .62), 4.0, "#FFDDB2", 2)
ambient(sc, "#C6A79A", .42, [(0, "#F0BE94"), (.10, "#EFA07C"), (.24, "#B98AA0"), (.6, "#5E7FA8")])
BL = [blue_light(C, (-1.0, -1.5, -4.6), .9), blue_light(C, (1.3, -1.5, -4.7), .9), blue_light(C, (0, -4.5, -4.7), 1.6)]
NP = 90
P = Puffs("steam", NP, C, dark="#BFA9A4", light="#FFFFFF", gain=1.0)
base = np.where(r.rand(NP) < .5, -2.2, 2.0); ph, sp, jx = r.rand(NP), r.uniform(-.6, .6, NP), r.normal(0, .16, NP)
cam = camera(sc, (0, -19, 4), (0, 0, -2.6), fov=60)
bloom(sc, 1.0, 7)
# the glow: asleep, wakes, then beats once every 38 frames, strongest on the film's first frames
beats = [70 + 38 * k for k in range(9)]


def update(f):
    T.set(f); HOT.set(0); SEEP.set(0)
    g = .05 + .72 * float(ramp(f, 14, 66))
    g += sum(.75 * max(0, 1 - (f - b) / 34) ** 2 * float(ramp(f, b - 5, b + 3)) for b in beats if f > b - 5)
    g *= 1 + .03 * math.sin(f * 1.7)
    GL.set(g)
    BL[0].energy, BL[1].energy, BL[2].energy = 330 * g, 330 * g, 420 * g
    k = (f - 70) / 280
    pose(cam, (.9 * math.sin(k * 1.3), -19.6 + 2.6 * k, 4.2 - .5 * k), (0, 0, -2.6 - .45 * k), 60)
    life = (ph + f * .009) % 1
    P.set(np.column_stack([base + jx * (1 + 3 * life) + .5 * life, -.15 + .3 * ph, .1 + 4.2 * life]), .22 + .85 * life, np.sin(np.pi * life) ** .8 * .34 * min(1.2, .3 + g), .75 + .2 * life, sp, f * .02 + ph * 9, cam)


animate(update, N)
