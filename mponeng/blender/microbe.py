"""Lone microbe (Candidatus Desulforudis audaxviator): a rod-shaped bacterium in emerald water, fed by uranium decay.
0-184 teaser (lights up at 57, amber radiation from 123) | 185-344 hero | 345-460 uranium grain, flare at 392, particles
from 435 | 461-530 hydrogen pairs stream in, a pulse per arrival | 531-651 small and alone | 652-729 five grains in the
rock flash (660, 672, 684, 696, 708). EEVEE, no text. Env as kit.animate, plus TOTAL (default 730). px(x, y) maps screen
pixels to the plane of the microbe (264 px per unit)."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../templates/blender"))
sys.path.insert(0, HERE_)
from kit import *
from common import *

N_ = TOTAL(730)
sc, C = setup("EEVEE", samples=16, look="AgX - Medium High Contrast", exposure=0.4)
r = np.random.RandomState(9)
D = 10.0
U = 960 / (D * math.tan(math.radians(20)))  # px per unit at y=0


def px(x, y, d=0.0):
    k = (D + d) / D
    return np.array(((x - 540) / U * k, d, (960 - y) / U * k))


GLOW, ROCK, BGK, HOT = Clock(), Clock(), Clock(), Clock()
FL = [Clock() for _ in range(5)]


def mixc(t, k, a, b, **kw):
    f = lambda c: c if isinstance(c, bpy.types.NodeSocket) else (*(lin(c) if isinstance(c, str) else c), 1)
    return t.n("ShaderNodeMix", {"Factor": k, "A": f(a), "B": f(b)}, data_type="RGBA", **kw).outputs["Result"]


def rng(t, x, a, b, c=0.0, d=1.0):
    return t.n("ShaderNodeMapRange", {0: x, 1: a, 2: b, 3: c, 4: d}).outputs[0]


# ---- water: emerald, brighter behind the microbe
t = NT(sc.world.node_tree)
w = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Window"]})
dx, dy = t.math("SUBTRACT", w.outputs[0], .5), t.math("MULTIPLY", t.math("SUBTRACT", w.outputs[1], .6), 1.35)
rad = t.math("SQRT", t.math("ADD", t.math("MULTIPLY", dx, dx), t.math("MULTIPLY", dy, dy)))
cl = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs["Window"], "Scale": 2.2, "Detail": 3}).outputs[0]
bgc = mixc(t, rng(t, t.math("ADD", rad, t.math("MULTIPLY", t.math("SUBTRACT", cl, .5), .35)), .0, .75), "#1F9C78", "#04261F")
cam_bg = t.n("ShaderNodeBackground", {"Color": bgc, "Strength": BGK.of(t)}).outputs[0]
amb = t.n("ShaderNodeBackground", {"Color": (*lin("#2FB892"), 1), "Strength": t.math("MULTIPLY", BGK.of(t), .45)}).outputs[0]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: amb, 2: cam_bg}).outputs[0]})

# ---- the microbe, built along x, length 3.2, radius .4
RL, RR = 1.2, .4
root = link(bpy.data.objects.new("microbe", None), C)
prof = [(RR * math.sin(a), RL + RR * math.cos(a)) for a in np.linspace(.001, math.pi / 2, 22)] + [(RR, x) for x in np.linspace(RL, -RL, 90)[1:-1]] + [(RR * math.cos(a), -RL - RR * math.sin(a)) for a in np.linspace(0, math.pi / 2 - .001, 22)]
pr = np.array(prof)
NA = 72
ang = np.arange(NA) * TAU / NA
V = np.concatenate([np.column_stack([pr[:, 1], pr[:, 0] * math.cos(a), pr[:, 0] * math.sin(a)]) for a in ang])
nm = np.column_stack([np.zeros(len(V)), V[:, 1], V[:, 2]]) / RR
V = V + nm * (.012 * smooth_noise(V, 2, 5) + .010 * smooth_noise(V, 3, 12))[:, None]
V[:, 2] += .035 * np.sin(V[:, 0] * 1.3)  # a slight bend, so it is not a perfect pill
m_ = len(pr)
F = [(i * m_ + j, i * m_ + j + 1, ((i + 1) % NA) * m_ + j + 1, ((i + 1) % NA) * m_ + j) for i in range(NA) for j in range(m_ - 1)]
mem, t = new_mat("membrane", blended=True)
p = t.n("ShaderNodeTexCoord").outputs["Object"]
fc = t.n("ShaderNodeLayerWeight", {"Blend": .42}).outputs["Facing"]
vor = t.n("ShaderNodeTexVoronoi", {"Vector": p, "Scale": 17.0}).outputs["Distance"]
nz = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 5.0, "Detail": 4}).outputs[0]
bmp = t.n("ShaderNodeBump", {"Height": t.math("ADD", t.math("SUBTRACT", 1.0, vor), nz), "Strength": .5, "Distance": .035}).outputs[0]
rimc = mixc(t, HOT.of(t), "#7DFFC8", "#FFC15A")
bs = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, nz, "#0E8F66", "#57D99B"), "Roughness": .22, "Specular IOR Level": .8, "Coat Weight": .6, "Coat Roughness": .08, "Normal": bmp,
    "Emission Color": rimc, "Emission Strength": t.math("MULTIPLY", t.math("ADD", t.math("MULTIPLY", t.math("POWER", fc, 2.2), 1.5), .1), GLOW.of(t)), "Alpha": rng(t, fc, .0, .75, .46, 1.0)})
t.n("ShaderNodeOutputMaterial", {0: bs.outputs[0]})
mesh_obj("membrane", V, F, C, mem, parent=root)
# short hairs
nh = 420
hx, ha = r.uniform(-RL - .2, RL + .2, nh), r.uniform(0, TAU, nh)
rr_ = np.where(np.abs(hx) > RL, np.sqrt(np.clip(RR ** 2 - (np.abs(hx) - RL) ** 2, 0, 1)), RR)
seg = []
for x, a, q in zip(hx, ha, rr_):
    n_ = np.array((max(0, abs(x) - RL) * np.sign(x) / RR, math.cos(a) * q / RR, math.sin(a) * q / RR))
    b0 = np.array((x, math.cos(a) * q, math.sin(a) * q + .035 * math.sin(x * 1.3)))
    seg.append((b0, b0 + n_ * r.uniform(.05, .11) + r.normal(0, .015, 3)))
hm, t = new_mat("hair")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#8CEBC0"), 1), "Roughness": .4, "Emission Color": (*lin("#7DFFC8"), 1), "Emission Strength": t.math("MULTIPLY", GLOW.of(t), .35)}).outputs[0]})
mesh_obj("hairs", *struts(seg, .0045, 4), C, hm, parent=root)
# DNA: a loose coiled loop, and granules, glowing through the membrane
s_ = np.linspace(0, 1, 420)
dna = np.column_stack([1.12 * np.cos(TAU * s_) * (1 - .1 * np.cos(9 * TAU * s_)), .15 * np.sin(TAU * s_ * 17) + .05 * np.sin(TAU * s_), .16 * np.cos(TAU * s_ * 17) + .08 * np.sin(TAU * s_ * 2)])


def sweep(P, rr, n=6):
    P = np.asarray(P)
    d = np.gradient(P, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    e1 = np.cross(d, (.2, .9, .3))
    e1 /= np.linalg.norm(e1, axis=1)[:, None]
    e2 = np.cross(d, e1)
    a = np.arange(n) * TAU / n
    rr = np.broadcast_to(rr, len(P))
    v = P[:, None] + (e1[:, None] * np.cos(a)[None, :, None] + e2[:, None] * np.sin(a)[None, :, None]) * rr[:, None, None]
    return v.reshape(-1, 3)


def sweepf(m, n=6):
    return [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)]


dm, t = new_mat("dna")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": mixc(t, HOT.of(t), "#D8FFB0", "#FFD070"), "Strength": t.math("MULTIPLY", GLOW.of(t), 5.0)}).outputs[0]})
mesh_obj("dna", sweep(dna, .016), sweepf(420), C, dm, parent=root)
iv, iff = ico(2)
ng = 90
gp = np.column_stack([r.uniform(-1.3, 1.3, ng), r.normal(0, .13, ng), r.normal(0, .13, ng)])
gm, t = new_mat("gran")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (*lin("#5DF0A8"), 1), "Strength": t.math("MULTIPLY", GLOW.of(t), 1.8)}).outputs[0]})
mesh_obj("granules", (iv[None] * r.uniform(.012, .035, ng)[:, None, None] + gp[:, None]).reshape(-1, 3), [tuple(i + k * len(iv) for i in f) for k in range(ng) for f in iff], C, gm, parent=root)
# flagella, rebuilt every frame
FG = [(-1.55, .05, .05, 2.3, 0.0), (-1.5, -.12, -.1, 1.9, 2.1), (-1.42, .1, .2, 2.0, 4.0)]
fo = [mesh_obj("flag", np.zeros((70 * 6, 3)), sweepf(70), C, hm, parent=root) for _ in FG]

lt = {}
for n_, loc, sz, c in (("key", (-3.5, -4, 4.5), 2.5, "#E8FFF4"), ("rim", (3.5, 3.5, 3), 2.5, "#6CFFD0"), ("under", (1, 2, -4), 3, "#1FD6A0")):
    lt[n_] = softbox(sc, loc, (0, 0, .5), sz, 0, c)

# ---- drifting specks, soft with depth
NP = 230
pp = np.column_stack([r.uniform(-4, 4, NP), r.uniform(-4.5, 7, NP), r.uniform(-5, 5, NP)])
ps = r.uniform(.008, .03, NP)
sv, sf = ico(2)
SPF = [tuple(i + k * len(sv) for i in f) for k in range(NP) for f in sf]
sm, t = new_mat("speck")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (*lin("#8FF5CC"), 1), "Strength": t.math("MULTIPLY", BGK.of(t), .9)}).outputs[0]})
specks = mesh_obj("specks", np.zeros((NP * len(sv), 3)), SPF, C, sm)

# ---- uranium: dark faceted mineral with glowing amber cracks
def grain(name, size, clock, seed, always=.35):
    v, f = ico(3)
    rr = np.random.RandomState(seed)
    pl = rr.normal(size=(13, 3))
    pl /= np.linalg.norm(pl, axis=1)[:, None]
    lim = rr.uniform(.68, .92, 13)
    q = np.min(np.where(v @ pl.T > .02, lim / np.maximum(v @ pl.T, .02), 9), axis=1)  # cut a ball by planes: crystal facets
    v = v * np.minimum(q, 1.05)[:, None] * size
    m, t = new_mat(name)
    p = t.n("ShaderNodeTexCoord").outputs["Object"]
    ed = t.n("ShaderNodeTexVoronoi", {"Vector": p, "Scale": 1.25 / size}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
    ck = rng(t, ed, .0, .035, 1.0, 0.0)
    halo = rng(t, ed, .0, .22, .28, 0.0)
    nn = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 6 / size, "Detail": 4}).outputs[0]
    es = t.math("MULTIPLY", t.math("ADD", t.math("MULTIPLY", ck, 5.0), halo), t.math("ADD", clock.of(t), always))
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, nn, "#2B2A1C", "#8A7A2C"), "Roughness": .3, "Metallic": .35, "Emission Color": mixc(t, ck, "#FF8A12", "#FFD84A"), "Emission Strength": es,
        "Normal": t.n("ShaderNodeBump", {"Height": nn, "Strength": .4, "Distance": .03 * size}).outputs[0]})
    t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
    ob = mesh_obj(name, v, f, C, m, smooth=False)
    ld = bpy.data.lights.new(name, "POINT")
    ld.color, ld.shadow_soft_size, ld.energy = lin("#FFA62B"), .3, 0
    return ob, link(bpy.data.objects.new(name + "_l", ld), C)


UR = Clock()
ur, url = grain("uranium", .78, UR, 5)
GP = [px(165, 480, .5), px(925, 420, .5), px(150, 1080, .5), px(930, 1120, .5), px(540, 1330, .4)]
gr = [grain(f"g{i}", .3, FL[i], 20 + i, .12) for i in range(5)]

# ---- rock pocket around the microbe for the last beat
gx, gz = np.meshgrid(np.linspace(-3.2, 3.2, 130), np.linspace(-5, 5, 200), indexing="ij")
Q = np.column_stack([gx.ravel(), np.zeros(gx.size), gz.ravel()])
dd = np.sqrt((Q[:, 0] / 1.35) ** 2 + ((Q[:, 2] - .98) / 1.45) ** 2) + .1 * smooth_noise(Q, 4, 2.2)
Q[:, 1] = 3.2 - 2.9 * np.array(ramp(dd, .65, 1.25)) + .16 * np.abs(smooth_noise(Q, 5, 4)) + .05 * smooth_noise(Q, 6, 11)
idx = np.arange(gx.size).reshape(gx.shape)
rm, t = new_mat("rock", blended=False)
p = t.n("ShaderNodeNewGeometry").outputs["Position"]
n1 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 2.5, "Detail": 6, "Roughness": .65}).outputs[0]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, n1, "#26312C", "#7E8A7C"), "Roughness": .7, "Normal": t.n("ShaderNodeBump", {"Height": n1, "Strength": .7, "Distance": .08}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
rock = mesh_obj("rock", Q, np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4).tolist(), C, rm)

# ---- moving particles: amber radiation streaks, blue-white hydrogen pairs
def pmat(name, c, e):
    m, t = new_mat(name)
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (*lin(c), 1), "Strength": e}).outputs[0]})
    return m


ov, of = ico(1)
NS = 150
streak = mesh_obj("streaks", np.zeros((NS * len(ov), 3)), [tuple(i + k * len(ov) for i in f) for k in range(NS) for f in of], C, pmat("ray", "#FFB02E", 9))
SA, SO, SS, SD = r.uniform(-.55, .75, NS), r.uniform(0, 1, NS), r.uniform(.7, 1.3, NS), r.uniform(-.35, .35, NS)
SX, SZ = r.uniform(-1, 1, NS), r.uniform(-1, 1, NS)
NHY = 16
h2m, t = new_mat("h2")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#DDF4FF"), 1), "Roughness": .15, "Coat Weight": .5, "Emission Color": (*lin("#9FDcFF"), 1), "Emission Strength": .7}).outputs[0]})
hv, hf = ico(3)
h2 = mesh_obj("h2", np.zeros((NHY * 2 * len(hv), 3)), [tuple(i + k * len(hv) for i in f) for k in range(NHY * 2) for f in hf], C, h2m)
ARR = [473 + i * 3.6 for i in range(NHY)]  # frame each pair is absorbed
HST = [px(1200, y, -.3) if i % 3 else px(-120, y, -.3) for i, y in enumerate(r.uniform(250, 1500, NHY))]
for o in (streak, h2, specks):
    o.visible_shadow = False
cam = camera(sc, (0, -D, 0), (0, 0, 0), fov=40, fstop=1.0, focus=(0, 0, .7))
cam.data.dof.aperture_fstop = .35
bloom(sc, threshold=1.0, size=7)


def put(ob, v):
    ob.data.vertices.foreach_set("co", np.asarray(v, np.float32).reshape(-1))
    ob.data.update()


def update(f):
    s = f / 30
    teaser, pocket = f < 185, f >= 652
    # --- pose: (screen x, y, scale, tilt)
    if teaser:
        k = f / 185
        X, Y, S, T = 540, 820, .92 + .14 * k, .5 - .12 * k
    else:
        X, Y, S, T = path({185: (540, 760, 1.0, .42), 345: (540, 760, 1.04, .3), 385: (640, 600, .84, .36), 455: (640, 600, .84, .3), 478: (540, 740, 1.0, .3), 530: (540, 740, 1.0, .24), 531: (540, 700, .46, .3), 652: (540, 700, .42, .2), 730: (540, 700, .46, .1)}, f) if f != 531 else (540, 700, .46, .3)
    if 530 <= f < 531:
        X, Y, S, T = 540, 740, 1.0, .24
    c = px(X, Y + 10 * math.sin(s * 1.4))
    root.location, root.scale = c, (S,) * 3
    root.rotation_euler = (s * .55, -T + .04 * math.sin(s * 1.1), .22 * math.sin(s * .6))
    for o, (x0, y0, z0, ln, ph) in zip(fo, FG):
        u = np.linspace(0, 1, 70)
        am = .17 * np.clip(u * 5, 0, 1)
        P = np.column_stack([x0 - u * ln, y0 * (1 + u * 2) + am * np.sin(u * 15 - s * 9 + ph), z0 * (1 + u * 3) + am * np.cos(u * 15 - s * 9 + ph)])
        put(o, sweep(P, .017 * (1 - .75 * u)))
    # --- light levels
    g, bk, li, hot = 1.0, 1.0, 1.0, 0.0
    if teaser:
        on = float(ramp(f, 55, 66)) * (1 + .7 * hit(f, 60, 7))
        g, li = on * (1.0 + .12 * math.sin(s * 4)), .02 + .5 * on
        bk = .03 + .3 * on
        hot = .55 * float(ramp(f, 123, 140))
    if 461 <= f < 531:
        g = 1 + max([1.5 * hit(f, a, 4) for a in ARR]) + .5 * float(ramp(f, 473, 520))
    fl = [hit(f, a, 9) for a in (660, 672, 684, 696, 708)]
    if pocket:
        bk, li = .6, 1.0
        g = 1 + 1.8 * max(fl) + .12 * sum(1 for a in (660, 672, 684, 696, 708) if f >= a)
        hot = .75 * max(fl)
    elif f >= 531:
        bk, li = .75, .9
    cam.data.dof.aperture_fstop = 1.6 if pocket else .35
    GLOW.set(g)
    BGK.set(bk)
    HOT.set(hot)
    lt["key"].data.energy, lt["rim"].data.energy, lt["under"].data.energy = 260 * li, 420 * li, 160 * li
    # --- uranium grain
    show = 345 <= f < 461
    ur.hide_render = url.hide_render = not show
    if show:
        e = float(ramp(f, 347, 384, out_cubic))
        ur.location = px(-260 + 540 * e, 1330 - 90 * e, -.2)
        ur.rotation_euler = (s * .25, s * .4, .3)
        fr_ = float(ramp(f, 386, 393)) * (1 + 1.6 * hit(f, 392, 8)) * (1 + .12 * math.sin(s * 17))
        UR.set(fr_ * 1.1)
        url.location, url.data.energy = Vector(ur.location) + Vector((.5, -1.2, .7)), 170 * fr_
    # --- grains in the rock
    rock.hide_render = not pocket
    for (o, l), c2, x, k in zip(gr, GP, fl, FL):
        o.hide_render = l.hide_render = not pocket
        o.location, k_ = c2, x
        o.rotation_euler = (c2[0], c2[2], 1)
        k.set(2.2 * x + (.35 if x > 0 else 0))
        l.location, l.data.energy = c2 + np.array((0, -.8, 0)), 130 * x
    # --- streaks
    vv = np.zeros((NS, len(ov), 3))
    if f >= 122 and f < 185 or 386 <= f < 461 or pocket:
        if teaser:
            o0 = np.column_stack([-3.2 + SX * .8, SD * 3, -2.6 + SZ * 2.4])
            d = np.column_stack([np.ones(NS), SD * .1, .55 + SA * .25])
            q, far, sz, act = ((s - 122 / 30) * 1.25 * SS + SO * .75) % 1, 8.5, (.3, .011), np.where((s - 122 / 30) * 1.25 * SS + SO * .75 - .75 * SO > 0, 1, 0)
            q = np.where(((s - 122 / 30) * 1.25 * SS) > SO * .8, ((s - 122 / 30) * 1.25 * SS - SO * .8) % 1, 0)
        elif pocket:
            i = np.arange(NS) % 5
            t0 = np.array((660, 672, 684, 696, 708))[i]
            o0 = np.array(GP)[i]
            tgt = np.array(c)[None] - o0 + np.column_stack([SX * .5, SD, SZ * .5])
            d, far, sz = tgt, 1.0, (.13, .011)
            q = np.clip((f - t0 - SO * 5) / 9, 0, 1) % 1
        else:
            wide = f < 435
            an = np.where(np.arange(NS) % 3 == 0, SA * 4, SA * .75 + .42) if wide else SA * .7 + .3
            o0 = np.repeat(np.array(ur.location)[None], NS, 0) + np.column_stack([np.cos(an), SD * 0, np.sin(an)]) * .45
            d = np.column_stack([np.cos(an), SD * .4, np.sin(an)])
            tt = (s - 388 / 30) * .95 * SS - SO * .55
            q, far, sz = np.where(tt > 0, tt % 1, 0), 4.6, (.15, .013)
        dl = np.linalg.norm(d, axis=1)[:, None]
        dn = d / dl
        pos = o0 + d * (q * far)[:, None]
        e1 = np.cross(dn, (0, 1, 0))
        e1 /= np.linalg.norm(e1, axis=1)[:, None]
        e2 = np.cross(dn, e1)
        live = ((q > .01) & (q < .99)) * np.clip((1 - q) * 5, 0, 1)
        vv = pos[:, None] + (dn[:, None] * ov[None, :, :1] * sz[0] + e1[:, None] * ov[None, :, 1:2] * sz[1] + e2[:, None] * ov[None, :, 2:] * sz[1]) * live[:, None, None]
    put(streak, vv)
    streak.hide_render = not np.any(vv)
    # --- hydrogen pairs
    h2.hide_render = not 461 <= f < 531
    if 461 <= f < 531:
        out = []
        for i in range(NHY):
            k = np.clip((f - ARR[i] + 24) / 24, 0, 1)
            tgt = c + np.array((((i * 37) % 17 / 17 - .5) * 1.9, -.25, ((i * 11) % 7 / 7 - .5) * .3 + (((i * 37) % 17 / 17 - .5) * 1.9) * .27))
            p = HST[i] * (1 - k ** 1.4) + tgt * k ** 1.4 + np.array((0, 0, .25 * math.sin(k * 5 + i)))
            sz = .105 * (1 if 0 < k < .93 else 0 if k <= 0 else (1 - k) / .07)
            a = s * 3 + i
            ax = np.array((math.cos(a), .3, math.sin(a))) * .085 * (sz / .105)
            out += [hv * sz + p + ax, hv * sz + p - ax]
        put(h2, out)
    q = pp + np.column_stack([.12 * np.sin(s * .5 + pp[:, 2]), 0 * s + 0 * ps, .1 * np.sin(s * .4 + pp[:, 0] * 2) + .08 * s * 0])
    q[:, 0] = (q[:, 0] + 4 + .1 * s) % 8 - 4
    put(specks, (sv[None] * ps[:, None, None] + q[:, None]))
    specks.hide_render = pocket


animate(update, N_)
