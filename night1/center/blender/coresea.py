"""The liquid-iron sea under the mantle. 0-40 the camera drops out through a crack in the rock ceiling, then glides forward.
Horizon at y 400, ceiling in the top quarter. EEVEE, no text. Env as kit.animate, plus TOTAL (default 420)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "templates", "blender"))
from kit import *
from extras import *

N_ = TOTAL(420)
sc, C = setup("EEVEE", samples=24, look="AgX - Medium High Contrast", exposure=0.0, size=(1920, 1080))
sc.eevee.use_raytracing = False
sc.render.use_motion_blur, sc.render.motion_blur_shutter = True, .35
r = np.random.RandomState(8)
TIME, CAMY, DROP = Clock(), Clock(), Clock()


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


# ---- world = what the mirror metal reflects and the haze behind everything: glowing horizon, dark rock overhead
t = NT(sc.world.node_tree)
d = t.n("ShaderNodeTexCoord").outputs["Generated"]
sp = t.n("ShaderNodeSeparateXYZ", {0: d})
el = t.math("ABSOLUTE", sp.outputs[2])
nz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": d, "Scale": (2.2, 2.2, 6)}).outputs[0], "Scale": 1.6, "Detail": 4}).outputs[0]
hz = rampc(t, t.math("ADD", el, t.math("MULTIPLY", t.math("SUBTRACT", nz, .5), .22)), [(0, "#FFC880"), (.045, "#E88A3C"), (.12, "#9A4A2A"), (.22, "#6E4A40"), (.36, "#3A3034"), (.55, "#544C4E"), (.8, "#6E6462"), (1, "#7A6E6A")])


def hazecol(t):
    win = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Window"]})
    dx = t.math("ABSOLUTE", t.math("SUBTRACT", win.outputs[0], .52))
    dy = t.math("ABSOLUTE", t.math("SUBTRACT", win.outputs[1], .63))
    return rampc(t, t.math("ADD", t.math("MULTIPLY", dx, .8), t.math("MULTIPLY", dy, 2.6)), [(0, "#FFCB7A"), (.14, "#F08C34"), (.40, "#A8451A"), (1, "#4A1A12")])


t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": mixc(t, t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], hz, hazecol(t)), "Strength": 1.0}).outputs[0]})


def haze(t, shader, k, strength=1.0):
    """Distance haze that takes the horizon colour, a little brighter towards the middle of the picture."""
    vd = t.n("ShaderNodeCameraData").outputs["View Distance"]
    fac = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", vd, k), 1.35), -1.0)))
    c = hazecol(t)
    return t.n("ShaderNodeMixShader", {0: fac, 1: shader, 2: t.n("ShaderNodeEmission", {"Color": c, "Strength": strength}).outputs[0]}).outputs[0]


# ---- the sea: long waves as geometry (posed each frame), ripples as bump, a cooler skin torn open over the glow
NXs, NYs = 420, 620
v_ = np.linspace(0, 1, NYs)
yy = 1.2 + 900 * v_ ** 2.9
xx = np.linspace(-1, 1, NXs)
XX = xx[:, None] * (5 + 1.25 * yy)[None]
YY = np.broadcast_to(yy[None], XX.shape)
idx = np.arange(NXs * NYs).reshape(NXs, NYs)
sm, t = new_mat("iron")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
tm = TIME.of(t)
drift = t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", tm, .25), 1: t.math("MULTIPLY", tm, -.45), 2: t.math("MULTIPLY", tm, .18)}).outputs[0]
p = t.n("ShaderNodeVectorMath", {0: pos, 1: drift}, operation="ADD").outputs[0]
wob = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": .16, "Detail": 3}).outputs["Color"]
q = t.n("ShaderNodeVectorMath", {0: p, 1: t.n("ShaderNodeVectorMath", {0: wob, "Scale": 5.0}, operation="SCALE").outputs[0]}, operation="ADD").outputs[0]
rip = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": q, "Scale": (.7, 1.5, 1)}).outputs[0], "Scale": .62, "Detail": 2.2, "Roughness": .42}).outputs[0]
fine = t.n("ShaderNodeTexNoise", {"Vector": q, "Scale": 3.2, "Detail": 3}).outputs[0]
swirl = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": q, "Scale": (.55, 1.0, 1)}).outputs[0], "Scale": .20, "Detail": 3.2, "Roughness": .5}).outputs[0]
seam = t.math("ABSOLUTE", t.math("SUBTRACT", swirl, .5))
glow = t.math("POWER", rng(t, seam, .024, 0.0), 2.2)
deep = rng(t, swirl, .50, .70, smooth=True)
hgt = t.n("ShaderNodeSeparateXYZ", {0: pos}).outputs[2]
trough = rng(t, hgt, .5, -.9, smooth=True)
vd = t.n("ShaderNodeCameraData").outputs["View Distance"]
calm = t.math("DIVIDE", 1.0, t.math("ADD", 1.0, t.math("DIVIDE", vd, 26.0)))
bump = t.n("ShaderNodeBump", {"Height": t.math("ADD", rip, t.math("MULTIPLY", fine, .045)), "Strength": t.math("MULTIPLY", calm, .6), "Distance": .55}).outputs[0]
em = t.math("ADD", t.math("MULTIPLY", glow, t.math("ADD", .35, t.math("MULTIPLY", trough, 1.0))), t.math("MULTIPLY", t.math("MULTIPLY", deep, trough), .45))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, deep, "#D6D2D0", "#D9A883"), "Metallic": 1.0, "Roughness": rng(t, rip, .3, .7, .07, .17), "Normal": bump,
    "Emission Color": mixc(t, glow, "#D8400A", "#FF7E1C"), "Emission Strength": em})
t.n("ShaderNodeOutputMaterial", {0: haze(t, b.outputs[0], 120.0)})
sea = mesh_obj("sea", np.column_stack([XX.ravel(), YY.ravel(), np.zeros(XX.size)]), np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4).tolist(), C, sm)
WAVES = [(.05, 1.0, 34, .62), (.5, .87, 21, .36), (-.62, .78, 14.5, .24), (.9, .45, 9.2, .12), (-.25, .97, 6.4, .075), (.33, .94, 4.1, .04)]


def height(x, y, s):
    z = np.zeros(np.broadcast(x, y).shape)
    dx, dy = np.zeros_like(z), np.zeros_like(z)
    for i, (a, b_, L, A) in enumerate(WAVES):
        n_ = math.hypot(a, b_)
        k = TAU / L
        ph = k * (a * x + b_ * y) / n_ + math.sqrt(3.2 * k) * s + i * 1.7  # heavy, slow swell coming towards the camera
        z = z + A * np.cos(ph)
        dx, dy = dx - .8 * A * a / n_ * np.sin(ph), dy - .8 * A * b_ / n_ * np.sin(ph)
    return z, dx, dy


# ---- rock ceiling with hanging knobs, a crack for the camera to fall through
HC = 9.0
HOLE = (0.0, 0.0)
def rockmat(name, k):
    m, t = new_mat(name)
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    n1 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .55, "Detail": 8, "Roughness": .62}).outputs[0]
    crk = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeVectorMath", {0: pos, 1: t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .5, "Detail": 3}).outputs["Color"], "Scale": 2.0}, operation="SCALE").outputs[0]}, operation="ADD").outputs[0], "Scale": .33}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
    vein = t.math("MULTIPLY", t.math("POWER", rng(t, crk, .045, 0), 2.0), rng(t, n1, .46, .62))
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, n1, "#2A1512", "#7A4A38"), "Roughness": .62, "Normal": t.n("ShaderNodeBump", {"Height": t.math("ADD", n1, t.math("MULTIPLY", rng(t, crk, 0, .06), .3)), "Strength": .9, "Distance": .8}).outputs[0],
        "Emission Color": (*lin("#FF7A14"), 1), "Emission Strength": t.math("MULTIPLY", vein, 1.0)})
    t.n("ShaderNodeOutputMaterial", {0: haze(t, b.outputs[0], k)})
    return m


rock = rockmat("rock", 62.0)
nu, nv = 420, 700
cy = -26 + 900 * np.linspace(0, 1, nv) ** 2.5
cu = np.linspace(-1, 1, nu)
CX = cu[:, None] * (30 + 1.15 * np.clip(cy, 0, None))[None]
CY = np.broadcast_to(cy[None], CX.shape)
Pc = np.column_stack([CX.ravel(), CY.ravel(), np.zeros(CX.size)])
kn = np.clip(smooth_noise(Pc, 5, .55), 0, None) ** 2
zc = HC - .9 * smooth_noise(Pc, 1, .16) * .8 - .55 * np.abs(smooth_noise(Pc, 2, .42)) - .45 * kn - .16 * smooth_noise(Pc, 6, 1.6)
rh = np.hypot((Pc[:, 0] - HOLE[0]) / 1.25, (Pc[:, 1] - HOLE[1])) + .5 * smooth_noise(Pc, 9, .7)
zc += 17 * clamp01((6.4 - rh) / 1.6) ** 1.2  # the crack: walls run up into the rock
Pc[:, 2] = np.where(zc < 6.6, 6.6 - .9 * np.tanh((6.6 - zc) / .9), zc)
idc = np.arange(nu * nv).reshape(nu, nv)
mesh_obj("ceiling", Pc, np.stack([idc[:-1, :-1], idc[:-1, 1:], idc[1:, 1:], idc[1:, :-1]], -1).reshape(-1, 4).tolist(), C, rock)
# the crack's walls, dense enough to look good from inside
na, nz_ = 220, 170
aa, zz = np.arange(na) * TAU / na, np.linspace(HC - 1.4, HC + 24, nz_)
A_, Z_ = np.meshgrid(aa, zz, indexing="ij")
base = np.column_stack([np.cos(A_.ravel()), np.sin(A_.ravel()), Z_.ravel()])
rad = 3.5 + 1.5 * clamp01((HC + 1.2 - Z_.ravel()) / 2.6) ** 2
Pw = np.column_stack([base[:, 0] * rad * 1.25, base[:, 1] * rad, base[:, 2]])
w_ = 1 + .09 * smooth_noise(Pw, 3, .8) + .07 * np.abs(smooth_noise(Pw, 4, 1.9)) + .02 * smooth_noise(Pw, 7, 5)
Pw[:, :2] *= w_[:, None]
idw = np.arange(na * nz_).reshape(na, nz_)
nx_ = np.roll(idw, -1, 0)
shaft = mesh_obj("crack", Pw, np.stack([idw[:, :-1], idw[:, 1:], nx_[:, 1:], nx_[:, :-1]], -1).reshape(-1, 4).tolist(), C, rock)

# ---- light: glow from the sea on the rock, a warm sun-like bank at the horizon
under = softbox(sc, (0, 14, .5), (0, 14, 10), 60, 3600, "#FF8A3C")
under.data.use_shadow = False
glowl = softbox(sc, (0, 95, 5), (0, 0, 4), 90, 15000, "#FFA850", 10)
glowl.data.use_shadow = False
glowl.data.specular_factor = under.data.specular_factor = 0
key = bpy.data.lights.new("pit", "POINT")
key.color, key.energy, key.shadow_soft_size, key.specular_factor = lin("#FF8A3A"), 700, 1.2, .12
pit = link(bpy.data.objects.new("pit", key), C)
pit.location = (0, .5, 3.0)

# ---- sparks and slow embers
NS = 520
sx, sy, sp0 = r.uniform(-1, 1, NS), r.uniform(0, 1, NS), r.uniform(0, 1, NS)
sv, ssz = r.uniform(.5, 1.6, NS), r.uniform(.005, .015, NS)
sparks = Particles("sparks", NS, C)
sparks.ob.visible_shadow = False
NB, PER = 9, 90  # little fountains of metal
bx, by, bt = r.uniform(-.8, .8, NB), r.uniform(12, 46, NB), np.linspace(0, PER, NB, endpoint=False) + r.uniform(0, 8, NB)
NP_, TR = 60, 5  # drops per fountain, and points in each drop's short streak
bvx, bvy, bvz, bs = r.normal(0, 1.0, (NB, NP_)), r.normal(0, 1.0, (NB, NP_)), r.uniform(2.5, 7.2, (NB, NP_)), r.uniform(.007, .021, (NB, NP_))
drops = Particles("drops", NB * NP_ * TR, C)
drops.ob.visible_shadow = False

FOV = 46.0
cam = camera(sc, (0, 0, 20), (0, 0, 0), fov=FOV)
cam.data.clip_start = .05
bloom(sc, threshold=1.3, size=6)


def pose(f):
    s = f / 30
    z = path({-6: 25.5, 16: 14.5, 32: 5.2, 58: 3.1}, f)
    z += .16 * math.sin(s * .9) * float(ramp(f, 50, 110))
    y = 11.5 * s ** 1.0 * .0 + path({0: 0, 34: 1.2, 90: 9.0}, f) + (max(0, f - 90) * .1607)
    pitch = path({0: -84, 20: -72, 58: 0}, f)  # degrees above the horizon
    k = float(ramp(f, 24, 58))
    return np.array((.5 * math.sin(s * .5) * k, y, z)), pitch, 1.4 * math.sin(s * .42) * k


def update(f):
    s = f / 30
    p_, pitch, roll = pose(f)
    y0 = p_[1]
    TIME.set(s)
    wx, wy = XX, YY + (0 if y0 < 1 else 0) + y0 - 8 * float(1 - ramp(f, 30, 60))
    z, dx, dy = height(wx, wy, s)
    fade = 1 / (1 + (YY / 190) ** 2)
    sea.data.vertices.foreach_set("co", np.stack([wx + dx * fade, wy + dy * fade, z * fade], -1).astype(np.float32).ravel())
    sea.data.update()
    cam.location = p_
    cam.rotation_euler = (math.radians(90 + pitch), 0, 0)
    cam.rotation_euler.rotate_axis("Z", math.radians(roll))
    cam.data.shift_y = -140 / 1080 * float(ramp(f, 14, 56))
    under.location.y, glowl.location.y = y0 + 16, y0 + 95
    key.energy = 700 * float(1 - ramp(f, 40, 80)) + 1e-3
    # embers fill the air ahead and wrap as the camera moves on
    e_y = (sy * 40 - y0 + 200 * 40) % 40 + y0 + .5
    e_z = (sp0 * 8 + sv * .55 * s) % 8 + .1
    P = np.column_stack([sx * (3 + (e_y - y0) * .95) + .4 * np.sin(s * sv + sp0 * 9), e_y, e_z])
    fl = (.55 + .45 * np.sin(s * 7 * sv + sp0 * 40)) * np.clip((8 - e_z) / 2, 0, 1)
    dist = np.linalg.norm(P - p_, axis=1)
    sparks.set(P, ssz * np.clip((dist - 1.2) / 3, 0, 1), np.outer(fl * 6, (1, .42, .10)))
    # spatter bursts, each at its own patch of sea
    PP, SS = np.zeros((NB, TR, NP_, 3)), np.zeros((NB, TR, NP_))
    for i in range(NB):
        ph = (f + bt[i]) % PER
        n = int((f + bt[i]) // PER)
        rr = np.random.RandomState(100 * i + n)
        q0 = pose(max(0, f - ph))[0][1]
        cx, cy_ = rr.uniform(-.75, .75) * by[i], q0 + by[i] + 6
        tt = ph / 30
        z0 = float(height(np.array([cx]), np.array([cy_]), s)[0][0])
        for j in range(TR):
            tj = np.maximum(tt - bs[i] * 7 - j * .011, 0)  # drops leave one after another
            zz_ = z0 + bvz[i] * tj - 3.4 * tj * tj
            PP[i, j] = np.column_stack([cx + bvx[i] * tj, cy_ + bvy[i] * tj, zz_])
            SS[i, j] = bs[i] * (zz_ > z0 - .1) * clamp01(tj * 8) * (.7 + by[i] / 40) * (1 - .16 * j)
    if f < 30:
        SS *= 0
    drops.set(PP.reshape(-1, 3), SS.ravel(), np.tile(np.array((6.5, 2.2, .4)), (NB * NP_ * TR, 1)))


animate(update, N_)
