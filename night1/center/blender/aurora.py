"""Night, snowy mountains round a frozen lake that mirrors them; tall green curtains with violet tops sway over it; stars.
Horizon at y 760, peaks up to about y 590, sky above. The mirror is a real upside-down copy under thin ice. EEVEE, no text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from globe import *

N_ = TOTAL(240)
sc, C = setup("EEVEE", samples=28, look="AgX - Medium High Contrast", exposure=.25, size=(1920, 1080))
clock, glowc = Clock(), Clock()
EYE = 2.4
cam = camera(sc, (0, 0, EYE), (0, 100, EYE), fov=45, shift=(0, .2037))
MOON = np.array([-.62, -.30, .52]); MOON /= np.linalg.norm(MOON)
flip = link(bpy.data.objects.new("mirror", None), C)
flip.scale = (1, 1, -1)

# ---- sky: the same above and, for the ice, below
t = NT(sc.world.node_tree)
sp = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]})
up = t.math("ABSOLUTE", sp.outputs[2])
d = t.n("ShaderNodeCombineXYZ", {0: sp.outputs[0], 1: sp.outputs[1], 2: up}).outputs[0]
s_ = None
for k, rad, br in ((150.0, .10, 2.6), (80.0, .070, 6.0), (34.0, .040, 14.0)):
    v = t.n("ShaderNodeTexVoronoi", {"Vector": d, "Scale": k})
    a = t.math("POWER", rng(t, v.outputs["Distance"], rad, 0), 2.0)
    c = t.n("ShaderNodeSeparateColor", {0: v.outputs["Color"]})
    tw = t.math("ADD", .8, t.math("MULTIPLY", t.math("SINE", t.math("ADD", t.math("MULTIPLY", clock.of(t), .16), t.math("MULTIPLY", c.outputs[2], 60.0))), .2))
    a = t.math("MULTIPLY", t.math("MULTIPLY", a, tw), t.math("MULTIPLY", rng(t, c.outputs[0], .5, 1.0), br))
    a = vm(t, "SCALE", mixc(t, c.outputs[1], "#A8C8FF", "#FFE6C8"), s=a)
    s_ = a if s_ is None else vm(t, "ADD", s_, a)
base = ramp_node(t, up, [(.0, "#1B3F66"), (.10, "#112A50"), (.28, "#0A1A3C"), (.6, "#060D28")])
n = noise(t, d, 3.0, 6.0, .6)
base = vm(t, "SCALE", base, s=rng(t, n, .3, .7, .75, 1.3))
base = vm(t, "ADD", base, vm(t, "SCALE", lin("#1E9A6A"), s=t.math("MULTIPLY", glowc.of(t), rng(t, up, .4, .05, .0, .06))))
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": vm(t, "ADD", base, vm(t, "SCALE", s_, s=rng(t, up, .02, .2)))}).outputs[0]})

# ---- land: a fan of points out from the camera, height by ridged noise; moonlight and its shadows are baked per point
NA, NR = 1300, 460
an = np.radians(np.linspace(-44, 44, NA))
rr = 34 * (420 / 34) ** np.linspace(0, 1, NR)
A, RR = np.meshgrid(an, rr)
X, Y = np.tan(A) * RR, RR


def height(x, y, oct_=9):
    p = np.stack([x, y, np.full_like(x, 3.3)], -1).astype(np.float32)
    w = 14 * (fbm(p, .02, 3, 410) - .5)
    q = p + np.stack([w, .6 * w, 0 * w], -1)
    ridge = fbm(q, .0125, oct_, 430, .47, True)
    big = fbm(p, .0085, 3, 450)
    fx = np.abs(x) / np.maximum(y, 1)                                  # bearing: the valley opens in the middle
    far = sstep(y, 62, 190)
    env_ = far * (.55 + .85 * sstep(fx, .02, .55)) * (.55 + .9 * big)
    near = sstep(y, 50, 105) * sstep(fx, .30, .75) * .30
    shore = 52 + 26 * (fbm(p, .035, 4, 470) - .5) - 9 * sstep(fx, .25, .75)
    low = np.clip((y - shore) / 22, -1, 1)
    return 1.6 * low + low.clip(0, 1) * (.9 * fbm(p, .16, 4, 480) + (env_ + near) * GAIN * np.clip(ridge - .08, 0, 1) ** 1.25)


# every bearing gets its own scale, so the skyline is jagged all along yet stays 110-180 px above the horizon (y 580-650)
GAIN = 52.0
_b = np.radians(np.linspace(-46, 46, 700))
_y = np.geomspace(60, 400, 160)[:, None]
top = (height(np.tan(_b)[None] * _y, _y + 0 * _b[None], 6) / _y * 1303.6).max(0)
kn = np.exp(-(np.arange(-110, 111) / 38.0) ** 2)
sm_top = np.convolve(np.pad(top, 110, "edge"), kn / kn.sum(), "valid")
want = 128 + 26 * np.sin(_b * 7.5 + 2.2) + 10 * np.sin(_b * 17)
K_B = want / sm_top


def scaled(x, y, oct_=9):
    return height(x, y, oct_) * mix(1, np.interp(np.arctan2(x, y), _b, K_B), sstep(y, 70, 110))


Z = scaled(X, Y)
print("peak elevation px", (Z / Y * 1303.6).max(), flush=True)
P_ = np.stack([X, Y, Z], -1)
du, dv = np.gradient(P_, axis=1), np.gradient(P_, axis=0)
Nn = np.cross(du, dv); Nn /= np.linalg.norm(Nn, axis=-1)[..., None]
Nn *= np.sign(Nn[..., 2:])
sh = np.ones_like(Z)
for s in (1.5, 3, 5, 8, 12, 18, 26, 38):
    q = P_ + MOON * s
    sh = np.minimum(sh, 1 - sstep(scaled(q[..., 0], q[..., 1], 6) - q[..., 2], -.2, 1.0 + s * .06))
lit = np.clip(Nn @ MOON, 0, 1) * sh
pn = np.stack([X, Y, Z], -1).astype(np.float32)
rockm = sstep(Nn[..., 2] + .30 * (fbm(pn, .35, 4, 500) - .5), .74, .56) * sstep(Z, 2, 8)
ix = np.arange(NA * NR).reshape(NR, NA)
F_ = np.stack([ix[:-1, :-1], ix[:-1, 1:], ix[1:, 1:], ix[1:, :-1]], -1).reshape(-1, 4)
F_ = F_[(P_.reshape(-1, 3)[F_][:, :, 2] > -.05).any(1)]
m, t = new_mat("snow")
a = t.n("ShaderNodeSeparateColor", {0: t.n("ShaderNodeAttribute", attribute_name="bake").outputs["Color"]})
lt, up_, rk = a.outputs[0], a.outputs[1], a.outputs[2]
g = t.n("ShaderNodeTexCoord").outputs["Object"]
fine = noise(t, g, .9, 5.0, .65)
snow = mixc(t, rk, "#DCE9F6", "#232B38")
l = vm(t, "ADD", vm(t, "SCALE", lin("#A9C6FF"), s=t.math("MULTIPLY", lt, .62)), vm(t, "SCALE", lin("#2C4E86"), s=.34))
l = vm(t, "ADD", l, vm(t, "SCALE", lin("#3CF09A"), s=t.math("MULTIPLY", t.math("MULTIPLY", up_, glowc.of(t)), .17)))
c = vm(t, "SCALE", vm(t, "MULTIPLY", snow, l), s=rng(t, fine, .3, .7, .82, 1.15))
dist = vm(t, "LENGTH", g)
hz = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("DIVIDE", dist, -520.0)))
low = rng(t, t.n("ShaderNodeSeparateXYZ", {0: g}).outputs[2], 13.0, 0.0, .0, .38, smooth=True)
hz = t.math("ADD", hz, t.math("MULTIPLY", low, rng(t, dist, 45, 160)), clamp=True)
c = mixc(t, hz, c, "#1B3C5E")
out(t, emit(t, c))


def bake(ob):
    at = ob.data.attributes.new("bake", "FLOAT_COLOR", "POINT")
    at.data.foreach_set("color", np.stack([lit, Nn[..., 2], rockm, np.ones_like(lit)], -1).astype(np.float32).ravel())
    return ob


land = bake(mesh_obj("land", P_.reshape(-1, 3), F_, C, m))
land2 = link(bpy.data.objects.new("land2", land.data), C)
land2.parent = flip

# ---- firs along the far shore, a few big ones close by on both sides
V, Fc = [], []
for k in range(6):                                                  # stacked ragged skirts
    b, h0, h1, r0 = len(V), .10 + .145 * k, .10 + .145 * k + .26, .23 * (1 - k / 6.6)
    for q in range(14):
        a_ = q * TAU / 14
        V.append((math.cos(a_) * r0 * (1 if q % 2 else .66), math.sin(a_) * r0 * (1 if q % 2 else .66), h0 - (.03 if q % 2 else 0)))
    V.append((0, 0, h1))
    Fc += [(b + q, b + (q + 1) % 14, b + 14) for q in range(14)]
tm, t = new_mat("fir")
nz = t.math("ABSOLUTE", t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[2])
c, _ = inst_col(t)
wn = noise(t, t.n("ShaderNodeNewGeometry").outputs["Position"], 5.0, 3.0)
frost = t.math("MULTIPLY", rng(t, nz, .15, .5), rng(t, wn, .42, .60))
out(t, emit(t, vm(t, "ADD", vm(t, "SCALE", c, s=rng(t, frost, 0, 1, .07, .8)), vm(t, "SCALE", lin("#2AD890"), s=t.math("MULTIPLY", t.math("MULTIPLY", frost, glowc.of(t)), .05)))))
r_ = np.random.RandomState(6)
NT_ = 900
ta = r_.uniform(-.80, .80, NT_ * 6)
ty = r_.uniform(44, 92, NT_ * 6)
tx = ta * ty
tz = scaled(tx, ty)
grove = fbm(np.stack([tx, ty, 0 * tx], -1).astype(np.float32), .09, 3, 520)
ok = np.where((tz > .35) & (tz < 9) & (grove > .47))[0][:NT_]
NT_ = len(ok)
th = r_.uniform(1.3, 3.2, NT_)
tpos = np.column_stack([tx[ok], ty[ok], tz[ok] - .1])
hzt = (1 - np.exp(-ty[ok] / 420))[:, None]
tcol = np.array(lin("#7E9CC4")) * (1 - hzt) * .5 + np.array(lin("#16304C")) * hzt
for par in (None, flip):
    src = mesh_obj("firsrc", V, Fc, C, smooth=False)
    tr = Inst("firs", NT_, C, src, tm, parent=par)
    tr.set(tpos, np.column_stack([0 * th, 0 * th, r_.uniform(0, TAU, NT_)]), np.column_stack([th * .9, th * .9, th]), tcol)

# ---- the ice: clear dark panes with white cracks and blown snow; what is clear shows the mirror world
im, t = new_mat("ice")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
wv = vm(t, "ADD", p, vm(t, "SCALE", noise(t, p, .35, 4.0, out=1), s=1.6))
e1 = t.n("ShaderNodeTexVoronoi", {"Vector": wv, "Scale": .16}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
e2 = t.n("ShaderNodeTexVoronoi", {"Vector": wv, "Scale": .55}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
gate = noise(t, p, .22, 3.0)
ck = t.math("MAXIMUM", rng(t, e1, .010, 0), t.math("MULTIPLY", rng(t, e2, .016, 0), rng(t, gate, .45, .62)))
veil = t.math("MULTIPLY", t.math("ADD", rng(t, e1, .09, 0, smooth=True), t.math("MULTIPLY", rng(t, e2, .16, 0, smooth=True), .5)), .13)
drift = noise(t, t.n("ShaderNodeMapping", {"Vector": p, "Scale": (.055, .20, 1)}).outputs[0], 1.0, 7.0, .62)
sn = rng(t, drift, .555, .66, smooth=True)
look_ = t.n("ShaderNodeCameraData").outputs["View Distance"]
opaque = t.math("ADD", rng(t, look_, 4, 30, .34, .12), t.math("ADD", t.math("MULTIPLY", ck, .55), veil), clamp=True)
opaque = t.math("MAXIMUM", opaque, t.math("MULTIPLY", sn, .93))
sp_ = noise(t, p, 9.0, 4.0, .7)
gl = vm(t, "SCALE", lin("#3CF09A"), s=t.math("MULTIPLY", glowc.of(t), .17))
sc_ = vm(t, "SCALE", vm(t, "ADD", vm(t, "SCALE", lin("#7FA4DC"), s=.36), gl), s=rng(t, sp_, .3, .7, .75, 1.2))
ic = vm(t, "ADD", lin("#0A2438"), vm(t, "SCALE", vm(t, "ADD", lin("#6FA8D8"), gl), s=t.math("ADD", t.math("MULTIPLY", ck, .5), veil)))
out(t, t.n("ShaderNodeMixShader", {0: opaque, 1: t.n("ShaderNodeBsdfTransparent", {0: (.80, .88, .94, 1)}).outputs[0], 2: emit(t, mixc(t, sn, ic, sc_))}).outputs[0])
mesh_obj("ice", [(-130, 1, 0), (130, 1, 0), (130, 110, 0), (-130, 110, 0)], [(0, 1, 2, 3)], C, im, smooth=False)

# ---- curtains: folded ribbons; rays, lower hem and violet tops in the shader
NU, NV = 900, 26
U_ = np.linspace(0, 1, NU)
CUR = [  # path points (x, y, height of the hem), curtain height, folds, strength, seed
    ([(105, 60, 46), (62, 92, 44), (18, 118, 42), (-34, 150, 42), (-70, 210, 48), (-190, 300, 60)], 62, (6.5, 2.6), 1.0, 1),
    ([(190, 170, 64), (110, 200, 60), (40, 190, 56), (-20, 230, 62), (-90, 220, 60), (-160, 170, 62)], 85, (9.0, 3.2), .62, 2),
    ([(-120, 70, 58), (-74, 95, 52), (-60, 140, 50), (-18, 185, 50), (30, 260, 58), (150, 330, 66)], 66, (7.0, 2.4), .72, 3)]


def spline(pts):
    pts = np.array(pts, float)
    pts = np.vstack([2 * pts[0] - pts[1], pts, 2 * pts[-1] - pts[-2]])
    k = U_ * (len(pts) - 3)
    i_ = np.minimum(k.astype(int), len(pts) - 4)
    u = (k - i_)[:, None]
    a, b, c, d_ = pts[i_], pts[i_ + 1], pts[i_ + 2], pts[i_ + 3]
    return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d_) * u ** 2 + (3 * b - a - 3 * c + d_) * u ** 3)


def curtain_mat(name, power, seed):
    m, t = new_mat(name, blended=True)
    a = t.n("ShaderNodeSeparateColor", {0: t.n("ShaderNodeAttribute", attribute_name="uv_").outputs["Color"]})
    u, v = a.outputs[0], a.outputs[1]
    tm_ = clock.of(t)
    cx = lambda ku, kt, off: t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", u, ku), 1: t.math("MULTIPLY", tm_, kt), 2: seed * 7.7 + off}).outputs[0]
    ray = noise(t, cx(95.0, .016, 0.), 1.0, 3.0, .6)
    fine = noise(t, cx(330.0, .035, 3.), 1.0, 2.0, .5)
    slow = noise(t, cx(7.0, .011, 6.), 1.0, 2.0, .5)
    k = t.math("MULTIPLY", rng(t, ray, .28, .72, .12, 1.25), rng(t, fine, .25, .75, .65, 1.25))
    k = t.math("MULTIPLY", k, rng(t, slow, .33, .62, .22, 1.3, smooth=True))
    # tall rays reach higher; bright hem, long fading top
    vv = t.math("DIVIDE", v, rng(t, ray, .3, .7, .55, 1.15))
    hem = rng(t, v, .0, .055, smooth=True)
    fall = t.math("ADD", t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", vv, -4.2)), 1.0), t.math("MULTIPLY", rng(t, vv, 1.0, .25, smooth=True), .20))
    fall = t.math("MULTIPLY", fall, rng(t, v, 1.0, .7, smooth=True))
    ends = t.math("MULTIPLY", rng(t, u, 0, .10, smooth=True), rng(t, u, 1, .88, smooth=True))
    col = ramp_node(t, t.math("ADD", vv, t.math("MULTIPLY", t.math("SUBTRACT", slow, .5), .2)), [(.0, "#8CFFB0"), (.12, "#2CF57E"), (.34, "#12D98A"), (.52, "#3E7FE0"), (.68, "#8A3FF0"), (.95, "#C03CD8")])
    k = t.math("MULTIPLY", t.math("MULTIPLY", t.math("MULTIPLY", k, hem), t.math("MULTIPLY", fall, ends)), power * .62)
    additive(t, col, t.math("MULTIPLY", k, rng(t, vv, .35, .75, 1.0, 2.1)))
    return m


curt = []
iv = np.arange(NU * NV).reshape(NU, NV)
fq = np.stack([iv[:-1, :-1], iv[1:, :-1], iv[1:, 1:], iv[:-1, 1:]], -1).reshape(-1, 4)
v_ = np.linspace(0, 1, NV)
for pts, tall, folds, pw, seed in CUR:
    ob = mesh_obj(f"curtain{seed}", np.zeros((NU * NV, 3)), fq, C, curtain_mat(f"curtain{seed}", pw, seed))
    at = ob.data.attributes.new("uv_", "FLOAT_COLOR", "POINT")
    at.data.foreach_set("color", np.column_stack([np.repeat(U_, NV), np.tile(v_, NU), np.zeros(NU * NV), np.ones(NU * NV)]).astype(np.float32).ravel())
    o2 = link(bpy.data.objects.new(f"curtain{seed}m", ob.data), C)
    o2.parent = flip
    curt.append((ob, spline(pts), tall, folds, seed))

# ---- snow dust drifting low over the ice
ND = 260
dust = Particles("dust", ND, C)
dp = np.column_stack([r_.uniform(-9, 9, ND), r_.uniform(6, 26, ND), r_.uniform(.1, 4.6, ND)])
dk = r_.rand(ND)
bloom(sc, threshold=.9, size=7)


def update(f):
    clock.set(f)
    glowc.set(1 + .16 * math.sin(f * .045) + .08 * math.sin(f * .11 + 1))
    cam.location = (-.9 + .0075 * f, .006 * f, EYE)
    for ob, base_, tall, (a1, a2), sd in curt:
        s = U_ * 6.0 + sd * 3.1
        T = np.gradient(base_[:, :2], axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None]
        nn = np.column_stack([-T[:, 1], T[:, 0]])
        w = f / 30
        side = a1 * np.sin(2.3 * s - .42 * w) + .55 * a1 * np.sin(4.9 * s + .60 * w + 1) + a2 * np.sin(11.3 * s - 1.15 * w) + .45 * a2 * np.sin(23.0 * s + 1.7 * w)
        slip = .7 * a2 * np.cos(11.3 * s - 1.15 * w)
        foot = base_[:, :2] + nn * side[:, None] + T * slip[:, None]
        hem = .70 * base_[:, 2] + 2.4 * np.sin(3.1 * s + .5 * w) + 1.0 * np.sin(9.0 * s - .9 * w)
        lean = nn * (.10 * tall)
        co = np.empty((NU, NV, 3), np.float32)
        co[..., :2] = foot[:, None] + lean[:, None] * v_[None, :, None]
        co[..., 2] = hem[:, None] + tall * v_[None]
        ob.data.vertices.foreach_set("co", co.ravel())
        ob.data.update()
    q = dp.copy()
    q[:, 0] = (dp[:, 0] + (.012 + .02 * dk) * f + 9) % 18 - 9
    q[:, 2] = np.maximum(dp[:, 2] - .004 * f * (1 + dk) + .08 * np.sin(.05 * f + 30 * dk), .02)
    dust.set(q, .004 + .009 * dk ** 3, np.array(lin("#BFE8E0")) * (.35 + .4 * np.sin(.09 * f + 50 * dk) ** 2)[:, None])


animate(update, N_)
