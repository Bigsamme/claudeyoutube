"""Mponeng tunnel, one-point perspective. 0-90 the walls ignite in thermal-camera colours (full by 62), hot to 246,
then frost races from near to far (247-300) and leaves an icy blue-white tunnel with icicles, crystals and mist.
EEVEE, no text. Env as kit.animate, plus TOTAL (default 355)."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../templates/blender"))
sys.path.insert(0, HERE_)
from kit import *
from common import *

N_ = TOTAL(355)
sc, C = setup("EEVEE", samples=16, look="AgX - Medium High Contrast", exposure=0.35)
r = np.random.RandomState(4)
HEAT, FRONT, ICE = Clock(), Clock(), Clock()
LEN = 62.0
t = NT(sc.world.node_tree)
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": (*lin("#8A8F98"), 1), "Strength": 0.25}).outputs[0]})


def mixc(t, k, a, b):
    f = lambda c: c if isinstance(c, bpy.types.NodeSocket) else (*(lin(c) if isinstance(c, str) else c), 1)
    return t.n("ShaderNodeMix", {"Factor": k, "A": f(a), "B": f(b)}, data_type="RGBA").outputs["Result"]


def rng(t, x, a, b, c=0.0, d=1.0):
    return t.n("ShaderNodeMapRange", {0: x, 1: a, 2: b, 3: c, 4: d}).outputs[0]


def finish(t, base, rough, metal, height, heat_k=1.0, frost_k=1.0, bump=.6):
    """Every surface shares this: base -> thermal glow -> frost behind the moving front -> distance haze."""
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    sp = t.n("ShaderNodeSeparateXYZ", {0: pos})
    nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .75, "Detail": 3, "Roughness": .5}).outputs[0]
    fine = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 9.0, "Detail": 4}).outputs[0]
    # frost: how far the front has passed this point, ragged edge
    d = t.math("SUBTRACT", FRONT.of(t), t.math("ADD", sp.outputs[1], t.math("MULTIPLY", nz, 9.0)))
    fr = t.math("MULTIPLY", rng(t, d, 0.0, 2.6), t.math("MULTIPLY", rng(t, fine, .22, .5, .93, 1.0), frost_k))
    edge = t.math("MULTIPLY", rng(t, d, -.2, .8), rng(t, d, .8, 3.5, 1.0, 0.0))
    # heat palette: violet, red, orange, yellow, like a thermal camera
    x = t.math("MULTIPLY", t.math("ADD", rng(t, nz, .3, .72, .12, .95), t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .28)), HEAT.of(t))
    pal = t.n("ShaderNodeValToRGB", {0: x})
    e = pal.color_ramp.elements
    for _ in range(4):
        e.new(.5)
    for q, (p, c) in zip(e, [(0, "#0A0420"), (.18, "#4A0F6E"), (.38, "#B3154B"), (.58, "#F0501A"), (.78, "#FFA41E"), (1, "#FFF0A0")]):
        q.position, q.color = p, (*lin(c), 1)
    hot = t.math("MULTIPLY", t.math("MULTIPLY", HEAT.of(t), t.math("SUBTRACT", 1.0, fr)), heat_k)
    lowf = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 2.2, "Detail": 5}).outputs[0]
    col = mixc(t, fr, base, mixc(t, rng(t, t.math("ADD", t.math("MULTIPLY", lowf, .75), t.math("MULTIPLY", fine, .25)), .4, .6), "#2F86AE", "#EAF9FF"))
    em = mixc(t, edge, pal.outputs[0], (.35, .9, 1.0))
    es = t.math("ADD", t.math("MULTIPLY", hot, .8), t.math("ADD", t.math("MULTIPLY", edge, 1.6), t.math("MULTIPLY", fr, .0)))
    h = t.math("ADD", height if height is not None else fine, t.math("MULTIPLY", t.math("MULTIPLY", fr, fine), 1.4))
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": t.math("ADD", t.math("MULTIPLY", fr, .32 - rough), rough), "Metallic": t.math("MULTIPLY", t.math("SUBTRACT", 1.0, fr), metal),
        "Emission Color": em, "Emission Strength": es, "Normal": t.n("ShaderNodeBump", {"Height": h, "Strength": bump, "Distance": .06}).outputs[0]})
    vd = t.n("ShaderNodeCameraData").outputs["View Distance"]
    k = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("DIVIDE", vd, -30.0)))
    haze = mixc(t, ICE.of(t), mixc(t, HEAT.of(t), "#3A3F48", "#A8380F"), "#4FA3C8")
    he = t.n("ShaderNodeEmission", {"Color": haze, "Strength": .85}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: k, 1: b.outputs[0], 2: he}).outputs[0]})


# ---- horseshoe tunnel, blasted-rock walls
W2, HW, HT = 1.9, 1.9, 3.9
pr = [(-W2, 0)] + [(-W2 - .1, z) for z in np.linspace(.15, HW, 14)] + [(-(W2 + .1) * math.cos(a), HW + (HT - HW) * math.sin(a)) for a in np.linspace(.06, math.pi - .06, 44)] + [(W2 + .1, z) for z in np.linspace(HW, .15, 14)] + [(W2, 0)]
pr = np.array(pr)
ys = np.arange(-3, LEN, .11)
NP, NY = len(pr), len(ys)
I, J = np.meshgrid(np.arange(NP), np.arange(NY), indexing="ij")
P = np.column_stack([pr[I.ravel(), 0], ys[J.ravel()], pr[I.ravel(), 1]])
c0 = np.array((0, 0, 1.7))
out = P - np.column_stack([np.zeros(len(P)), P[:, 1], np.full(len(P), 1.7)])
out /= np.linalg.norm(out, axis=1)[:, None]
amp = np.clip(P[:, 2] / .4, 0, 1)
disp = .13 * np.abs(smooth_noise(P, 1, 1.4)) + .07 * np.abs(smooth_noise(P, 2, 3.6)) + .035 * smooth_noise(P, 3, 9)
V = P + out * (disp * amp)[:, None]
idx = np.arange(NP * NY).reshape(NP, NY)
rock, t = new_mat("rock")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
n1 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 2.4, "Detail": 6, "Roughness": .65}).outputs[0]
crk = rng(t, t.n("ShaderNodeTexVoronoi", {"Vector": pos, "Scale": 1.5}, feature="DISTANCE_TO_EDGE").outputs["Distance"], 0, .05)
finish(t, mixc(t, n1, "#4A4642", "#A09689"), .85, 0.0, t.math("ADD", n1, t.math("MULTIPLY", crk, .25)), bump=.8)
mesh_obj("rock", V, np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4).tolist(), C, rock)

gx = np.linspace(-2.3, 2.3, 60)
X, Yg = np.meshgrid(gx, np.arange(-3, LEN, .14), indexing="ij")
G = np.column_stack([X.ravel(), Yg.ravel(), np.zeros(X.size)])
G[:, 2] = .035 * smooth_noise(G, 6, 4) + .02 * smooth_noise(G, 7, 11)
idx = np.arange(X.size).reshape(X.shape)
flo, t = new_mat("floor")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
gv = t.n("ShaderNodeTexVoronoi", {"Vector": pos, "Scale": 11.0}).outputs["Distance"]
finish(t, mixc(t, gv, "#7C746A", "#3A3530"), .9, 0.0, t.math("SUBTRACT", 1.0, gv), heat_k=.75)
mesh_obj("floor", G, np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4).tolist(), C, flo)

st, t = new_mat("steel")
finish(t, "#8A8D92", .35, .9, None, heat_k=.35, bump=.12)
par = []
for x in (-.55, .55):
    par += [box((x, LEN / 2 - 3, .17), (.07, LEN, .03)), box((x, LEN / 2 - 3, .12), (.025, LEN, .09)), box((x, LEN / 2 - 3, .075), (.13, LEN, .02))]
mesh_obj("rails", *merge(par), C, st, smooth=False)
wd, t = new_mat("wood")
finish(t, "#5B4632", .85, 0, None, heat_k=.45)
ob = mesh_obj("sleepers", *merge([box((r.uniform(-.03, .03), y, .035), (1.6, .2, .11)) for y in np.arange(-2.5, LEN, .75)]), C, wd, smooth=False)
bv = ob.modifiers.new("b", "BEVEL")
bv.width = .015
def capped(p, q, rr, n):
    v, f = struts([(p, q)], rr, n)
    return v, f + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]


# rock bolts with square plates, on the walls and roof
par = []
for y in np.arange(-1, LEN, 1.5):
    for a in np.radians([12, 48, 90, 132, 168]):
        n_ = np.array((-math.cos(a), 0, math.sin(a)))
        c = np.array((0, y + r.uniform(-.1, .1), HW - .1)) + n_ * (W2 + .06 if abs(math.sin(a)) < .6 else 1.93)
        par += [capped(c - n_ * .05, c + n_ * .05, .13, 4), capped(c - n_ * .16, c, .035, 8)]
mesh_obj("bolts", *merge(par), C, st, smooth=False)
# chilled-water pipe on brackets, right wall; small lamps left roof line
pi, t = new_mat("pipe")
finish(t, "#2F7DA0", .4, .3, None, heat_k=.25, bump=.1)
par = [struts([((1.62, -3, 1.75), (1.62, LEN, 1.75))], .15, 20), struts([((1.72, -3, 1.3), (1.72, LEN, 1.3))], .07, 14)]
for y in np.arange(0, LEN, 3):
    par += [struts([((1.62, y - .05, 1.75), (1.62, y + .05, 1.75))], .2, 20), box((1.75, y + 1, 1.53), (.3, .06, .06))]
mesh_obj("pipe", *merge(par), C, pi)
lm, t = new_mat("lamp")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": mixc(t, ICE.of(t), "#FFD9A0", "#DDF6FF"), "Strength": 14.0}).outputs[0]})
LY = np.arange(4, LEN, 7.0)
mesh_obj("lamps", *merge([box((-1.0, y, 3.42), (.1, .55, .06)) for y in LY]), C, lm, smooth=False)
lights = []
for i, y in enumerate(LY[:6]):
    ld = bpy.data.lights.new("lamp", "POINT")
    ld.shadow_soft_size, ld.use_shadow = .2, i < 3
    o = link(bpy.data.objects.new("lamp", ld), C)
    o.location = (-.9, y, 3.2)
    lights.append(o)
fill = softbox(sc, (0, -2.0, 2.6), (0, 8, 1.2), 2.0, 60)

# ice: icicles off the roof and crystal clusters on the walls, grown as the front passes
im, t = new_mat("ice")
fc = t.n("ShaderNodeLayerWeight", {"Blend": .35}).outputs["Facing"]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, fc, "#BFE9F7", "#FFFFFF"), "Roughness": .08, "Specular IOR Level": .9, "Emission Color": (*lin("#7FD8F5"), 1), "Emission Strength": t.math("ADD", .12, t.math("MULTIPLY", fc, .5))})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
NI = 1500
iy = 1.2 + (LEN - 20) * r.uniform(0, 1, NI) ** 1.4
kind = r.uniform(0, 1, NI) < .45
ia = np.where(kind, r.uniform(math.radians(35), math.radians(145), NI), np.where(r.uniform(0, 1, NI) < .5, r.uniform(-.9, .35, NI), math.pi - r.uniform(-.9, .35, NI)))
nrm = np.column_stack([-np.cos(ia), np.zeros(NI), np.sin(ia)])
base_ = np.column_stack([nrm[:, 0] * 2.06, iy, HW + np.where(nrm[:, 2] > 0, nrm[:, 2] * 2.05, nrm[:, 2] * 2.0)])
dirn = np.where(kind[:, None], np.column_stack([r.normal(0, .06, NI), r.normal(0, .06, NI), -np.ones(NI)]), -nrm + r.normal(0, .55, (NI, 3)))
dirn /= np.linalg.norm(dirn, axis=1)[:, None]
ln = np.where(kind, r.uniform(.15, .7, NI), r.uniform(.08, .3, NI))
wd_ = np.where(kind, r.uniform(.015, .04, NI), r.uniform(.015, .045, NI))
e1 = np.cross(dirn, (0.31, 0.9, 0.2))
e1 /= np.linalg.norm(e1, axis=1)[:, None]
e2 = np.cross(dirn, e1)
aa = np.arange(5) * TAU / 5
ringv = e1[:, None] * np.cos(aa)[None, :, None] + e2[:, None] * np.sin(aa)[None, :, None]
IF = [(k * 6 + i, k * 6 + (i + 1) % 5, k * 6 + 5) for k in range(NI) for i in range(5)]
ice = mesh_obj("ice", np.zeros((NI * 6, 3)), IF, C, im, smooth=False)

# snow-like motes in the cold air
NM = 260
mp = np.column_stack([r.uniform(-1.7, 1.7, NM), r.uniform(0, 16, NM), r.uniform(.2, 3.5, NM)])
mv, mf = ico(1)
mm, t = new_mat("mote")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (.8, .95, 1, 1), "Strength": 2.0}).outputs[0]})
motes = mesh_obj("motes", np.zeros((NM * len(mv), 3)), [tuple(i + k * len(mv) for i in f) for k in range(NM) for f in mf], C, mm)
motes.visible_shadow = False
endm, t = new_mat('end')
t.n('ShaderNodeOutputMaterial', {0: t.n('ShaderNodeEmission', {'Color': mixc(t, ICE.of(t), mixc(t, HEAT.of(t), '#4A4F58', '#D8551A'), '#8FD4EC'), 'Strength': 1.0}).outputs[0]})
mesh_obj('end', np.array([(-4, LEN - 1, -1), (4, LEN - 1, -1), (4, LEN - 1, 6), (-4, LEN - 1, 6)], float), [(0, 1, 2, 3)], C, endm)
cam = camera(sc, (0, 0, 1.75), (0, 10, 1.75), fov=78)
cam.data.clip_start = .05
bloom(sc, threshold=1.2, size=6)


def update(f):
    s = f / 30
    y = .0 + .55 * s
    cam.location = (.12 * math.sin(s * .8), y, 1.6 + .03 * math.sin(s * 2.1))
    aim(cam, (.1 * math.sin(s * .5), y + 10, 1.12))
    h = float(ramp(f, 18, 62)) * (1 + .06 * math.sin(s * 5))
    fr = -3 + 73 * float(ramp(f, 246, 304, linear)) ** 1.25 if f >= 246 else -30
    ic = float(ramp(f, 252, 300))
    HEAT.set(h)
    FRONT.set(fr)
    ICE.set(ic)
    base, hot, cold = np.array((1, .85, .66)), np.array((1, .42, .14)), np.array((.62, .88, 1.0))
    c = base + (hot - base) * h
    c = c + (cold - c) * ic
    hotc = base + (hot - base) * h
    for o in lights:
        q = float(np.clip((fr - o.location.y - 2) / 6, 0, 1))
        o.data.color, o.data.energy = tuple(hotc + (cold - hotc) * q), (60 + 40 * h) * (1 - q) + 120 * q
    q = float(np.clip((fr - y) / 4, 0, 1))
    fill.data.color, fill.data.energy = tuple(hotc + (cold - hotc) * q), 30 + 20 * q
    fill.location = (0, y - 2, 2.6)
    g = np.clip((fr - iy - 6) / 5, 0, 1)
    g = 1 - (1 - g) ** 3
    v = np.zeros((NI, 6, 3))
    v[:, :5] = base_[:, None] + ringv * (wd_ * g)[:, None, None]
    v[:, 5] = base_ + dirn * (ln * g)[:, None]
    ice.data.vertices.foreach_set("co", v.reshape(-1).astype(np.float32))
    ice.data.update()
    ice.hide_render = f < 247
    motes.hide_render = f < 254
    p = mp.copy()
    p[:, 2] = .2 + (mp[:, 2] - .22 * s * (1 + mp[:, 0] * .2)) % 3.3
    p[:, 1] += y + .4
    p[:, 0] += .1 * np.sin(s + mp[:, 1] * 3)
    v = (mv[None] * (.006 + .008 * (mp[:, 1] % 1))[:, None, None] * ic + p[:, None]).reshape(-1)
    motes.data.vertices.foreach_set("co", v.astype(np.float32))
    motes.data.update()


animate(update, N_)
