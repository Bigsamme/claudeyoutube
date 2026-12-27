"""A small cosy round room at the centre of the Earth, with no up or down: armchair, floor lamp, mug with a floating ball of tea, books,
a plant and one person in an orange jacket and yellow helmet, all floating and slowly turning. Person near screen (900, 480).
EEVEE, no text. Env as kit.animate, plus TOTAL (default 200)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "templates", "blender"))
from kit import *
from extras import *
from mathutils import Euler

N_ = TOTAL(200)
sc, C = setup("EEVEE", samples=32, look="AgX - Medium High Contrast", exposure=-0.12, size=(1920, 1080))
r = np.random.RandomState(4)
rad = math.radians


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


def cloth(name, a, b, scale=60.0, rough=.85, sheen=.4, bump=.25):
    m, t = new_mat(name)
    p = t.n("ShaderNodeTexCoord").outputs["Object"]
    n1 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 3.0, "Detail": 4}).outputs[0]
    n2 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": scale, "Detail": 2}).outputs[0]
    s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, n1, a, b), "Roughness": rough, "Sheen Weight": sheen, "Specular IOR Level": .25,
        "Normal": t.n("ShaderNodeBump", {"Height": t.math("ADD", t.math("MULTIPLY", n2, .35), n1), "Strength": bump, "Distance": .03}).outputs[0]})
    t.n("ShaderNodeOutputMaterial", {0: s.outputs[0]})
    return m


def wood(name, a, b):
    m, t = new_mat(name)
    p = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": (9, 9, 1.4)}).outputs[0]
    n1 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 3.0, "Detail": 5, "Distortion": 1.0}).outputs[0]
    s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, n1, a, b), "Roughness": .4, "Coat Weight": .3})
    t.n("ShaderNodeOutputMaterial", {0: s.outputs[0]})
    return m


def glow(name, col, k):
    m, t = new_mat(name)
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (*lin(col), 1), "Strength": k}).outputs[0]})
    return m


# ---- mesh helpers
def tube(pts, radii, n=20, sub=8, flat=1.0):
    """Rounded limb along a smooth line through pts, with half-ball ends."""
    P, R_ = np.array(pts, float), np.array(radii, float)
    k = np.arange(len(P))
    u = np.linspace(0, len(P) - 1, (len(P) - 1) * sub + 1)
    if len(P) > 2:  # Catmull-Rom
        Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
        i = np.minimum(u.astype(int), len(P) - 2)
        w = (u - i)[:, None]
        a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
        line = .5 * (2 * b + (c - a) * w + (2 * a - 5 * b + 4 * c - d) * w ** 2 + (3 * b - a - 3 * c + d) * w ** 3)
    else:
        line = np.column_stack([np.interp(u, k, P[:, j]) for j in range(3)])
    rr = np.interp(u, k, R_)
    T = np.gradient(line, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    caps = np.linspace(math.pi / 2 * .96, 0, 6)[:-1]
    L_ = [line[0] - T[0] * rr[0] * math.sin(q) for q in caps] + list(line) + [line[-1] + T[-1] * rr[-1] * math.sin(q) for q in caps[::-1]]
    RR = [rr[0] * math.cos(q) for q in caps] + list(rr) + [rr[-1] * math.cos(q) for q in caps[::-1]]
    TT = [T[0]] * 5 + list(T) + [T[-1]] * 5
    ref = np.array((0, 1.0, 0)) if abs(T[0][1]) < .8 else np.array((1.0, 0, 0))
    rings, ang = [], np.arange(n) * TAU / n
    for p_, q_, t_ in zip(L_, RR, TT):
        ref = ref - t_ * (ref @ t_)
        ref /= np.linalg.norm(ref)
        s_ = np.cross(t_, ref)
        rings.append(p_ + q_ * (np.cos(ang)[:, None] * s_ + flat * np.sin(ang)[:, None] * ref))
    return loft(rings)


def body(rows, n=40, e=2.4):
    """Rows of (z, half width, half depth, y shift) joined into one rounded form."""
    a = np.arange(n) * TAU / n
    c, s = np.cos(a), np.sin(a)
    cc, ss = np.sign(c) * np.abs(c) ** (2 / e), np.sign(s) * np.abs(s) ** (2 / e)
    k = np.array(rows, float)
    u = np.linspace(k[0, 0], k[-1, 0], 40)
    q = [np.interp(u, k[:, 0], k[:, j]) for j in (1, 2, 3)]
    return loft([np.column_stack([cc * w, ss * d + y, np.full(n, z)]) for z, w, d, y in zip(u, *q)])


def obj(name, vf, mat, parent, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, bevel=0, sub=0):
    ob = mesh_obj(name, vf[0], vf[1], C, mat, smooth, parent)
    ob.location, ob.rotation_euler = loc, [rad(q) for q in rot]
    if bevel:
        b_ = ob.modifiers.new("b", "BEVEL")
        b_.width, b_.segments, b_.limit_method = bevel, 5, "ANGLE"
    if sub:
        ob.modifiers.new("s", "SUBSURF").render_levels = sub
    return ob


def ball(name, s, mat, parent, loc, rot=(0, 0, 0), k=4):
    v, f = ico(k)
    return obj(name, (v * np.array(s), f), mat, parent, loc, rot)


def empty(name, parent=None, loc=(0, 0, 0)):
    ob = link(bpy.data.objects.new(name, None), C)
    ob.parent, ob.location = parent, loc
    return ob


# ---- the room: a quilted cream shell drawn round the view axis, a round window at the far end
RX, RY = 5.4, 7.0
wall, t = new_mat("wall")
p = t.n("ShaderNodeNewGeometry").outputs["Position"]
n1 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": .8, "Detail": 3}).outputs[0]
n2 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 45.0, "Detail": 2}).outputs[0]
sm = t.n("ShaderNodeAttribute", attribute_name="seam").outputs["Fac"]
s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, sm, mixc(t, n1, "#F4E9D8", "#FFF8EC"), "#D2B08A"), "Roughness": .8, "Sheen Weight": .3,
    "Normal": t.n("ShaderNodeBump", {"Height": n2, "Strength": .12, "Distance": .02}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: s.outputs[0]})
nl, nt = 600, 420
W0 = 1.62  # window radius
th0 = math.asin(W0 / RX)
lam, th = np.meshgrid(np.arange(nl) * TAU / nl, np.linspace(th0, math.pi * .93, nt), indexing="ij")
NS_, NR_ = 16, 9
row = (th - th0) / (math.pi * .93 - th0) * NR_
off = (np.floor(row) % 2) * .5
seam_d = np.minimum(np.abs(((lam / TAU * NS_ + off) % 1) - .0), 1 - ((lam / TAU * NS_ + off) % 1)) * TAU / NS_ * np.sin(th) * RX
ring_d = np.minimum(row % 1, 1 - row % 1) * (math.pi * .93 - th0) / NR_ * RX
dm = np.minimum(seam_d, ring_d)
puff = 1 - np.exp(-dm / .16)
R_ = 1 - .034 * puff
V = np.column_stack([(RX * R_ * np.sin(th) * np.cos(lam)).ravel(), (RY * R_ * np.cos(th)).ravel(), (RX * R_ * np.sin(th) * np.sin(lam)).ravel()])
idx = np.arange(nl * nt).reshape(nl, nt)
nx = np.roll(idx, -1, 0)
shell = mesh_obj("shell", V, np.stack([idx[:, :-1], nx[:, :-1], nx[:, 1:], idx[:, 1:]], -1).reshape(-1, 4).tolist(), C, wall)
at_ = shell.data.attributes.new("seam", "FLOAT", "POINT")
at_.data.foreach_set("value", np.exp(-(dm / .035) ** 2).astype(np.float32).ravel())
brass, _, _ = pbr("brass", "#D9A24A", .24, 1.0)
WY = RY * math.cos(th0)


def ring_mesh(R0_, r_, n=120, m=20, sq=1.0):
    a, b = np.meshgrid(np.arange(n) * TAU / n, np.arange(m) * TAU / m, indexing="ij")
    v = np.stack([(R0_ + r_ * np.cos(b)) * np.cos(a), sq * r_ * np.sin(b), (R0_ + r_ * np.cos(b)) * np.sin(a)], -1).reshape(-1, 3)
    i = np.arange(n * m).reshape(n, m)
    i2, j2 = np.roll(i, -1, 0), np.roll(i, -1, 1)
    return v, np.stack([i, i2, np.roll(i2, -1, 1), j2], -1).reshape(-1, 4).tolist()


obj("frame", ring_mesh(W0 + .02, .17), brass, None, (0, WY - .05, 0))
obj("frame2", ring_mesh(W0 - .16, .05), brass, None, (0, WY - .10, 0))
bolt = ball("bolt", (.05, .03, .05), brass, None, (0, 0, -50), k=2)
for i in range(16):
    a = TAU * (i + .5) / 16
    b = link(bpy.data.objects.new("bolt", bolt.data), C)
    b.location = ((W0 - .02) * math.cos(a), WY - .21, (W0 - .02) * math.sin(a))
# outside: the glowing crystal iron of the inner core
wm, t = new_mat("outside")
TIME = Clock()
p = t.n("ShaderNodeTexCoord").outputs["Object"]
pw = t.n("ShaderNodeVectorMath", {0: p, 1: t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", TIME.of(t), .03), 1: t.math("MULTIPLY", TIME.of(t), .05)}).outputs[0]}, operation="ADD").outputs[0]
vo = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeMapping", {"Vector": pw, "Scale": (1, 1, .5), "Rotation": (0, .5, 0)}).outputs[0], "Scale": 1.7})
ed_ = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeMapping", {"Vector": pw, "Scale": (1, 1, .5), "Rotation": (0, .5, 0)}).outputs[0], "Scale": 1.7}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
fc = t.n("ShaderNodeSeparateColor", {0: vo.outputs["Color"]}).outputs[0]
c_ = mixc(t, t.math("POWER", rng(t, ed_, .10, 0), 2.0), rampc(t, fc, [(0, "#B8480E"), (.5, "#E07A1E"), (1, "#F6A83A")]), "#FFE0A0")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": c_, "Strength": 1.25}).outputs[0]})
a = np.arange(96) * TAU / 96
mesh_obj("outside", np.column_stack([np.cos(a) * W0, np.zeros(96), np.sin(a) * W0]), [tuple(range(96))], C, wm).location = (0, WY + .05, 0)

# a string of small warm bulbs pinned along the second seam
sb_ = ball("fairy", (.045, .045, .045), glow("fairy", "#FFD890", 5.0), None, (0, 0, -50), k=3)
th2 = th0 + 2 / NR_ * (math.pi * .93 - th0)
for i in range(32):
    a = TAU * (i + .25) / 32
    b = link(bpy.data.objects.new("fairy", sb_.data), C)
    b.location, b.visible_shadow = (.965 * RX * math.sin(th2) * math.cos(a), .965 * RY * math.cos(th2), .965 * RX * math.sin(th2) * math.sin(a)), False
wire = obj("wire", tube([(.975 * RX * math.sin(th2) * math.cos(a) , .975 * RY * math.cos(th2) , (.975 * RX * math.sin(th2) + .05 * math.cos(32 * a)) * math.sin(a)) for a in np.linspace(0, TAU, 129)], [.010] * 129, 6, 2), dark_w := pbr("wire", "#5A3A22", .6)[0], None)

# ---- materials
teal, tealD = cloth("teal", "#1F6E73", "#2F8F8E"), cloth("tealD", "#D08A1C", "#E0A02E")
orange, pants = cloth("orange", "#DE4408", "#EE5C12", 90, .7, .25, .2), cloth("pants", "#26324C", "#34436A", 90)
walnut, cream = wood("walnut", "#4A2814", "#8A5430"), cloth("cream", "#F2E4CC", "#FFF6E6", 40, .7, .2, .1)
skin, _, sb = pbr("skin", "#E2A37C", .5, 0, Subsurface_Weight=.15, Subsurface_Scale=.05)
yellow, _, _ = pbr("helmet", "#FFB000", .25, 0, Coat_Weight=.6, Coat_Roughness=.1)
dark, _, _ = pbr("dark", "#171B26", .45)
white, _, _ = pbr("white", "#FFF8EC", .35)
refl, _, _ = pbr("refl", "#F4F0D8", .3, 0, Emission_Color=(*lin("#F4F0D8"), 1), Emission_Strength=.18)
hairm, _, _ = pbr("hair", "#3A2418", .6)
lampg = glow("lampg", "#FFF0C0", 6.0)

# ---- the person: about 2.3 tall, facing the camera (-y), middle of the body at the origin
man = empty("person")
bod = empty("bod", man)
obj("jacket", body([(-.24, .05, .04, 0), (-.23, .24, .17, 0), (-.18, .295, .205, 0), (.0, .285, .20, 0), (.25, .325, .215, 0), (.42, .335, .205, 0), (.52, .27, .17, 0), (.585, .15, .125, 0), (.60, .10, .09, 0)]), orange, bod, sub=1)
obj("hem", body([(-.235, .22, .16, 0), (-.225, .302, .212, 0), (-.165, .304, .214, 0), (-.155, .25, .17, 0)]), cloth("hem", "#B8420F", "#D05218"), bod)
obj("collar", ring_mesh(.135, .055, 60, 14, 1.0), orange, bod, (0, 0, .605), (90, 0, 0))
for z_, w_, d_ in ((.06, .291, .206), (.19, .317, .214)):
    obj("band", body([(z_ - .031, w_ - .03, d_ - .03, 0), (z_ - .027, w_ + .010, d_ + .010, 0), (z_ + .027, w_ + .013, d_ + .012, 0), (z_ + .031, w_ - .03, d_ - .03, 0)]), refl, bod)
obj("zip", tube([(0, -.212, -.2), (0, -.216, .05), (0, -.226, .25), (0, -.205, .45), (0, -.16, .555)], [.009] * 5, 8), white, bod)
for sg in (-1, 1):
    obj("pocket", box((sg * .165, -.205, -.06), (.15, .035, .012)), cloth("flap", "#C24A12", "#D85A1E"), bod, bevel=.006)
hd = empty("head", bod, (0, 0, .62))
obj("neck", tube([(0, 0, -.06), (0, 0, .10)], [.085, .085]), skin, hd)
ball("skull", (.205, .205, .235), skin, hd, (0, -.005, .27))
ball("hairb", (.213, .200, .20), hairm, hd, (0, .028, .285))
ball("nose", (.030, .036, .032), skin, hd, (0, -.212, .245), k=3)
for sg in (-1, 1):
    ball("ear", (.03, .045, .058), skin, hd, (sg * .207, 0, .255), k=3)
    ball("eye", (.021, .012, .030), dark, hd, (sg * .077, -.198, .292), k=3)
    ball("spark", (.007, .005, .008), glow("spk", "#FFFFFF", 1.5), hd, (sg * .077 + .007, -.211, .303), k=2)
    obj("brow", tube([(sg * .045, -.205, .352), (sg * .078, -.200, .362), (sg * .112, -.186, .352)], [.008, .010, .007], 8), hairm, hd)
    ball("cheek", (.035, .010, .024), pbr("cheek", "#E58A6C", .6)[0], hd, (sg * .118, -.176, .222), (0, 0, sg * 30), k=3)
obj("smile", tube([(-.062, -.196, .182), (-.03, -.205, .163), (0, -.208, .157), (.03, -.205, .163), (.062, -.196, .182)], [.007, .010, .011, .010, .007], 8), pbr("lip", "#7A2E22", .5)[0], hd)
obj("dome", revolve([(0, .262), (.08, .255), (.16, .215), (.218, .14), (.245, .04), (.250, -.02), (.236, -.02), (.0, .10)], n=72)[:2], yellow, hd, (0, .005, .345), (-6, 0, 0), sub=1)
obj("brim", body([(-.028, .24, .25, -.012), (-.024, .285, .315, -.03), (-.012, .29, .322, -.032), (-.004, .25, .26, -.012)], 60, 2.0), yellow, hd, (0, .005, .345), (-6, 0, 0))
obj("ridge", tube([(0, -.235, .085), (0, -.15, .222), (0, 0, .268), (0, .15, .222), (0, .235, .085)], [.022, .03, .032, .03, .022], 12), yellow, hd, (0, .005, .345), (-6, 0, 0))
obj("lampc", revolve([(0, 0), (.062, 0), (.066, .02), (.066, .055), (.055, .062), (0, .062)], n=40)[:2], dark, hd, (0, -.225, .425), (84, 0, 0), bevel=.004)
obj("lampf", revolve([(0, .0), (.05, .0), (.045, .012), (0, .018)], n=40)[:2], lampg, hd, (0, -.287, .431), (84, 0, 0))


def arm(sg, el, wr):
    j = empty("shoulder", bod, (sg * .285, 0, .45))
    el, wr = np.array(el, float), np.array(wr, float)
    d_ = (wr - el) / np.linalg.norm(wr - el)
    obj("sleeve", tube([(0, 0, 0), el * .55 + (0, .01, 0), el, (el + wr) / 2, wr], [.108, .098, .088, .080, .076]), orange, j, sub=1)
    obj("cuff", tube([wr - d_ * .03, wr + d_ * .025], [.083, .083], 24, 3), refl, j)
    ball("palm", (.062, .044, .075), skin, j, tuple(wr + d_ * .135)).rotation_euler = Vector(d_).to_track_quat("Z", "Y").to_euler()
    q_ = Vector(d_).to_track_quat("Z", "Y").to_matrix()
    for i_, (a_, l_) in enumerate(((-24, .085), (-8, .10), (8, .10), (24, .085), (62, .075))):
        b0 = np.array(q_ @ Vector((.055 * math.sin(rad(a_)) * 1.1, 0, .135 + .05 * math.cos(rad(a_)))))
        b1 = np.array(q_ @ Vector((.055 * math.sin(rad(a_)) + l_ * math.sin(rad(a_)), -.02, .135 + .05 + l_ * math.cos(rad(a_)))))
        obj("finger", tube([wr + b0, wr + b1], [.020, .016], 10, 4), skin, j)
    return j


def leg(sg, kn, an, toe):
    j = empty("hip", bod, (sg * .135, 0, -.20))
    kn, an = np.array(kn, float), np.array(an, float)
    d_ = (an - kn) / np.linalg.norm(an - kn)
    obj("trouser", tube([(0, 0, 0), kn * .55, kn, (kn + an) / 2, an], [.138, .125, .105, .096, .092]), pants, j, sub=1)
    f_ = empty("foot", j, tuple(an))
    f_.rotation_euler = [rad(q) for q in toe]
    obj("shaft", tube([(0, 0, .0), (0, 0, -.10)], [.098, .092], 24, 4), dark, f_)
    obj("boot", tube([(0, .03, -.13), (0, -.08, -.14), (0, -.19, -.155)], [.088, .092, .078], 24, 6, .85), dark, f_, sub=1)
    obj("sole", body([(-.236, .07, .15, -.075), (-.232, .092, .185, -.08), (-.205, .092, .185, -.08), (-.20, .07, .15, -.075)], 40, 2.6), pbr("sole", "#6B4A30", .7)[0], f_)
    return j


AL = arm(-1, (-.27, -.06, .12), (-.44, -.16, .42))
AR = arm(1, (.30, -.05, -.04), (.60, -.20, .08))
LL = leg(-1, (-.12, -.20, -.36), (-.18, .10, -.72), (28, 0, -8))
LR = leg(1, (.14, -.30, -.27), (.20, -.10, -.68), (18, 0, 10))

# ---- armchair: rounded cushions on short wooden legs
chair = empty("chair")
cb = dict(bevel=.10, sub=1)
obj("base", box((0, 0, -.18), (1.12, .98, .30)), teal, chair, **cb)
obj("back", box((0, .43, .40), (1.10, .30, 1.10)), teal, chair, rot=(-7, 0, 0), bevel=.13, sub=1)
for sg in (-1, 1):
    obj("arm", box((sg * .60, -.02, .08), (.26, 1.02, .66)), teal, chair, bevel=.12, sub=1)
    ball("button", (.03, .02, .03), brass, chair, (sg * .22, .275, .52), k=2)
    for yy in (-.38, .40):
        obj("leg", tube([(sg * .46, yy, -.32), (sg * .50, yy * 1.08, -.56)], [.045, .028], 14), walnut, chair)
seat = obj("seat", box((0, 0, 0), (.90, .92, .22)), teal, chair, (0, -.06, .09), bevel=.09, sub=1)
pil = obj("pillow", box((0, 0, 0), (.52, .17, .52)), tealD, None, bevel=.08, sub=1)

# ---- floor lamp
lamp = empty("lamp")
obj("foot", revolve([(0, 0), (.30, 0), (.31, .03), (.27, .065), (.05, .09), (0, .09)], n=64)[:2], brass, lamp, (0, 0, -1.25))
obj("pole", tube([(0, 0, -1.2), (0, 0, .62)], [.022, .022], 16, 4), brass, lamp)
sh, t = new_mat("shade")
zz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": rampc(t, zz, [(0, "#FFC878"), (.45, "#FFE6B4"), (1, "#F2A860")]), "Strength": 1.7}).outputs[0]})
shade = obj("shade", revolve([(.42, .42), (.425, .43), (.27, .95), (.26, .95)], n=72)[:2], sh, lamp)
obj("rim1", ring_mesh(.422, .014, 72, 10), brass, lamp, (0, 0, .425), (90, 0, 0))
obj("rim2", ring_mesh(.265, .014, 72, 10), brass, lamp, (0, 0, .95), (90, 0, 0))
ball("bulb", (.09, .09, .11), lampg, lamp, (0, 0, .60))
cord = obj("cord", tube([(0, .28, -1.22), (.25, .5, -1.35), (.1, .8, -1.1), (-.25, .7, -1.3), (-.35, 1.1, -1.5), (0, 1.4, -1.3)], [.014] * 6, 10), dark, lamp)
shade.visible_shadow = False
ld = bpy.data.lights.new("bulb", "POINT")
ld.energy, ld.color, ld.shadow_soft_size = 95, lin("#FFC98A"), .25
lb = link(bpy.data.objects.new("bulb", ld), C)
lb.parent, lb.location = lamp, (0, -.1, .62)

# ---- mug and the ball of tea
mug = empty("mug")
mg, _, _ = pbr("mug", "#D8483A", .22, 0, Coat_Weight=.6, Coat_Roughness=.08)
obj("cup", revolve([(0, -.20), (.15, -.20), (.175, -.18), (.185, .20), (.172, .212), (.160, .20), (.150, -.15), (0, -.16)], n=72)[:2], mg, mug)
obj("inner", revolve([(.150, -.14), (.162, .195), (.158, .195), (.146, -.14)], n=72)[:2], white, mug)
obj("handle", tube([(.17, 0, .12), (.28, 0, .13), (.325, 0, .0), (.27, 0, -.12), (.17, 0, -.11)], [.026] * 5, 14), mg, mug)
obj("stripe", revolve([(.176, -.02), (.187, -.02), (.188, .04), (.177, .04)], n=72)[:2], white, mug)
tm_, t = new_mat("tea")
fz = t.n("ShaderNodeLayerWeight", {"Blend": .4}).outputs["Facing"]
s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, fz, "#C8641A", "#5A1E08"), "Roughness": .04, "Specular IOR Level": .7, "Coat Weight": 1.0, "Coat Roughness": .02,
    "Emission Color": mixc(t, fz, "#F08A2A", "#8A2E0A"), "Emission Strength": .35})
t.n("ShaderNodeOutputMaterial", {0: s.outputs[0]})
tv, tf = ico(5)
tea = mesh_obj("tea", tv, tf, C, tm_)
drops = [ball("drop", (q, q, q), tm_, None, (0, 0, 0), k=3) for q in (.045, .028, .035)]

# ---- books
def book(cov, w=.52, h=.72, d=.13, open_=False):
    e_ = empty("book")
    cm = cloth("cover" + cov, cov, cov, 80, .6, .1, .15)
    if not open_:
        for z_ in (-d / 2, d / 2):
            obj("cover", box((0, 0, z_), (w, h, .022)), cm, e_, bevel=.006)
        obj("spine", tube([(-w / 2, -h / 2 + .02, 0), (-w / 2, h / 2 - .02, 0)], [d / 2 + .008] * 2, 20, 4, 1.0), cm, e_)
        obj("pages", box((.0, 0, 0), (w - .04, h - .05, d - .02)), white, e_)
        for y_ in (-.2, .2):
            obj("gilt", box((-w / 2 + .06, y_, d / 2 + .012), (.025, .10, .004)), brass, e_)
            obj("line", box((.03, y_ * 1.35, d / 2 + .012), (w - .16, .014, .004)), brass, e_)
    else:
        x_ = np.linspace(0, 1, 14)
        for sg in (-1, 1):
            for lift, col_, g_ in ((0.0, cm, 1.05), (.03, white, 1.0), (.055, cream, .985)):
                z_ = lift + .10 * np.sin(x_ * math.pi * .9) + .12 * x_
                top = np.column_stack([sg * x_ * w * g_, np.full(14, -h / 2 * g_), z_])
                bot = top + (0, h * g_, 0)
                v = np.vstack([top, bot, top - (0, 0, .02), bot - (0, 0, .02)])
                fs = []
                for i in range(13):
                    fs += [(i, i + 1, 15 + i, 14 + i), (28 + i, 42 + i, 43 + i, 29 + i), (i, 28 + i, 29 + i, i + 1), (14 + i, 15 + i, 43 + i, 42 + i)]
                fs.append((13, 41, 55, 27))
                obj("leaf", (v, fs), col_, e_, smooth=False)
    return e_


B1, B2, B3, B4 = book("#8E2F3C"), book("#2F5D8A", .46, .64, .10), book("#3F7A4A", .5, .7, open_=True), book("#C88A2A", .42, .58, .09)

# ---- potted plant
plant = empty("plant")
terra, _, _ = pbr("terra", "#C8683E", .7)
obj("pot", revolve([(0, -.26), (.15, -.26), (.22, .06), (.255, .06), (.255, .14), (.20, .14), (.19, .08), (0, .08)], n=64)[:2], terra, plant)
ball("soil", (.195, .195, .05), pbr("soil", "#3A2416", .95)[0], plant, (0, 0, .09), k=3)
leafm, t = new_mat("leaf")
lx = t.n("ShaderNodeTexCoord").outputs["Object"]
s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, t.n("ShaderNodeTexNoise", {"Vector": lx, "Scale": 4.0}).outputs[0], "#2F6B34", "#76A848"), "Roughness": .4, "Subsurface Weight": .1})
t.n("ShaderNodeOutputMaterial", {0: s.outputs[0]})
for i in range(17):
    a, el, L_ = i * 2.4, r.uniform(.35, 1.35), r.uniform(.45, .8)
    u_ = np.linspace(0, 1, 14)
    w_ = .085 * np.sin(np.pi * u_ ** .75) + .004
    out_, up_ = L_ * u_ * math.cos(el) + .12 * u_ ** 2, L_ * u_ * math.sin(el) - .16 * u_ ** 2.5
    mid = np.column_stack([out_, np.zeros(14), up_])
    v = np.vstack([mid + np.column_stack([np.zeros(14), w_, .35 * w_]), mid, mid + np.column_stack([np.zeros(14), -w_, .35 * w_])])
    fs = [(k * 14 + j, k * 14 + j + 1, (k + 1) * 14 + j + 1, (k + 1) * 14 + j) for k in range(2) for j in range(13)]
    obj("leaf", (v, fs), leafm, plant, (0, 0, .1), (0, 0, math.degrees(a)))

# ---- light
t = NT(sc.world.node_tree)
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": (*lin("#FFF1E0"), 1), "Strength": .42}).outputs[0]})
softbox(sc, (-3.0, -3.6, 3.2), (.2, 1.0, -.2), 2.0, 340, "#FFF6EA")
softbox(sc, (3.4, -3.2, -2.4), (0, 1.0, 0), 2.6, 45, "#FFC9A0")
win = softbox(sc, (0, WY - .4, 0), (0, 0, 0), 2.6, 150, "#FFB45A")
for l_ in [o for o in C.objects if o.type == "LIGHT" and o.data.type == "AREA"]:
    l_.data.specular_factor = .5

# ---- dust in the light
ND = 110
dp = np.column_stack([r.uniform(-3.6, 3.6, ND), r.uniform(-3, 3.5, ND), r.uniform(-2.2, 2.2, ND)])
ds, dph = r.uniform(.004, .010, ND), r.uniform(0, TAU, ND)
dust = Particles("dust", ND, C)
dust.ob.visible_shadow = False

FOV = 46.0
cam = camera(sc, (0, -6.1, 0), (0, 0, 0), fov=FOV)
bloom(sc, threshold=1.5, size=6)
K = math.tan(rad(FOV / 2)) / 540


def px(x, y, depth):
    """World point that sits at screen (x, y), depth units in front of the resting camera."""
    return np.array(((x - 960) * K * depth, -6.1 + depth, (540 - y) * K * depth))


#          object, screen x, y, depth, start angles, turn over the whole shot (degrees), drift
SETS = [(chair, 405, 585, 6.9, (14, -16, 24), (10, 20, 26), .10, 0.0),
        (pil, 640, 235, 7.2, (20, 25, -20), (35, 40, 30), .10, 1.1),
        (lamp, 1455, 500, 7.3, (6, 24, 0), (4, -15, 20), .08, 2.0),
        (mug, 1235, 740, 4.6, (24, 28, 20), (14, 22, 40), .06, 3.0),
        (B1, 215, 215, 5.6, (62, 18, 30), (36, 28, 20), .08, 4.1),
        (B2, 1700, 800, 5.4, (50, -30, -20), (-40, 24, 26), .08, 5.2),
        (B3, 1690, 190, 6.0, (58, 14, -26), (16, -26, 18), .09, 0.7),
        (B4, 700, 865, 6.6, (40, 30, 60), (50, 20, -30), .07, 1.9),
        (plant, 1150, 165, 7.6, (168, 22, 0), (14, -26, 40), .08, 2.6)]


def update(f):
    s, k = f / 30, f / max(1, N_ - 1)
    TIME.set(s)
    for ob, x, y, d, a0, da, amp, ph in SETS:
        w = np.array((math.sin(s * .55 + ph), math.sin(s * .4 + ph * 2), math.sin(s * .47 + ph * 1.7)))
        ob.location = px(x, y, d) + amp * w
        ob.rotation_euler = [rad(a + (k - .5) * q) for a, q in zip(a0, da)]
    man.location = px(900, 480, 6.0) + np.array((.05 * math.sin(s * .6), 0, .05 * math.sin(s * .8)))
    man.rotation_euler = (rad(-6 + 8 * k), rad(-20 + 34 * k), rad(26 - 40 * k))
    bod.location = (0, 0, .04)
    AL.rotation_euler = (0, rad(7 * math.sin(s * 1.5)), rad(4 * math.sin(s * 1.1)))
    AR.rotation_euler = (0, rad(-7 * math.sin(s * 1.3 + 1)), rad(5 * math.sin(s * .9)))
    LL.rotation_euler = (rad(7 * math.sin(s * 1.2 + .5)), 0, 0)
    LR.rotation_euler = (rad(-7 * math.sin(s * 1.2 + .2)), 0, 0)
    hd.rotation_euler = (rad(3 * math.sin(s * .9)), rad(5 * math.sin(s * .7 + 1)), rad(-8 + 20 * k))
    # the tea hangs above its mug as a wobbling ball, with a few drops round it
    c = px(1160, 610, 4.55) + .04 * np.array((math.sin(s * .8), 0, math.sin(s * 1.1)))
    Y = tv
    q = 1 + .07 * math.sin(s * 3.4) * (3 * Y[:, 2] ** 2 - 1) / 2 + .05 * math.sin(s * 2.7 + 1) * (Y[:, 0] ** 2 - Y[:, 1] ** 2) + .03 * np.sin(s * 4.2 + 3 * Y[:, 0] + 2 * Y[:, 2])
    tea.data.vertices.foreach_set("co", (Y * q[:, None] * .175).astype(np.float32).ravel())
    tea.data.update()
    tea.location = c
    for i, d_ in enumerate(drops):
        a_ = s * .5 + i * 2.1
        d_.location = c + np.array((.32 * math.cos(a_), .1 * math.sin(a_), .27 * math.sin(a_ * .8 + i)))
    P = dp + np.column_stack([.2 * np.sin(s * .3 + dph), .1 * np.cos(s * .3 + dph), .2 * np.sin(s * .25 + dph * 2)])
    dust.set(P, ds, np.outer(.8 + .5 * np.sin(s * 2 + dph * 3), (1, .82, .5)))
    # the whole view leans a little: nothing here says which way is down
    cam.location = (.18 * math.sin(s * .35), -6.1 + .25 * k, .10 * math.sin(s * .3))
    aim(cam, (0, 0, 0))
    cam.rotation_euler.rotate_axis("Y", 0)
    cam.rotation_euler.rotate_axis("Z", rad(-3 + 6 * k))


animate(update, N_)
