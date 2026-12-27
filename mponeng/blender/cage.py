"""Mponeng lift cage. 0-145: the cage plunges down the shaft, seen from the side. 150-250: from above, looking down past
its roof into the amber depth. Shaft is static; one rig (cage + camera) falls through it, so EEVEE motion blur smears
the walls while the cage stays sharp. EEVEE, no text. Env as kit.animate, plus TOTAL (default 250)."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../templates/blender"))
sys.path.insert(0, HERE_)
from kit import *
from common import *

N_ = TOTAL(250)
sc, C = setup("EEVEE", samples=16, look="AgX - Medium High Contrast", exposure=0.55)
sc.render.use_motion_blur = True
sc.render.motion_blur_shutter = 0.45
r = np.random.RandomState(3)
L, R, STEP = 270.0, 4.3, 4.0
AMB = lin("#FF9A3C")
t = NT(sc.world.node_tree)
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": (*lin("#5C6878"), 1), "Strength": 0.3}).outputs[0]})

FOGC = lin("#8A5226")


def finish(t, b, k=16.0):
    t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], tuple(c * 0.55 for c in FOGC), k)})


# ---- rock shaft
NA, NZ = 96, 2100
a, zs = np.arange(NA) * TAU / NA, np.linspace(14, -L, NZ)
A, Z = np.meshgrid(a, zs, indexing="ij")
P3 = np.column_stack([np.cos(A.ravel()) * R, np.sin(A.ravel()) * R, Z.ravel()])
q = 1 + 0.035 * smooth_noise(P3 * 0.6, 1, 1.0) + 0.03 * np.abs(smooth_noise(P3 * 1.7, 2, 1.0)) + 0.012 * smooth_noise(P3 * 5, 3, 1.0)
q *= 1 + 0.12 * np.clip(-np.sin(A.ravel()), 0, 1) ** 2  # carve room behind the camera so no bulge ever blacks out a frame
V = np.column_stack([P3[:, 0] * q, P3[:, 1] * q, P3[:, 2]])
idx = np.arange(NA * NZ).reshape(NA, NZ)
nx = np.roll(idx, -1, 0)
rock, t = new_mat("rock")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
n1 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.3, "Detail": 6, "Roughness": 0.65}).outputs[0]
n2 = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": pos, "Scale": (1, 1, 5)}).outputs[0], "Scale": 0.5, "Detail": 4}).outputs[0]
col = t.n("ShaderNodeMix", {"Factor": n1, "A": (*lin("#4B4139"), 1), "B": (*lin("#A48F78"), 1)}, data_type="RGBA").outputs["Result"]
col = t.n("ShaderNodeMix", {"Factor": t.n("ShaderNodeMapRange", {0: n2, 1: 0.45, 2: 0.6}).outputs[0], "A": col, "B": (*lin("#5C4430"), 1)}, data_type="RGBA").outputs["Result"]
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": 0.75, "Normal": t.n("ShaderNodeBump", {"Height": n1, "Strength": 0.7, "Distance": 0.12}).outputs[0]})
finish(t, b)
mesh_obj("rock", V, np.stack([idx[:, :-1], idx[:, 1:], nx[:, 1:], nx[:, :-1]], -1).reshape(-1, 4).tolist(), C, rock)


def steel(name, c, rough=0.38, metal=0.85, rust=0.35, k=16.0):
    m, t = new_mat(name)
    p = t.n("ShaderNodeTexCoord").outputs["Object"]
    nz = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 3.0, "Detail": 5}).outputs[0]
    rm = t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: nz, 1: 0.5, 2: 0.62}).outputs[0], rust)
    cc = t.n("ShaderNodeMix", {"Factor": rm, "A": (*lin(c), 1), "B": (*lin("#6E3514"), 1)}, data_type="RGBA").outputs["Result"]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": cc, "Roughness": t.math("ADD", rough, t.math("MULTIPLY", rm, 0.5)), "Metallic": metal})
    finish(t, b, k)
    return m


ST, YE = steel("steel", "#9AA3AD"), steel("cagesteel", "#7C8894", 0.4, 0.7, 0.5)
HAZ = steel("hazard", "#E8A81E", 0.45, 0.1, 0.35)
zz = np.arange(8, -L, -STEP)
par = []
for x in (-1.35, 1.35):  # guide rails, either side of the cage
    par.append(box((x, 0.55, -L / 2 + 6), (0.14, 0.2, L)))
for z in zz:  # buntons behind the cage
    par += [box((0, 1.15, z), (7.6, 0.16, 0.24)), box((-1.35, 0.85, z), (0.1, 0.7, 0.14)), box((1.35, 0.85, z), (0.1, 0.7, 0.14))]
mesh_obj("buntons", *merge(par), C, ST, smooth=False)
par = [struts([((x, y, 14), (x, y, -L))], rr, 14) for x, y, rr in ((-2.2, 1.55, .17), (-1.8, 1.7, .1), (2.05, 1.6, .13), (2.4, 1.4, .08))]
for z in zz + STEP / 2:
    par += [struts([((-2.2, 1.55, z - .1), (-2.2, 1.55, z + .1))], .23, 14), struts([((2.05, 1.6, z - .08), (2.05, 1.6, z + .08))], .18, 14)]
mesh_obj("pipes", *merge(par), C, steel("pipe", "#5F7F8A", 0.4, 0.5, 0.6))
# lamps
LZ = np.arange(6, -L, -STEP * 1.5)
lampm, t = new_mat("lamp")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1, 0.55, 0.2, 1), "Strength": 26.0}).outputs[0]})
LP = [(-1.75 if i % 2 else 1.75, 1.02, z) for i, z in enumerate(LZ)]
mesh_obj("lamps", *merge([struts([((x - .16, y, z), (x + .16, y, z))], .06, 10) for x, y, z in LP]), C, lampm)
pool = []
for i in range(7):
    ld = bpy.data.lights.new("pool", "POINT")
    ld.color, ld.shadow_soft_size, ld.energy, ld.use_shadow = AMB, 0.15, 420, i < 3
    pool.append(link(bpy.data.objects.new("pool", ld), C))

# ---- rig: cage, miners, camera
rig = link(bpy.data.objects.new("rig", None), C)
X, Y, H2 = 1.02, 0.55, 1.35
par = []
for x in (-X, X):
    for y in (-Y, Y):
        par.append(box((x, y, 0), (0.11, 0.11, 2 * H2)))
for z in (-H2, -0.25, H2):
    par += [box((0, -Y, z), (2 * X, 0.09, 0.12)), box((0, Y, z), (2 * X, 0.09, 0.12)), box((-X, 0, z), (0.09, 2 * Y, 0.12)), box((X, 0, z), (0.09, 2 * Y, 0.12))]
par += [box((0, 0, -H2 - .06), (2.2, 1.25, .08)), box((0, 0, H2 + .09), (2.25, 1.3, .06)), box((0, 0, H2 + .3), (.5, .3, .4)), box((0, 0, H2 + .16), (2.0, .16, .14))]
for x in (-X - .15, X + .15):
    for z in (-1.1, 1.1):
        par.append(box((x, .5, z), (.2, .28, .3)))
fr = mesh_obj("frame", *merge(par), C, YE, smooth=False, parent=rig)
bv = fr.modifiers.new("b", "BEVEL")
bv.width, bv.segments = .015, 2
hz = mesh_obj('hazard', *merge([box((0, -.6, H2), (2.24, .03, .13)), box((0, -.6, -.25), (2.12, .03, .1)), box((0, -.6, -H2), (2.24, .03, .13))]), C, HAZ, smooth=False, parent=rig)
g = []
for u in np.arange(-X, X + .01, .085):
    g += [((u, -Y, -H2), (u, -Y, -.27)), ((u, Y, -H2), (u, Y, H2))]
for z in np.arange(-H2, H2, .085):
    g.append(((-X, Y, z), (X, Y, z)))
    if z < -.27:
        g.append(((-X, -Y, z), (X, -Y, z)))
    g += [((s * X, -Y, z), (s * X, Y, z)) for s in (-1, 1)]
for v_ in np.arange(-Y, Y, .085):
    g += [((s * X, v_, -H2), (s * X, v_, H2)) for s in (-1, 1)]
mesh_obj("mesh", *struts(g, .008, 5), C, ST, parent=rig)
sl = [((0, 0, H2 + 1.5), (s * .9, q * .45, H2 + .1)) for s in (-1, 1) for q in (-1, 1)]
mesh_obj("rope", *merge([struts([((0, 0, H2 + .4), (0, 0, 40))], .045, 12), struts(sl, .02, 8), struts([((0, 0, H2 + 1.35), (0, 0, H2 + 1.7))], .11, 14)]), C, steel("rope", "#A9ADB2", .35, .9, .1), parent=rig)


def ringat(cx, cy, z, rx, ry, n=20):
    a = np.arange(n) * TAU / n
    return np.column_stack([cx + np.cos(a) * rx, cy + np.sin(a) * ry, np.full(n, z)])


over = pbr("overall", "#23405E", .8)[0]
strp, t = new_mat("stripe")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": (.8, .85, .6, 1), "Roughness": .3, "Emission Color": (.8, .9, .5, 1), "Emission Strength": .5}).outputs[0]})
skin, helm = pbr("skin", "#7A5038", .6)[0], pbr("helmet", "#F2F0E8", .25, 0, Coat_Weight=.5)[0]
beam, t = new_mat("headlamp")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1, .93, .8, 1), "Strength": 60.0}).outputs[0]})
sv, sf = ico(3)
men = [(-.58, .1, .0), (.02, -.05, .06), (.62, .12, -.05)]
for i, (cx, cy, dh) in enumerate(men):
    o = -H2 + dh
    body = [ringat(cx, cy, o + z, w, d) for z, w, d in ((.55, .19, .13), (.8, .2, .14), (1.05, .21, .14), (1.3, .25, .14), (1.42, .23, .13), (1.5, .1, .09), (1.6, .075, .075))]
    pt = [loft(body)]
    for s in (-1, 1):
        pt += [loft([ringat(cx + s * .1, cy, o + z, w, w * 1.1) for z, w in ((.05, .085), (.3, .09), (.62, .11))]),
               loft([ringat(cx + s * (.27 + k * .03), cy - k * .1, o + 1.4 - k * .62, .065, .065) for k in (0, .5, 1)])]
    mesh_obj("man", *merge(pt), C, over, parent=rig)
    mesh_obj("stripe", *merge([loft([ringat(cx, cy, o + z - .025, w, .147), ringat(cx, cy, o + z + .025, w, .147)]) for z, w in ((.95, .213), (1.2, .238))]), C, strp, parent=rig)
    mesh_obj("head", sv * (.1, .11, .125) + (cx, cy, o + 1.7), sf, C, skin, parent=rig)
    prof = [(.0, .16), (.07, .15), (.12, .11), (.145, .03), (.19, .01), (.19, -.005), (.13, 0)]
    hv, hf, _ = revolve(prof, n=28)
    mesh_obj("helmet", hv + (cx, cy, o + 1.76), hf, C, helm, parent=rig)
    mesh_obj("hl", sv * .032 + (cx, cy - .15, o + 1.84), sf, C, beam, parent=rig)


def lamp(kind, loc, tgt, e, c, size=.3, spot=None):
    ld = bpy.data.lights.new("l", kind)
    ld.energy, ld.color = e, c
    if kind == "AREA":
        ld.size = size
    else:
        ld.shadow_soft_size = size
    if spot:
        ld.spot_size, ld.spot_blend = math.radians(spot), .7
    ob = link(bpy.data.objects.new("l", ld), C)
    ob.location = loc
    aim(ob, tgt)
    ob.parent = rig
    return ob


lamp("AREA", (0, 0, H2 - .05), (0, 0, -5), 55, (1, .75, .45), .8)
key = lamp("AREA", (-2.2, -3.0, 2.0), (0, 0, 0), 170, (.86, .93, 1), 1.2)
rim = lamp("AREA", (1.7, 1.6, 2.2), (0, 0, .3), 190, (1, .55, .22), .8)
roofl = lamp("SPOT", (.5, -1.3, H2 + 3.2), (0, 0, H2), 260, (1, .85, .65), .2, 60)
deep = lamp("POINT", (0, -.4, -14), (0, 0, 0), 2600, AMB, .5)

# dust: specks hanging in the shaft
ND = 1500
dp = np.column_stack([r.uniform(-2.6, 2.6, ND), r.uniform(-1.3, 1.0, ND), r.uniform(-L, 8, ND)])
dv, df = ico(1)
dm, t = new_mat("dust")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1, .75, .45, 1), "Strength": 1.2}).outputs[0]})
mesh_obj("dust", (dv[None] * r.uniform(.003, .009, ND)[:, None, None] + dp[:, None]).reshape(-1, 3), [tuple(i + k * len(dv) for i in f) for k in range(ND) for f in df], C, dm).visible_shadow = False

gd, t = new_mat('deepglow')
t.n('ShaderNodeOutputMaterial', {0: t.n('ShaderNodeEmission', {'Color': (1, .48, .14, 1), 'Strength': .42}).outputs[0]})
mesh_obj('deepglow', np.array([(-9, -9, -75), (9, -9, -75), (9, 9, -75), (-9, 9, -75)], float), [(0, 1, 2, 3)], C, gd, parent=rig)
cam = camera(sc, (0, -3.9, .35), (0, 0, .1), fov=66)
cam.parent, cam.data.clip_start = rig, .05
bloom(sc, threshold=1.1, size=6)
CUT = 148
for f in range(-1, N_ + 2):  # keyed on every frame so motion blur sees the fall
    s = f / 30
    rig.location = (.012 * math.sin(s * 9), .01 * math.sin(s * 7 + 1), -(9 * s + 1.3 * s * s))
    rig.keyframe_insert("location", frame=f)
    if f < CUT:
        k = f / CUT
        cam.location = (.55 - .8 * k + .02 * math.sin(s * 11), -4.1 + .25 * k, .9 - 1.0 * k + .02 * math.sin(s * 13))
        aim(cam, (0, .1, .1 - .15 * k))
    else:
        k = (f - CUT) / 100
        cam.location = (1.3 - .5 * k, -2.5, 6.2 - .8 * k)
        aim(cam, (.1, -.95, -3))
        cam.rotation_euler.rotate_axis("Z", .05 * math.sin(s * 1.5))
    for p in ("location", "rotation_euler"):
        cam.keyframe_insert(p, frame=f)


def update(f):
    z = rig.location.z + (0 if f < CUT else -2)
    near = sorted(LP, key=lambda p: abs(p[2] - z))[:7]
    for ob, p in zip(pool, near):
        ob.location = (p[0], .75, p[2])
    roofl.data.energy = 0 if f < CUT else 220
    key.data.energy = 170 if f < CUT else 60


animate(update, N_)
