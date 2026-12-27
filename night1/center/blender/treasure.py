"""Gold on teal velvet. 0-60 a torch finds the treasure and a burst of light opens the scene; after that a plain ring (520, 470),
a stack of coins (930, 520) and a stack of bars (1370, 500) stand apart. EEVEE, no text. Env as kit.animate, plus TOTAL (default 200)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "templates", "blender"))
from kit import *
from extras import *

N_ = TOTAL(200)
sc, C = setup("EEVEE", samples=32, look="AgX - Medium High Contrast", exposure=0.3, size=(1920, 1080))
r = np.random.RandomState(6)


def mixc(t, k, a, b):
    f = lambda c: c if isinstance(c, bpy.types.NodeSocket) else (*(lin(c) if isinstance(c, str) else c), 1)
    return t.n("ShaderNodeMix", {"Factor": k, "A": f(a), "B": f(b)}, data_type="RGBA").outputs["Result"]


def rng(t, x, a, b, c=0.0, d=1.0, smooth=False):
    return t.n("ShaderNodeMapRange", {0: x, 1: a, 2: b, 3: c, 4: d}, interpolation_type="SMOOTHSTEP" if smooth else "LINEAR").outputs[0]


FOV = 28.0
FP = 540 / math.tan(math.radians(FOV / 2))
CAM1, AIM1 = Vector((0, -13.2, 6.0)), Vector((0, 0, 1.05))
M1 = (AIM1 - CAM1).to_track_quat("-Z", "Y").to_matrix()


def at(px, py, h):
    """World point at height h that lands on screen pixel (px, py) in the settled view."""
    d = M1 @ Vector(((px - 960) / FP, (540 - py) / FP, -1))
    return np.array(CAM1 + d * ((h - CAM1.z) / d.z))


# ---- materials
def gold(name, c1="#FFCF5E", c2="#F2B23C", rough=.16, bump=.05, scale=6.0):
    m, t = new_mat(name)
    p = t.n("ShaderNodeTexCoord").outputs["Object"]
    n1 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": scale, "Detail": 4}).outputs[0]
    n2 = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": p, "Scale": (1, 14, 14)}).outputs[0], "Scale": scale * 2, "Detail": 2}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, n1, c1, c2), "Metallic": 1.0, "Roughness": t.math("ADD", rough, t.math("MULTIPLY", t.math("SUBTRACT", t.math("ADD", n1, n2), 1.0), .16), clamp=True),
        "Normal": t.n("ShaderNodeBump", {"Height": t.math("ADD", n1, t.math("MULTIPLY", n2, .2)), "Strength": bump, "Distance": .05}).outputs[0]})
    t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
    return m


G_BAR, G_COIN, G_RING = gold("bar", rough=.20, bump=.16, scale=2.2), gold("coin", "#FFD468", "#F2B440", .19, .06, 5), gold("ring", "#FFDA7C", "#FFCC5C", .07, .012, 3)
vm, t = new_mat("velvet")
p = t.n("ShaderNodeNewGeometry").outputs["Position"]
nap = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 1.3, "Detail": 3}).outputs[0]
fib = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 70.0, "Detail": 2}).outputs[0]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, nap, "#042430", "#0A4254"), "Roughness": .95, "Specular IOR Level": .1, "Sheen Weight": .7, "Sheen Roughness": .32, "Sheen Tint": (*lin("#4AB4C0"), 1),
    "Normal": t.n("ShaderNodeBump", {"Height": t.math("ADD", fib, t.math("MULTIPLY", nap, .8)), "Strength": .45, "Distance": .03}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})

# ---- velvet: flat where the gold stands, folded around it, rising into a draped curtain behind
nx_, ny_ = 900, 620
X, S = np.meshgrid(np.linspace(-22, 22, nx_), np.linspace(-9, 26, ny_), indexing="ij")
bend = 5.2  # the cloth turns upward here
y = np.where(S < bend, S, bend + 2.2 * np.sin(np.clip((S - bend) / 2.2, 0, math.pi / 2 * .93)) + np.clip(S - bend - 2.2 * 1.46, 0, None) * .10)
z = np.where(S < bend, 0, 2.2 * (1 - np.cos(np.clip((S - bend) / 2.2, 0, math.pi / 2 * .93))) + np.clip(S - bend - 2.2 * 1.46, 0, None))
P2 = np.column_stack([X.ravel(), S.ravel(), np.zeros(X.size)])
w1, w2 = smooth_noise(P2 * (1, .45, 1), 1, .5), smooth_noise(P2 * (1, .4, 1), 2, 1.1)
up = clamp01((S.ravel() - bend + 1.2) / 3.5)
drape = .42 * np.sin(X.ravel() * 2.1 + 1.4 * w1) + .14 * np.sin(X.ravel() * 5.3 + 2.0 * w2)
clear = np.ones(X.size)
for cx, cy, rad in ((-3.0, .7, 2.0), (-.2, .4, 2.0), (3.0, .5, 2.5), (0, .4, 2.0), (5.15, -1.6, 1.1), (5.4, 1.2, .9), (-5.6, .9, .9), (-4.3, -1.3, .9), (.8, -2.0, 1.6), (-1.55, -1.75, .9)):
    clear *= clamp01((np.hypot(P2[:, 0] - cx, P2[:, 1] - cy) - rad) / 1.6)
ridge = (1 - np.sqrt(np.sin(.55 * P2[:, 0] + .8 * P2[:, 1] + 1.5 * w1) ** 2 + .03)) ** 3
flat = clear * (.52 * ridge + .10 * w2) * (1 - up) + .012 * w2
V = np.column_stack([X.ravel(), y.ravel() - up * drape, z.ravel() + flat])
idx = np.arange(nx_ * ny_).reshape(nx_, ny_)
mesh_obj("velvet", V, np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4).tolist(), C, vm)

# ---- the ring: a plain band, standing, turned a little
RR, RW, RT = .80, .20, .085
pr = [(RR + RT * math.copysign(abs(math.cos(a)) ** .7, math.cos(a)), RW * math.copysign(abs(math.sin(a)) ** .8, math.sin(a))) for a in np.linspace(0, TAU, 28, endpoint=False)]
v, f, _ = revolve(pr, n=200)
ring_ = mesh_obj("ring", v, f, C, G_RING)
c = at(520, 470, RR + RT)
ring_.location = c
from mathutils import Euler
ring_.rotation_euler = Euler((math.radians(90), 0, math.radians(34)))

# ---- coins: raised rim, beads, a plain star, reeded edge
CR, CT = .74, .135


def coin_mesh():
    n = 180
    prof = [(0, .30), (.70, .30), (.80, .33), (.84, .5), (.95, .5), (1.0, .40), (1.0, -.40), (.95, -.5), (.84, -.5), (.80, -.33), (.70, -.30), (0, -.30)]
    vs, fs = [], []
    for i in range(n):
        a = TAU * i / n
        for q, h in prof:
            rr = q * CR * (1 - (.012 if (i % 2 and q > .99) else 0))
            vs.append((rr * math.cos(a), rr * math.sin(a), h * CT))
    m = len(prof)
    fs = [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + j + 1, i * m + j + 1) for i in range(n) for j in range(m - 1)]
    parts = [(np.array(vs), [q[::-1] for q in fs])]
    iv, iff = ico(1)
    for k in range(40):
        a = TAU * k / 40
        parts.append((iv * .026 * np.array((1, 1, .8)) + np.array((.755 * CR * math.cos(a), .755 * CR * math.sin(a), .31 * CT)), iff))
    st = [(0, 0, .30 * CT + .055)]  # a faceted eight-point star
    for k in range(16):
        q = (.52 if k % 4 == 0 else .36 if k % 2 == 0 else .15) * CR
        st.append((q * math.cos(TAU * k / 16), q * math.sin(TAU * k / 16), .29 * CT))
    parts.append((np.array(st), [(0, 1 + k, 1 + (k + 1) % 16) for k in range(16)]))
    return merge(parts)


cv, cf = coin_mesh()
cme = mesh_obj("coin", cv, cf, C, G_COIN, smooth=False)
from math import radians
bm_ = cme.data
bm_.polygons.foreach_set("use_smooth", [False] * len(bm_.polygons))


def coin(loc, rot):
    ob = link(bpy.data.objects.new("coin", bm_), C)
    ob.location, ob.rotation_euler = loc, rot
    return ob


NC = 11
base = at(930, 520, NC * CT * .5)
cme.hide_render = True
for i in range(NC):
    coin((base[0] + r.normal(0, .022), base[1] + r.normal(0, .022), CT * (i + .5) + .004), (0, 0, r.uniform(0, TAU)))
tilt = coin((0, 0, 0), (0, 0, 0))  # one coin leans on the stack
tilt.location, tilt.rotation_euler = (base[0] + CR + .30, base[1] - .28, CR * math.sin(radians(62)) + .03), Euler((0, radians(-62), radians(-18)))
for x_, y_, h_, rx in ((-1.55, -1.75, 0, 0), (.55, -2.25, 0, 0), (1.5, -1.6, 0, 0), (-4.3, -1.3, 0, 0), (4.9, -1.75, 0, 0), (-1.25, 2.0, 0, 0), (1.35, 2.3, 0, 0), (5.4, 1.2, 0, 0), (-5.6, .9, 0, 0), (5.15, -1.45, CT * .75, -5)):
    coin((x_, y_, CT * .55 + h_), (radians(rx), 0, r.uniform(0, TAU)))

# ---- bars: cast ingots, 3-2-1
BL, BW, BH = 2.15, .86, .52


def bar_mesh():
    def rect(l, w, z_):
        pts = []
        for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
            pts.append((sx * l / 2, sy * w / 2, z_))
        return np.array(pts)
    return loft([rect(BL, BW, 0), rect(BL - .22, BW - .22, BH), rect(BL - .38, BW - .38, BH), rect(BL - .46, BW - .46, BH - .045)])


bv, bf = bar_mesh()
bme = mesh_obj("bar", bv, bf, C, G_BAR, smooth=True)
bme.modifiers.new("b", "BEVEL").width = .035
bme.modifiers["b"].segments = 4
bme.modifiers["b"].limit_method, bme.modifiers["b"].angle_limit = "ANGLE", radians(20)
bme.hide_render = True
c = at(1370, 500, 1.5 * BH)
rot = radians(-24)
ax, ay = np.array((math.cos(rot), math.sin(rot))), np.array((-math.sin(rot), math.cos(rot)))
for lvl, n in enumerate((3, 2, 1)):
    for k in range(n):
        o = (k - (n - 1) / 2) * (BW + .03)
        ob = link(bpy.data.objects.new("bar", bme.data), C)
        md = ob.modifiers.new("b", "BEVEL")
        md.width, md.segments, md.limit_method, md.angle_limit = .035, 4, "ANGLE", radians(20)
        jit = r.normal(0, .03, 2)
        ob.location = (c[0] + ay[0] * o + ax[0] * jit[0], c[1] + ay[1] * o + ax[1] * jit[0], lvl * (BH + .002) + .004)
        ob.rotation_euler = (0, 0, rot + r.normal(0, .022))

# ---- light
t = NT(sc.world.node_tree)
d = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]})
AMB = Clock()
# what the gold mirrors: a dark teal room with a warm ceiling and three tall bright panels
az = t.math("ARCTAN2", d.outputs[0], d.outputs[1])
wav = t.math("POWER", t.math("ADD", t.math("MULTIPLY", t.math("SINE", t.math("ADD", t.math("MULTIPLY", az, 3.0), .7)), .5), .5), 8.0)
panel = t.math("MULTIPLY", wav, t.math("MULTIPLY", rng(t, d.outputs[2], .02, .2, smooth=True), rng(t, d.outputs[2], .85, .6, smooth=True)))
base_ = mixc(t, rng(t, d.outputs[2], -.1, .9), "#0A2630", "#D8A868")
env = t.n("ShaderNodeVectorMath", {0: base_, 1: t.n("ShaderNodeVectorMath", {0: (1.0, .84, .60), "Scale": t.math("MULTIPLY", panel, 1.9)}, operation="SCALE").outputs[0]}, operation="ADD").outputs[0]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": env, "Strength": AMB.of(t)}).outputs[0]})
key = softbox(sc, (-6.5, -4.5, 9.5), (.3, .3, .6), 3.2, 1, "#FFEBCB")
back = softbox(sc, (5.5, 7.0, 8.0), (0, .5, .5), 2.4, 1, "#FFD69A")
rim = softbox(sc, (-8.5, 3.5, 3.0), (0, 0, .8), 2.2, 1, "#6FE0E6", 4)
strip = softbox(sc, (3.0, -9.0, 5.5), (1, 0, .8), .5, 1, "#FFF0D0", 5)
ld = bpy.data.lights.new("torch", "SPOT")
ld.specular_factor = .3
ld.spot_size, ld.spot_blend, ld.color, ld.shadow_soft_size = radians(27), .7, lin("#FFD08A"), .18
torch = link(bpy.data.objects.new("torch", ld), C)

# ---- gold dust in the air
ND = 130
dp = np.column_stack([r.uniform(-6, 6, ND), r.uniform(-4, 4, ND), r.uniform(.2, 5, ND)])
ds, dph = r.uniform(.004, .010, ND), r.uniform(0, TAU, ND)
dust = Particles("dust", ND, C)
dust.ob.visible_shadow = False

cam = camera(sc, CAM1, AIM1, fov=FOV)
bloom(sc, threshold=1.5, size=6)
ng = sc.compositing_node_group
gl = [n for n in ng.nodes if n.bl_idname == "CompositorNodeGlare"][0]
out = [n for n in ng.nodes if n.bl_idname == "NodeGroupOutput"][0]
st = ng.nodes.new("CompositorNodeGlare")
for k, v in (("Type", "Streaks"), ("Quality", "High"), ("Threshold", 4.0), ("Strength", .28), ("Streaks", 4), ("Streaks Angle", radians(20)), ("Iterations", 3), ("Fade", .88), ("Color Modulation", .05)):
    st.inputs[k].default_value = v
ng.links.new(gl.outputs[0], st.inputs[0])
ng.links.new(st.outputs[0], out.inputs[0])


def update(f):
    s = f / 30
    k = float(ramp(f, 0, 62, lambda q: 1 - (1 - q) ** 3 * (1 + 0 * q)))
    a = math.radians(-26 * (1 - k)) + math.radians(1.1 * math.sin((f - 60) / 44) if f > 60 else 0)
    d0 = CAM1 - AIM1
    zoom = path({0: .60, 62: 1.0}, f) * (1 - .012 * max(0, f - 62) / 138)
    p_ = Vector((d0.x * math.cos(a) - d0.y * math.sin(a), d0.x * math.sin(a) + d0.y * math.cos(a), d0.z * (1 - .30 * (1 - k)))) * zoom
    tgt = AIM1 + Vector((1.7, 0, -.1)) * (1 - k) ** 1.0
    cam.location = tgt + p_
    aim(cam, tgt)
    on = float(ramp(f, 41, 50, in_cubic))
    boom = on * (1 + 1.5 * hit(f, 50, 9.0)) if f >= 50 else on * 2.5
    key.data.energy, back.data.energy, rim.data.energy, strip.data.energy = 1500 * boom + 2, 1100 * boom + 40, 260 * on + 60, 260 * boom + 2
    AMB.set(.50 - .03 * on)
    # torch beam: right to left over the bars, the coins, the ring
    q = path({0: (4.6, .8, .7), 16: (2.6, .2, .9), 32: (-.3, .2, .8), 44: (-1.6, .3, .8)}, f)
    torch.location = cam.location + Vector((-1.4, .4, 1.3))
    aim(torch, tuple(q))
    ld.energy = 21000 * (1 - .85 * float(ramp(f, 46, 70))) * (1 + .05 * math.sin(f * 1.3))
    P = dp + np.column_stack([.25 * np.sin(s * .5 + dph), .2 * np.cos(s * .4 + dph), .12 * np.sin(s * .7 + dph * 2)])
    P[:, 2] = (P[:, 2] + .10 * s) % 5 + .15
    dust.set(P, ds, np.outer((.3 + 2.6 * boom) * (.4 + .6 * np.sin(s * 4 + dph * 5) ** 4), (1, .68, .26)))


animate(update, N_)
