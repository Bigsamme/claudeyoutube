"""Inside the reactor: a pocket in the rock, ore glowing blue under water. 326 frames, plate frame 0 = "The reaction heated the water".
0-97 the water boils away as steam, 108-168 the glow dies, 186-217 the rock cools, 225-265 water seeps back through the cracks, 270-325 the glow and the bubbles return."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from oklolib import *
N = TOTAL(326)
sc, C = setup("EEVEE", samples=int(os.environ.get("SPP", 24)), look="AgX - Medium High Contrast", exposure=.35, size=(1080, 1920))
sc.eevee.use_raytracing = False
GL, HOT, SEEP, LEV, T = Clock(), Clock(), Clock(), Clock(), Clock()
nx, nz = 700, 1150
X, Z = np.meshgrid(np.linspace(-8.5, 8.5, nx), np.linspace(-13.5, 13.5, nz))
wob = (fbm(X * .5, Z * .5, 4, 5) - .5)
# the room, with a chimney crack going up
room = (np.hypot(X / 4.7, (Z + .9) / 5.2) - 1) * 4.7 + wob * 2.6
chim = np.abs(X - .5 * np.sin(Z * .7) - .3) - (.42 + .5 * sst(7, 3, Z)) + wob * .5
D = np.minimum(room, np.where(Z > 1, chim, 9))
FLOOR = -4.4
crk = np.zeros(X.shape); run = np.zeros(X.shape); carry = np.zeros(X.shape); ends = []
for k, (a, b, n, am) in enumerate([((-8.6, 7.4), (-3.7, 1.6), 14, .4), ((8.6, 5.6), (4.2, .6), 13, .4), ((-8.6, .6), (-4.6, -1.6), 11, .3), ((8.6, -3.0), (4.4, -3.4), 10, .3), ((8.6, 12), (3.2, 2.6), 16, .45), ((-6, -13), (-2, -6), 12, .4), ((7, -12), (2.4, -6), 12, .4)]):
    d, u = seg_dist(X, Z, wiggle(a, b, n, am, k + 13))
    c = 1 - sst(.03, .13, d); crk = np.maximum(crk, c); run = np.where(c > 0, u, run)
    if k < 5:
        carry = np.maximum(carry, c); ends.append(b)
ins = 1 - sst(-.15, .15, D)
lump = 1 - np.abs(2 * vnoise(X * .95 + 9, Z * .95, 9) - 1)
bed = sst(FLOOR + 1.5, FLOOR - .3, Z + .9 * (fbm(X * .5, X * 0, 31, 3) - .5) + .035 * X ** 2 * -1)  # ore heap in the lower part
Yd = 4.4 * sst(.15, -2.2, D) * (1 - .85 * bed) - .75 * ins * (.35 + bed) * lump ** 2 + .2 * crk
Yd += (.6 * (fbm(X * .3, Z * .9, 70, 5, True) - .6) + .14 * (fbm(X * 2, Z * 2.8, 71, 4) - .5)) * (1 - .3 * ins)
ore = np.maximum(ins * np.maximum(bed, .0), (1 - sst(.1, .9, D)) * sst(FLOOR + 1.2, FLOOR - .8, Z))
face = fast_mesh("face", np.column_stack([X.ravel(), Yd.ravel(), Z.ravel()]), nx, nz, C, face_mat(GL, HOT, SEEP, ("#33201C", "#6B3A28", "#8A5A3C", "#4B5A48", "#4E2A22", "#A07A58"), .6))
dc = np.hypot(X / 1.35, Z - FLOOR + .6)
for n, q in (("ore", ore), ("halo", np.clip(np.exp(-np.maximum(dc - 2.6, 0) / 3.0) * (.55 + .45 * ins), 0, 1)), ("crk", crk * (1 - ins)), ("run", run), ("wetc", carry * (1 - .8 * ins)), ("deep", ins * (1 - bed))):
    attr(face, n, q)
# water: its cut front and its top
def wmat(name, front):
    m, t = new_mat(name, blended=True)
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    s = t.n("ShaderNodeSeparateXYZ", {0: pos}).outputs
    mv = t.n("ShaderNodeVectorMath", {0: pos, 1: t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", T.of(t), .01), 1: t.math("MULTIPLY", T.of(t), .02), 2: t.math("MULTIPLY", T.of(t), -.02)}).outputs[0]}, operation="ADD").outputs[0]
    nz_ = t.n("ShaderNodeTexNoise", {"Vector": mv, "Scale": .9 if front else 2.0, "Detail": 4, "Distortion": .8}).outputs[0]
    if front:
        dz = t.math("SUBTRACT", LEV.of(t), s[2])
        g = t.math("MULTIPLY", GL.of(t), rng(t, s[2], FLOOR + 4.5, FLOOR - .5))
        c = mixc(t, g, mixc(t, rng(t, dz, 0, 4), "#3FA8B8", "#0E4F70"), "#2C8CFF")
        c = mixc(t, t.math("MULTIPLY", rng(t, nz_, .52, .7), .35), c, "#BFF4FF")
        c = mixc(t, rng(t, dz, .12, .02), c, "#E8FFFF")
        em = t.n("ShaderNodeEmission", {"Color": c, "Strength": t.math("ADD", .55, t.math("MULTIPLY", GL.of(t), .45))}).outputs[0]
        a = t.math("MULTIPLY", t.math("GREATER_THAN", dz, 0.0), t.math("MAXIMUM", .36, rng(t, dz, .14, .03, 0, .9)))
        a = t.math("MULTIPLY", a, t.n("ShaderNodeAttribute", attribute_name="cover").outputs["Fac"])
    else:
        c = mixc(t, rng(t, nz_, .4, .62), "#2E8FB0", "#D9FBFF")
        em = t.n("ShaderNodeEmission", {"Color": c, "Strength": .8}).outputs[0]; a = .75
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: a, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: em}).outputs[0]})
    return m
fr = fast_mesh("front", np.column_stack([X.ravel(), 0 * X.ravel() - .02, Z.ravel()]), nx, nz, C, wmat("wf", True), keep=(D < .5) & (Z < 3)); fr.visible_shadow = False
attr(fr, "cover", 1 - sst(-.05, .2, D))
topw = mesh_obj("top", [(-6, 0, 0), (6, 0, 0), (6, 4.6, 0), (-6, 4.6, 0)], [(0, 1, 2, 3)], C, wmat("wt", False)); topw.visible_shadow = False
# bubbles and drips
r = np.random.RandomState(9); iv, fc = ico(2)
def balls(name, n, c1, c2, k):
    m, t = new_mat(name); lw = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": mixc(t, lw, c1, c2), "Strength": k}).outputs[0]})
    ob = mesh_obj(name, *merge([(iv, fc)] * n), C, m); ob.visible_shadow = False
    return ob
def put(ob, P, S, live, sq=1.0):
    P = np.where(live[:, None], P, (0, 60, 0)); V = (iv[None] * S[:, None, None] * (1, 1, sq) + P[:, None]).reshape(-1, 3)
    ob.data.vertices.foreach_set("co", V.astype(np.float32).ravel()); ob.data.update()
NB, ND = 210, 60
bub, drip = balls("bub", NB, "#5BB8FF", "#FFFFFF", 1.3), balls("drip", ND, "#59C9F2", "#EFFFFF", 1.1)
bx, by, bs, bv, bp = r.uniform(-3.4, 3.4, NB), r.uniform(-.25, 1.4, NB), r.uniform(.05, .2, NB), r.uniform(.05, .11, NB), r.rand(NB)
NP = 170
P = Puffs("steam", NP, C, dark="#7FA6C8", light="#FFFFFF")
ph, sp, jx, jy = r.rand(NP), r.uniform(-.6, .6, NP), r.uniform(-1, 1, NP), r.uniform(.2, 1.6, NP)
sunlight(C, (-.5, -.8, .55), 2.7, "#FFE2C4", 3)
ambient(sc, "#9DB4C8", .55)
BL = [blue_light(C, (-1.6, -.9, FLOOR + 1.2), .8), blue_light(C, (1.6, -.9, FLOOR + 1.2), .8), blue_light(C, (0, 1.2, FLOOR + 3.2), 1.2)]
RL = blue_light(C, (0, -.6, FLOOR + 1.6), 1, "#FF6A2A")
cam = camera(sc, (0, -20, 1.5), (0, 0, 0), fov=56)
bloom(sc, 1.0, 6)


def update(f):
    lev = float(np.interp(f, [0, 20, 97, 104, 232, 272, 300, 326], [1.0, .9, FLOOR - .9, FLOOR - 1.6, FLOOR - 1.6, -.4, .8, 1.0]))
    lev += .05 * math.sin(f * .9) * (f < 104)
    g = float(np.interp(f, [0, 10, 100, 112, 134, 152, 272, 296, 312], [1.0, 1.25, 1.25, 1.05, .3, 0, 0, .9, 1.1])) * (1 + .09 * math.sin(f * .33) + .03 * math.sin(f * 1.9))
    g = max(g, .012)
    hot = float(np.interp(f, [0, 112, 150, 186, 220], [0, 0, .4, .34, 0]))
    GL.set(g); HOT.set(hot); LEV.set(lev); T.set(f); SEEP.set(float(np.interp(f, [214, 246], [-.2, 1.2])))
    topw.location = (0, 0, lev); topw.scale.x = (4.7 * math.sqrt(max(.01, 1 - ((lev + .9) / 5.2) ** 2)) - .1) / 6; topw.hide_render = lev < FLOOR - 1
    for b, w in zip(BL, (260, 260, 420)):
        b.energy = w * g
    RL.energy = 300 * hot
    k = f / 326
    pose(cam, (.8 - 1.6 * k, -20.2 + 1.4 * math.sin(math.pi * k), 1.6), (.1, 0, -.1 - .3 * math.sin(math.pi * k)), 56)
    boil = max(float(np.interp(f, [0, 25, 92, 100], [.35, 1, 1, 0])), float(np.interp(f, [284, 312], [0, .55])))
    age = (bp + f * bv * .3) % 1; z = FLOOR - .4 + age * 7
    put(bub, np.column_stack([bx + .12 * np.sin(f * .3 + bp * 40), by, z]), bs * (.5 + .8 * age), (z < lev - .1) & (np.arange(NB) < NB * boil), .85)
    # drips fall from the ends of the cracks
    e = np.array(ends)[np.arange(ND) % 5]; dt = ((f - 236 - np.arange(ND) * 1.7) % 26) * (f > 236 + np.arange(ND) * 1.7)
    zz = e[:, 1] - .045 * dt ** 1.7; dx = -np.sign(e[:, 0]) * (.3 + .035 * dt)
    put(drip, np.column_stack([e[:, 0] + dx, np.full(ND, .1), zz]), .07 + .05 * r_d, (dt > 0) & (zz > max(lev, FLOOR - .5)) & (f < 292), 1.7)
    st = max(boil * (f < 280), float(np.interp(f, [92, 128], [1, 0])) if f > 90 else 0, .5 * boil)
    life = (ph + f * .0105) % 1; y0 = max(lev, FLOOR); h = y0 + life * (14.5 - y0)
    wid = np.interp(h, [FLOOR, 1, 4.2, 14], [3.3, 3.0, .6, 1.2])
    a = np.sin(np.pi * life) ** .6 * .42 * (np.arange(NP) < NP * st)
    P.set(np.column_stack([jx * wid + .3 * np.sin(h * .7), jy * np.where(h > 3, .25, 1) - .5 * (h > 4), h]), .5 + 1.0 * life, a, .62 + .35 * life - .12 * (h < 0), sp, f * .025 + ph * 9, cam)


r_d = np.random.RandomState(3).rand(ND)
animate(update, N)
