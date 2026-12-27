"""Falling down a wide shaft of dark wine-red rock towards a light at screen (960, 540). From 210 two huge smooth crimson masses
loom left and right out of the haze. EEVEE, no text. Env as kit.animate, plus TOTAL (default 330)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "templates", "blender"))
from kit import *
from extras import *

N_ = TOTAL(330)
sc, C = setup("EEVEE", samples=24, look="AgX - Medium High Contrast", exposure=0.35, size=(1920, 1080))
sc.eevee.use_raytracing = False
sc.render.use_motion_blur, sc.render.motion_blur_shutter = True, .4
r = np.random.RandomState(5)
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


def hazecol(t):
    """The light at the bottom, seen through haze: hot gold in the middle of the picture, wine red outwards."""
    win = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexCoord").outputs["Window"], 1: (.5, .5, 0)}, operation="SUBTRACT").outputs[0]
    d = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeMapping", {"Vector": win, "Scale": (1.778, 1, 0)}).outputs[0]}, operation="LENGTH").outputs["Value"]
    return rampc(t, d, [(0, "#FFE2A8"), (.035, "#FFB45E"), (.10, "#E8602E"), (.22, "#A32A2C"), (.45, "#5C1426"), (.9, "#300A1A")])


def haze(t, shader, k):
    vd = t.n("ShaderNodeCameraData").outputs["View Distance"]
    fac = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", vd, k), 1.4), -1.0)))
    return t.n("ShaderNodeMixShader", {0: fac, 1: shader, 2: t.n("ShaderNodeEmission", {"Color": hazecol(t), "Strength": 1.15}).outputs[0]}).outputs[0]


t = NT(sc.world.node_tree)
amb = t.n("ShaderNodeBackground", {"Color": (*lin("#7A2A3A"), 1), "Strength": .35}).outputs[0]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: amb, 2: t.n("ShaderNodeBackground", {"Color": hazecol(t), "Strength": 1.15}).outputs[0]}).outputs[0]})

# ---- how far the camera has fallen; steady to 200, then slower while the masses arrive
V0, V1 = 1.3, .72


def fall(f):
    a, b = 195, 245
    if f <= a:
        return V0 * f
    g = min(f, b) - a
    s = V0 * a + V0 * g + (V1 - V0) * g * g / (2 * (b - a))
    return s + max(0, f - b) * V1


END = fall(N_ - 1)
L, R0 = END + 190, 12.0
NA, NZ = 300, int((L + 12) / .3)
a, zs = np.arange(NA) * TAU / NA, np.linspace(10, -L, NZ)
A, Z = np.meshgrid(a, zs, indexing="ij")
A, Z = A.ravel(), Z.ravel()
U = np.column_stack([np.cos(A) * R0, np.sin(A) * R0, Z])
n1, n2 = smooth_noise(U, 1, .10, 18), smooth_noise(U, 2, .30, 18)
n3, n4 = smooth_noise(U, 3, .85, 18), smooth_noise(U, 4, 2.1, 18)
zl = Z + 1.8 * n1 + .6 * n2  # bent strata: ledges with a sharp lip
led = (zl / 5.2) % 1.0
q = R0 + 1.3 * n1 + .8 * np.abs(n2) - .55 * np.abs(n3) + .14 * n4 - 1.5 * led ** 2.2 + .5 * ((zl / 1.7) % 1.0)
q = np.maximum(q, 8.6)
# the shaft opens into a wide hall where the two masses stand (its lip is ~35 ahead of the camera at frame 210)
open_ = clamp01((-Z - fall(210) - 32) / 26)
q = q * (1 + 2.6 * open_ * open_ * (3 - 2 * open_))
idx = np.arange(NA * NZ).reshape(NA, NZ)
nx = np.roll(idx, -1, 0)
rock, t = new_mat("rock")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .55, "Detail": 8, "Roughness": .62}).outputs[0]
big = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .09, "Detail": 3}).outputs[0]
band = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": pos, "Scale": (.08, .08, .9)}).outputs[0], "Scale": 1.0, "Detail": 4, "Distortion": .6}).outputs[0]
wp = t.n("ShaderNodeVectorMath", {0: pos, 1: t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .35, "Detail": 3}).outputs["Color"], "Scale": 4.0}, operation="SCALE").outputs[0]}, operation="ADD").outputs[0]
crk = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeMapping", {"Vector": wp, "Scale": (1, 1, .55)}).outputs[0], "Scale": .2}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
on = rng(t, big, .50, .66, smooth=True)
seam = t.math("MULTIPLY", t.math("POWER", rng(t, crk, .022, 0), 1.8), on)
soft = t.math("MULTIPLY", t.math("POWER", rng(t, crk, .20, 0), 3.0), on)
col = mixc(t, rng(t, band, .35, .65), mixc(t, nz, "#240A16", "#5E2236"), mixc(t, nz, "#3C1220", "#8A4048"))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .55, "Specular IOR Level": .5,
    "Normal": t.n("ShaderNodeBump", {"Height": t.math("ADD", nz, t.math("MULTIPLY", rng(t, crk, 0, .08), .35)), "Strength": .9, "Distance": .7}).outputs[0],
    "Emission Color": mixc(t, seam, "#D81E0C", "#FFA030"), "Emission Strength": t.math("ADD", t.math("MULTIPLY", seam, 2.6), t.math("MULTIPLY", soft, .30))})
t.n("ShaderNodeOutputMaterial", {0: haze(t, b.outputs[0], 62.0)})
mesh_obj("shaft", np.column_stack([np.cos(A) * q, np.sin(A) * q, Z]), np.stack([idx[:, :-1], idx[:, 1:], nx[:, 1:], nx[:, :-1]], -1).reshape(-1, 4).tolist(), C, rock)

# ---- the two masses: smooth, lumpy, glowing a little from within
sm, t = new_mat("mass")
pos = t.n("ShaderNodeTexCoord").outputs["Object"]
fc = t.n("ShaderNodeLayerWeight", {"Blend": .35}).outputs["Facing"]
vein = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.3, "Detail": 5, "Distortion": 1.2}).outputs[0]
vs = t.math("POWER", rng(t, t.math("ABSOLUTE", t.math("SUBTRACT", vein, .5)), .05, 0), 2.0)
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, vein, "#8E0F2C", "#D8263E"), "Roughness": .52, "Coat Weight": .18, "Coat Roughness": .4,
    "Normal": t.n("ShaderNodeBump", {"Height": vein, "Strength": .25, "Distance": .3}).outputs[0],
    "Emission Color": mixc(t, vs, mixc(t, fc, "#7A0820", "#FF4A48"), "#FF7A4A"), "Emission Strength": t.math("ADD", t.math("ADD", .16, t.math("MULTIPLY", t.math("POWER", fc, 2.0), .8)), t.math("MULTIPLY", vs, .10))})
t.n("ShaderNodeOutputMaterial", {0: haze(t, b.outputs[0], 135.0)})
iv, iff = ico(7)
mass = []
for sgn, seed in ((-1, 3), (1, 8)):
    k = 1 + .10 * smooth_noise(iv, seed, 2.2) + .055 * smooth_noise(iv, seed + 20, 4.6) + .012 * smooth_noise(iv, seed + 40, 11)
    ob = mesh_obj("mass", iv * k[:, None], iff, C, sm)
    ob.location, ob.scale = (sgn * 21.5, sgn * 1.6, -(END + 22 + 2 * sgn)), (13.5, 17.5, 14.5)
    mass.append(ob)

# ---- lights that fall with the camera: a warm one below, cooler magenta sides
rig = link(bpy.data.objects.new("rig", None), C)


def lamp(loc, watts, col, size, shadow=False):
    ld = bpy.data.lights.new("lamp", "POINT")
    ld.energy, ld.color, ld.shadow_soft_size, ld.use_shadow = watts, lin(col), size, shadow
    ob = link(bpy.data.objects.new("lamp", ld), C)
    ob.location, ob.parent = loc, rig
    return ob


lamp((3, 2, -44), 26000, "#FF6440", 3.0, True)
for l_ in (lamp((-2, 1.5, -20), 3600, "#FF5A6A", 2.0, True), lamp((1.5, -1, -5), 1700, "#FF7A7A", 2.0)):
    l_.data.specular_factor = .1  # no lamp dots on the masses
lamp((0, 0, -80), 60000, "#FFA050", 4.0)

# ---- rock crumbs and embers streaming past
NC = 520
ca, cr, cz = r.uniform(0, TAU, NC), 2.2 + 6.6 * r.uniform(0, 1, NC) ** .6, r.uniform(0, 100, NC)
cs = r.uniform(.012, .05, NC)
embers = Particles("embers", NC, C)
embers.ob.visible_shadow = False
NK = 90
ka, kr, kz, ks = r.uniform(0, TAU, NK), 4.2 + 4.6 * r.uniform(0, 1, NK), r.uniform(0, 110, NK), r.uniform(.10, .42, NK)
kv, kf = ico(2)
KF = [tuple(i + k * len(kv) for i in q_) for k in range(NK) for q_ in kf]
kshape = np.stack([kv * (1 + .28 * smooth_noise(kv + k * 3.1, k, 2.4))[:, None] * r.uniform(.6, 1.2, 3) for k in range(NK)])
stones = mesh_obj("stones", np.zeros((NK * len(kv), 3)), KF, C, rock, smooth=False)

cam = camera(sc, (0, 0, 0), (0, 0, -100), fov=76)
cam.data.clip_start, cam.data.clip_end = .1, 400
bloom(sc, threshold=1.3, size=6)


def update(f):
    s = f / 30
    z = -fall(f)
    TIME.set(s)
    rig.location = (0, 0, z)
    cam.location = (.9 * math.sin(s * .9), .7 * math.sin(s * .67 + 1), z)
    # aim at the light far below, with an explicit roll (a track quaternion spins freely when looking straight down)
    cam.rotation_euler = (math.atan2(-cam.location.y, 170), math.atan2(cam.location.x, 170), .10 * math.sin(s * .55))
    # crumbs are left behind a little more slowly than the walls, so the depth layers slide against each other
    y = (cz + fall(f) * .82) % 100
    P = np.column_stack([np.cos(ca + .02 * f / 10) * cr, np.sin(ca + .02 * f / 10) * cr, z - 100 + y])
    far = np.clip((100 - y) / 14, 0, 1) * np.clip((100 - y - 2) / 6, 0, 1) * np.clip(y / 25, 0, 1)
    embers.set(P, cs * far, np.outer(4 + 3 * np.sin(s * 5 + cz * 9), (1, .40, .12)))
    y = (kz + fall(f) * .9) % 110
    c = np.column_stack([np.cos(ka) * kr, np.sin(ka) * kr, z - 110 + y])
    ang = s * 1.3 * (1 + kz % 1) + kz
    ca_, sa_ = np.cos(ang)[:, None], np.sin(ang)[:, None]
    v = np.stack([kshape[:, :, 0] * ca_ - kshape[:, :, 2] * sa_, kshape[:, :, 1], kshape[:, :, 0] * sa_ + kshape[:, :, 2] * ca_], -1)
    g = ks * np.clip((110 - y - 5) / 8, 0, 1) * np.clip(y / 20, 0, 1) * float(1 - .6 * ramp(f, 205, 250))
    stones.data.vertices.foreach_set("co", (v * g[:, None, None] + c[:, None]).astype(np.float32).ravel())
    stones.data.update()


animate(update, N_)
