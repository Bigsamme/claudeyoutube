"""See-through Earth, centre (960, 480), radius 390 px: glass surface with bright coast lines, glowing gold core (0.546) and the two
crimson masses (about 1000 km tall) on it. Africa side to frame 110, turned to the Pacific by 170, then on slowly. EEVEE, no text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from globe import *

N_ = TOTAL(420)
sc, C = setup("EEVEE", samples=24, look="AgX - Medium High Contrast", exposure=.2, size=(1920, 1080))
space(sc, dark="#050A20", light="#1B2F6E", ambient="#5A6AB0", amb=.25, warm="#4A1F5A")
D = dist_for(1, 390)
SUN = Vector((-.6, -.6, .55)).normalized()
RC, TOP = .546, .157
clock = Clock()
maps = earth_maps()
tilt = link(bpy.data.objects.new("tilt", None), C)
tilt.rotation_euler = (math.radians(-3), math.radians(9), 0)
spin = link(bpy.data.objects.new("spin", None), C)
spin.parent = tilt


def moving(t, p, k):
    return t.n("ShaderNodeCombineXYZ", {0: 0.0, 1: 0.0, 2: t.math("MULTIPLY", clock.of(t), k)}).outputs[0] if p is None else vm(t, "ADD", p, moving(t, None, k))


# ---- molten core
cm, t = new_mat("core")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
q = vm(t, "ADD", moving(t, p, .0011), vm(t, "SCALE", noise(t, moving(t, p, .0016), 3.2, 4.0, out=1), s=.42))
sw = noise(t, q, 5.5, 7.0, .6, Distortion=.8)
fr = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
c = ramp_node(t, sw, [(.28, "#6E2C00"), (.42, "#C06404"), (.54, "#F2960E"), (.68, "#FFC94A")])
s = t.math("MULTIPLY", rng(t, fr, 0, 1, .95, .65), rng(t, sw, .3, .7, .5, 1.45))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .35, "Metallic": .6, "Emission Color": c, "Emission Strength": s,
    "Normal": t.n("ShaderNodeBump", {"Height": sw, "Strength": .5, "Distance": .04}).outputs[0]})
out(t, b.outputs[0])
v6, f6 = ico(6)
mesh_obj("core", v6 * RC, f6, C, cm, parent=spin)

# ---- the two masses
bm_, t = new_mat("mass")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
r = vm(t, "LENGTH", p)
hgt = rng(t, r, RC, RC + TOP)
n1 = noise(t, moving(t, p, .0006), 9.0, 7.0, .62)
ve = t.n("ShaderNodeTexVoronoi", {"Vector": vm(t, "ADD", p, vm(t, "SCALE", noise(t, p, 6.0, 4.0, out=1), s=.12)), "Scale": 13.0}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
vein = rng(t, ve, .07, 0, smooth=True)
fr = t.n("ShaderNodeLayerWeight", {"Blend": .45}).outputs["Facing"]
base = ramp_node(t, t.math("ADD", t.math("MULTIPLY", hgt, .55), t.math("MULTIPLY", n1, .5)), [(.2, "#5E0414"), (.42, "#A80A2C"), (.6, "#D01350"), (.85, "#F0409A")])
hot = t.math("MULTIPLY", rng(t, hgt, .34, .0, smooth=True), .9)
em = vm(t, "ADD", vm(t, "SCALE", base, s=.30), vm(t, "SCALE", (*lin("#FF7A1E"),), s=hot))
em = vm(t, "ADD", em, vm(t, "SCALE", (*lin("#FF3C78"),), s=t.math("MULTIPLY", vein, rng(t, n1, .4, .65, .05, .9))))
em = vm(t, "ADD", em, vm(t, "SCALE", (*lin("#FF6AC0"),), s=t.math("MULTIPLY", t.math("POWER", fr, 3.0), .9)))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": .42, "Coat Weight": .35, "Coat Roughness": .25, "Emission Color": em, "Emission Strength": 1.0,
    "Normal": t.n("ShaderNodeBump", {"Height": t.math("SUBTRACT", n1, t.math("MULTIPLY", vein, .25)), "Strength": .7, "Distance": .03}).outputs[0]})
out(t, b.outputs[0])
v7, f7 = ico(7)
f7 = np.array(f7)


def mass(name, lon, lat, wx, wy, rot, seed):
    a, b_ = math.radians(lon), math.radians(lat)
    c = np.array([math.cos(b_) * math.cos(a), math.cos(b_) * math.sin(a), math.sin(b_)])
    e = np.array([-math.sin(a), math.cos(a), 0])
    n = np.cross(c, e)
    ang = np.arccos(np.clip(v7 @ c, -1, 1))
    th = np.arctan2(v7 @ n, v7 @ e) - math.radians(rot)
    x, y = np.degrees(ang) * np.cos(th) / wx, np.degrees(ang) * np.sin(th) / wy
    vf = v7.astype(np.float32) + 5
    d = np.sqrt(x * x + y * y) + 1.1 * (fbm(vf, 3.2, 3, seed) - .5) + .35 * (fbm(vf, 11, 3, seed + 9) - .5)
    dome = np.sqrt(np.clip(1 - np.clip(d, 0, 1) ** 3.0, 0, 1))          # steep sides, broad top
    lump = .52 + .62 * sstep(fbm(vf, 4.6, 2, seed + 20), .28, .72) + .32 * (fbm(vf, 11, 3, seed + 30) - .5)
    h = dome * lump
    h = h / h.max()
    keep = (d < 1.06)[f7].any(1)
    rad = np.where(d < 1, RC - .004 + (TOP + .004) * h, RC - .02)
    use = np.unique(f7[keep])
    ix = np.full(len(v7), -1)
    ix[use] = np.arange(len(use))
    return mesh_obj(name, (v7 * rad[:, None])[use], ix[f7[keep]], C, bm_, parent=spin)


mass("africa", 16, -10, 25, 38, 18, 301)
mass("pacific", -167, -10, 44, 27, -8, 340)

# ---- glass surface: lines and rim only add light, so nothing needs sorting
gm, t = new_mat("glass", blended=True)
p = vm(t, "NORMALIZE", t.n("ShaderNodeTexCoord").outputs["Object"])
fld = t.n("ShaderNodeSeparateColor", {0: env(t, maps["data"], p)}).outputs[2]
off = t.math("ABSOLUTE", t.math("SUBTRACT", fld, .5))
line = rng(t, off, .15, .05, smooth=True)
halo = t.math("MULTIPLY", rng(t, off, .5, .0, smooth=True), .10)
land = t.math("MULTIPLY", rng(t, fld, .45, .6), .045)
g = t.n("ShaderNodeNewGeometry")
back = g.outputs["Backfacing"]
fr = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
front = t.math("SUBTRACT", 1.0, back)
marks = t.math("MULTIPLY", t.math("ADD", t.math("ADD", t.math("MULTIPLY", line, 1.5), halo), land), rng(t, back, 0, 1, 1.0, .10))
lit = rng(t, vm(t, "DOT_PRODUCT", g.outputs["Normal"], tuple(SUN)), -.6, .8, .35, 1.0)
rim = t.math("MULTIPLY", t.math("MULTIPLY", t.math("ADD", t.math("MULTIPLY", t.math("POWER", fr, 5.0), 1.5), t.math("MULTIPLY", t.math("POWER", fr, 1.8), .16)), lit), front)
H = (SUN + Vector((0, -1, 0))).normalized()
nh = t.math("MAXIMUM", vm(t, "DOT_PRODUCT", g.outputs["Normal"], tuple(H)), 0.0)
gl = t.math("MULTIPLY", t.math("ADD", t.math("MULTIPLY", t.math("POWER", nh, 900.0), .9), t.math("MULTIPLY", t.math("POWER", nh, 40.0), .10)), front)
col = vm(t, "ADD", vm(t, "SCALE", lin("#BFF0FF"), s=marks), vm(t, "SCALE", lin("#3E94FF"), s=rim))
col = vm(t, "ADD", col, vm(t, "SCALE", lin("#D8ECFF"), s=gl))
additive(t, col, 1.0)
sv = mesh_obj("glass", v6, f6, C, gm, parent=spin)
sv.visible_shadow = False

# ---- warm mantle haze behind the core, thin air outside
hm, t = new_mat("haze", blended=True)
o = t.n("ShaderNodeTexCoord").outputs["Object"]
r = vm(t, "LENGTH", o)
nz = noise(t, vm(t, "ADD", o, vm(t, "SCALE", noise(t, moving(t, o, .002), 2.0, 3.0, out=1), s=.5)), 2.6, 5.0, .6)
k = t.math("MULTIPLY", rng(t, r, 1.0, .5, .10, .62, smooth=True), rng(t, nz, .3, .7, .4, 1.5))
k = t.math("MULTIPLY", k, rng(t, r, 1.0, .975, smooth=True))
additive(t, mixc(t, rng(t, r, .55, .9), "#FF4A22", "#5A2A9A"), t.math("MULTIPLY", k, .55))
hz = mesh_obj("haze", [(-1.1, 0, -1.1), (1.1, 0, -1.1), (1.1, 0, 1.1), (-1.1, 0, 1.1)], [(0, 1, 2, 3)], C, hm, smooth=False)
hz.visible_shadow = False
atmosphere(C, 1, D, SUN, strength=1.1, thick=.012)

# ---- motes creeping up through the mantle
R_ = np.random.RandomState(4)
NM = 900
md = R_.normal(size=(NM, 3))
md /= np.linalg.norm(md, axis=1)[:, None]
m0, ms = R_.rand(NM), .0012 + .001 * R_.rand(NM)
motes = Particles("motes", NM, C, parent=spin)
motes.ob.visible_shadow = False

sun(C, SUN, 3.2, "#FFF0E6")
sun(C, (.8, -.3, -.5), .7, "#8A5AFF")
frame_cam(sc, 1, 390)
bloom(sc, threshold=1.5, size=5)


def update(f):
    x = min(max((f - 110) / 60, 0), 1)
    lon = 7 - .09 * f - 156 * (x - math.sin(TAU * x) / TAU)
    spin.rotation_euler = (0, 0, facing(lon))
    clock.set(f)
    u_ = (m0 + ms * f) % 1
    rad = mix(RC + .01, .98, u_)
    th = .05 * np.sin(f * .02 + 40 * m0)
    q = md * rad[:, None] + th[:, None] * np.cross(md, (0, 0, 1)) * .3
    a = np.sin(np.pi * u_)
    motes.set(q, .0012 + .0022 * m0 ** 3, np.array(lin("#FF9A5A")) * (1.6 * a)[:, None])


animate(update, N_)
