"""The inner core: a ball of white-hot iron made of long faceted crystals with bright seams, in turning orange-gold melt.
Centre (960, 470); radius 120 px and hazy at frame 0, 330 px by 140; from 300 tiny crystals drift in and settle like snow. EEVEE, no text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from globe import *

N_ = TOTAL(480)
sc, C = setup("EEVEE", samples=20, look="AgX - Medium High Contrast", exposure=.1, size=(1920, 1080))
clock, zoom, near = Clock(), Clock(), Clock()
R_ = np.random.RandomState(8)

# ---- the melt: slow turning swirls of gold and dark orange (a sky that only the direction decides)
t = NT(sc.world.node_tree)
d = t.n("ShaderNodeTexCoord").outputs["Generated"]
xz = t.n("ShaderNodeSeparateXYZ", {0: d})
px, pz = t.math("MULTIPLY", t.math("DIVIDE", xz.outputs[0], xz.outputs[1]), zoom.of(t)), t.math("MULTIPLY", t.math("DIVIDE", xz.outputs[2], xz.outputs[1]), zoom.of(t))
q = t.n("ShaderNodeCombineXYZ", {0: px, 1: pz, 2: t.math("MULTIPLY", clock.of(t), .0016)}).outputs[0]
rad = t.math("SQRT", t.math("ADD", t.math("MULTIPLY", px, px), t.math("MULTIPLY", pz, pz)))
q = t.n("ShaderNodeVectorRotate", {"Vector": q, "Axis": (0, 0, 1), "Angle": t.math("ADD", t.math("MULTIPLY", clock.of(t), .0011), t.math("DIVIDE", .22, t.math("ADD", rad, .12)))}).outputs[0]
w1 = vm(t, "SUBTRACT", noise(t, q, 5.0, 3.0, out=1), (.5, .5, .5))
w2 = vm(t, "ADD", q, vm(t, "SCALE", w1, s=.30))
w3 = vm(t, "SUBTRACT", noise(t, vm(t, "ADD", w2, (3.1, 1.7, 0.0)), 11.0, 4.0, .55, out=1), (.5, .5, .5))
q2 = vm(t, "ADD", w2, vm(t, "SCALE", w3, s=.13))
n = noise(t, q2, 6.5, 7.0, .56)
fil = noise(t, q2, 21.0, 5.0, .6)
x = t.math("ADD", t.math("MULTIPLY", n, .78), t.math("MULTIPLY", fil, .22))
col = ramp_node(t, x, [(.30, "#2E0A02"), (.42, "#7A2403"), (.51, "#C4520A"), (.60, "#EE8A1C"), (.72, "#FFC860")])
s = t.math("MULTIPLY", rng(t, x, .35, .7, .34, .74), rng(t, rad, .15, .62, 1.0, .55))
cb = t.n("ShaderNodeBackground", {"Color": col, "Strength": s}).outputs[0]
am = t.n("ShaderNodeBackground", {"Color": (*lin("#E07A24"), 1), "Strength": .35}).outputs[0]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: am, 2: cb}).outputs[0]})

# ---- the ball: every crystal is a tilted flat facet, stretched along one common axis
AX = 4.6


def cells(n, seed):
    r = np.random.RandomState(seed)
    s = r.normal(size=(n, 3))
    return s / np.linalg.norm(s, axis=1)[:, None], r.normal(size=(n, 3)), r.rand(n), r.rand(n)


BIG, SML = cells(110, 21), cells(520, 22)
K = np.array([1, 1, 1 / AX])


def look(v, S):
    """nearest crystal and how far its edge is (in stretched space, wobbled a little so edges are not ruler-straight)"""
    o_i, o_e = np.zeros(len(v), int), np.zeros(len(v))
    for a in range(0, len(v), 20000):
        w = v[a:a + 20000] * K
        dd = ((w[:, None] - (S[0] * K)[None]) ** 2).sum(-1) if len(S[0]) < 400 else (w ** 2).sum(1)[:, None] + ((S[0] * K) ** 2).sum(1)[None] - 2 * w @ (S[0] * K).T
        ix = np.argpartition(dd, 1, axis=1)[:, :2]
        d2 = np.take_along_axis(dd, ix, 1)
        sw = d2[:, 0] > d2[:, 1]
        i0, i1 = np.where(sw, ix[:, 1], ix[:, 0]), np.where(sw, ix[:, 0], ix[:, 1])
        gap = np.linalg.norm((S[0][i0] - S[0][i1]) * K, axis=1)
        o_i[a:a + 20000], o_e[a:a + 20000] = i0, np.abs(d2[:, 1] - d2[:, 0]) / (2 * np.maximum(gap, 1e-3))
    return o_i, o_e


def shape(v):
    i, e = look(v, BIG)
    j, g = look(v, SML)
    c, tl, h, _ = BIG
    k, kk = sstep(e, 0, .034), sstep(g, 0, .012)                    # bevelled edges: neighbours meet without cliffs
    r = 1 + k * (.030 + .045 * (h[i] - .5) + .15 * ((v - c[i]) * tl[i]).sum(1).clip(-.5, .5))
    c, tl, h2, _ = SML
    r = r + kk * (.014 * (h2[j] - .5) + .08 * ((v - c[j]) * tl[j]).sum(1).clip(-.3, .3))
    r = r - .020 * np.exp(-(e / .007) ** 2) - .008 * np.exp(-(g / .006) ** 2)
    return r, i, e, j, g


v8, f8 = ico(8)
rr, i, e, j, g = shape(v8)
NORM = np.percentile(rr, 97)                                          # so the outline, not the mean, is one unit
rr = rr / NORM
seam = np.clip(np.exp(-(e / .0038) ** 2) + .16 * np.exp(-(g / .0022) ** 2), 0, 1)
tone = np.clip(.46 * BIG[3][i] + .34 * SML[3][j] + .55 * ((v8 - BIG[0][i]) * [0, 0, 1]).sum(1) * np.sign(BIG[1][i, 2]) + .1, 0, 1)   # each crystal runs from cooler to hotter along its length
m, t = new_mat("iron")
a = t.n("ShaderNodeAttribute", attribute_name="cry").outputs["Color"]
a = t.n("ShaderNodeSeparateColor", {0: a})
sm, tn = a.outputs[0], a.outputs[1]
p = t.n("ShaderNodeTexCoord").outputs["Object"]
grain = noise(t, t.n("ShaderNodeMapping", {"Vector": p, "Scale": (26, 26, 3.0)}).outputs[0], 1.0, 5.0, .6)
patch = noise(t, vm(t, "ADD", p, (0, 0, 4)), 1.6, 4.0, .55)
fr = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
heat = t.math("ADD", t.math("ADD", t.math("MULTIPLY", tn, .62), t.math("MULTIPLY", grain, .30)), t.math("MULTIPLY", patch, .22))
c = ramp_node(t, heat, [(.24, "#8A3A02"), (.42, "#DE7C08"), (.58, "#FFB42A"), (.84, "#FFE794")])
es = t.math("MULTIPLY", rng(t, heat, .25, .85, .30, 1.9), rng(t, t.math("POWER", fr, 2.0), 0, 1, 1.05, .30))
pulse = t.math("ADD", 1.0, t.math("MULTIPLY", t.math("SINE", t.math("ADD", t.math("MULTIPLY", clock.of(t), .045), t.math("MULTIPLY", patch, 22.0))), .22))
em = vm(t, "ADD", vm(t, "SCALE", c, s=es), vm(t, "SCALE", lin("#FFE9B8"), s=t.math("MULTIPLY", t.math("MULTIPLY", sm, 4.0), pulse)))
em = vm(t, "ADD", em, vm(t, "SCALE", lin("#FF9A30"), s=t.math("MULTIPLY", t.math("POWER", fr, 4.0), .8)))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, heat, "#7A4418", "#D8A870"), "Metallic": .9, "Roughness": rng(t, grain, .3, .7, .24, .46), "Coat Weight": .4, "Coat Roughness": .12, "Emission Color": em, "Emission Strength": 1.0,
    "Normal": t.n("ShaderNodeBump", {"Height": grain, "Strength": .35, "Distance": .02}).outputs[0]})
haze = t.math("MULTIPLY", near.of(t), t.math("ADD", .85, t.math("MULTIPLY", patch, .3)), clamp=True)
out(t, t.n("ShaderNodeMixShader", {0: haze, 1: b.outputs[0], 2: emit(t, (*lin("#E07C1E"), 1), .85)}).outputs[0])
tilt = link(bpy.data.objects.new("tilt", None), C)
tilt.rotation_euler = (math.radians(14), math.radians(27), 0)       # the crystals lean to the right
ball = link(bpy.data.objects.new("spin", None), C)
ball.parent = tilt
ob = mesh_obj("iron", v8 * rr[:, None], f8, C, m, parent=ball)
at = ob.data.attributes.new("cry", "FLOAT_COLOR", "POINT")
at.data.foreach_set("color", np.column_stack([seam, tone, tone, np.ones(len(tone))]).astype(np.float32).ravel())

# ---- glow behind the ball, and clouds of melt at several depths
gm, t = new_mat("halo", blended=True)
r = vm(t, "LENGTH", t.n("ShaderNodeTexCoord").outputs["Object"])
additive(t, (*lin("#FF9A2E"), 1), t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", t.math("SUBTRACT", t.math("MAXIMUM", r, 1.0), 1.0), -3.2)), t.math("MULTIPLY", rng(t, r, 2.6, 1.6, smooth=True), .55)))
halo = mesh_obj("halo", [(-2.7, 0, -2.7), (2.7, 0, -2.7), (2.7, 0, 2.7), (-2.7, 0, 2.7)], [(0, 1, 2, 3)], C, gm, smooth=False)
halo.location, halo.visible_shadow = (0, 1.2, 0), False
NP = 90
puffs = Inst("puffs", NP, C, card("cardsrc", C), puff_mat("melt", 1.6))
puffs.ob.visible_shadow = False
pa, ps, pr, pk = R_.uniform(0, TAU, NP), R_.uniform(.5, 1.5, NP), R_.uniform(1.5, 4.6, NP), R_.rand(NP)
py, pz0 = R_.uniform(-5.5, 4.5, NP), R_.normal(0, .15, NP)
# ---- sparks carried round by the melt
NM = 1100
motes = Particles("motes", NM, C)
motes.ob.visible_shadow = False
ma, mr, my, mk = R_.uniform(0, TAU, NM), 1.15 + 4.2 * R_.rand(NM) ** .8, R_.uniform(-4, 4, NM), R_.rand(NM)

# ---- crystal snow, worked out in the ball's own turning frame
NS = 4600
sm_, t = new_mat("snow")
c, _ = inst_col(t)
nz = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#FFE6C0"), 1), "Metallic": .8, "Roughness": .2, "Emission Color": c, "Emission Strength": rng(t, nz, 0, 1, 1.0, .55)})
out(t, b.outputs[0])
ov = np.array([(1, 0, 0), (0, 1, 0), (-1, 0, 0), (0, -1, 0), (0, 0, 3.0), (0, 0, -3.0)], float)
of = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)]
snow = Inst("snow", NS, C, mesh_obj("snowsrc", ov, of, C, smooth=False), sm_, parent=ball)
sd = R_.normal(size=(NS, 3)); sd /= np.linalg.norm(sd, axis=1)[:, None]
sh = shape(sd)[0] / NORM
born = 292 + 165 * R_.rand(NS) ** 1.1
trip = R_.uniform(62, 125, NS)
size = .0028 + .0062 * R_.rand(NS) ** 3
srot, sspin = R_.uniform(0, TAU, (NS, 3)), R_.normal(0, .05, (NS, 3))
turn0, high = R_.normal(.9, .35, NS), R_.uniform(1.6, 3.2, NS)
land = along(np.cross(sd, R_.normal(size=(NS, 3))) + sd * .55)      # lying at an angle on the surface

sun(C, (-.6, -.55, .6), 2.6, "#FFF2DC", 3)
sun(C, (.8, -.1, -.5), 1.2, "#FF7A22", 5)
cam = frame_cam(sc, 1, 330, 960, 470)
bloom(sc, threshold=1.7, size=6)
SRC = np.zeros(NS)


def update(f):
    clock.set(f)
    pxr = 120 + 210 * float(ramp(f, 0, 140, lambda x: x * x * (3 - 2 * x)))
    D = dist_for(1, pxr)
    cam.location = (0, -D, 0)
    k = (pxr - 120) / 210
    zoom.set(1.28 - .28 * k)
    near.set(.62 * (1 - k) ** 1.5)
    grow = 1 + .025 * float(ramp(f, 330, 480, linear))
    ball.rotation_euler = (0, 0, .0062 * f)
    ob.scale = (grow,) * 3
    a = pa + .0042 * f * (1.8 / pr) ** .7
    pos = np.column_stack([pr * np.cos(a) * 1.35, py, pr * np.sin(a) * .85 + pz0])
    front = np.clip((-py - 1) / 2, 0, 1)
    lens = np.clip((D + py - 1.5) / 2, 0, 1)
    clear = np.clip((np.hypot(pos[:, 0], pos[:, 2]) * D / np.maximum(D + py, .5) - 1.0 - ps * .55) / .7, 0, 1)   # nothing drifts across the ball
    puffs.set(pos, np.column_stack([np.zeros(NP), pa + .003 * f, np.zeros(NP)]), ps * (1.1 + .5 * front),
              np.column_stack([np.outer((.10 + .20 * pk) * lens * np.where(py < .9, clear, 1), lin("#FF8A20")), pk]))
    a = ma + .0075 * f * (1.4 / mr) ** .8
    pos = np.column_stack([mr * np.cos(a), my + .1 * np.sin(.03 * f + 9 * mk), mr * np.sin(a) * .9])
    tw = .55 + .45 * np.sin(f * (.05 + .1 * mk) + 40 * mk)
    motes.set(pos, (.0035 + .011 * mk ** 6) * np.clip((D + my - 2) / 2, 0, 1), np.array(lin("#FFC060")) * (2.6 * tw)[:, None])
    # snow
    u_ = np.clip((f - born) / trip, 0, 1)
    left = 1 - u_
    h = high * left ** 1.35
    an = turn0 * left ** 1.2
    ca, sa = np.cos(an), np.sin(an)
    q = np.column_stack([sd[:, 0] * ca - sd[:, 1] * sa, sd[:, 0] * sa + sd[:, 1] * ca, sd[:, 2]])
    q = q * (sh * grow + .004 + h)[:, None]
    q[:, 2] += .10 * np.sin(.05 * f + 20 * SRC + turn0 * 9) * left
    air = left > 0
    rot = np.where(air[:, None], land + (srot + sspin * f) * np.clip(left * 6, 0, 1)[:, None], land)
    fresh = np.exp(-np.maximum(f - born - trip, 0) / 30)
    s = size * np.clip((f - born) / 18, 0, 1) * (1 + .25 * air)
    snow.set(q, rot, s, np.array(lin("#FFF0D0")) * (.8 + 1.7 * fresh * np.where(air, .75 + .25 * np.sin(f * .3 + turn0 * 30), 1))[:, None])


animate(update, N_)
