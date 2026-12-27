"""Young red-hot Earth at (1080, 500), radius 260 px; a Mars-sized grey-red world comes in from the upper left and hits off-centre at
frame 78. White flash (under 6 frames), shock ring round the globe, molten spray and rock on real ballistic arcs. EEVEE, no text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from globe import *

N_, HIT = TOTAL(170), 78
sc, C = setup("EEVEE", samples=20, look="AgX - Medium High Contrast", exposure=.2, size=(1920, 1080))
space(sc, dark="#070818", light="#1E2350", ambient="#5A5AA0", amb=.22, warm="#5A2230")
R, RI = 2.6, 1.38
cam = frame_cam(sc, R, 260, 1080, 500)
SH = tuple((cam.data.shift_x, cam.data.shift_y))
SUN = Vector((-.45, -.55, .70)).normalized()
nrm = np.array([-.66, -.40, .64]); nrm /= np.linalg.norm(nrm)       # where it hits
d0 = np.array([.975, .16, -.17]); d0 /= np.linalg.norm(d0)          # which way it flies: a glancing blow
CON = nrm * (R + RI * .93)
clock, front, heat, molten = Clock(), Clock(), Clock(), Clock()


def magma(t, p, wound):
    """Dark crust over lava: cracks at three sizes, wider and hotter where the shock has passed."""
    w = vm(t, "ADD", p, vm(t, "SCALE", vm(t, "SUBTRACT", noise(t, p, .9, 5.0, .6, out=1), (.5, .5, .5)), s=1.1))
    e1 = t.n("ShaderNodeTexVoronoi", {"Vector": w, "Scale": .95}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
    e2 = t.n("ShaderNodeTexVoronoi", {"Vector": w, "Scale": 2.7}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
    e3 = t.n("ShaderNodeTexVoronoi", {"Vector": w, "Scale": 7.5}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
    n = noise(t, p, 3.2, 8.0, .65)
    big = noise(t, p, .75, 4.0, .55)
    lake = rng(t, big, .56, .70, smooth=True)
    opn = t.math("ADD", rng(t, big, .35, .65, .5, 1.4), t.math("MULTIPLY", wound, 1.6))
    c1 = rng(t, t.math("DIVIDE", e1, opn), .055, 0, smooth=True)
    c2 = t.math("MULTIPLY", rng(t, t.math("DIVIDE", e2, opn), .045, 0, smooth=True), .8)
    c3 = t.math("MULTIPLY", rng(t, t.math("DIVIDE", e3, opn), .05, 0, smooth=True), .5)
    hot = t.math("MAXIMUM", t.math("MAXIMUM", c1, c2), c3)
    hot = t.math("MAXIMUM", hot, t.math("MULTIPLY", lake, rng(t, n, .35, .65, .35, 1.0)))
    return hot, n, t.math("ADD", t.math("MULTIPLY", hot, -.6), t.math("MULTIPLY", n, .7))


def lava(t, h):
    return ramp_node(t, h, [(.0, "#140302"), (.25, "#6A1003"), (.5, "#E03A06"), (.75, "#FF8A18"), (1.0, "#FFD870")])


# ---- the young Earth
em, t = new_mat("young")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
ang = t.math("ARCCOSINE", vm(t, "DOT_PRODUCT", vm(t, "NORMALIZE", p), t.n("ShaderNodeVectorTransform", {0: tuple(nrm)}, vector_type="VECTOR", convert_from="WORLD", convert_to="OBJECT").outputs[0]))
ang = t.math("ADD", ang, t.math("MULTIPLY", t.math("SUBTRACT", noise(t, p, 1.6, 5.0), .5), .35))
fr_ = front.of(t)
ht = heat.of(t)
passed = t.math("MULTIPLY", rng(t, t.math("SUBTRACT", fr_, ang), .0, .25, smooth=True), ht)
x = t.math("DIVIDE", t.math("SUBTRACT", ang, fr_), .075)
ringg = t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", x, x), -1.0)), t.math("MULTIPLY", ht, rng(t, fr_, .3, 2.8, 1.0, .25)))
pool = t.math("MULTIPLY", rng(t, t.math("DIVIDE", ang, t.math("MINIMUM", t.math("ADD", t.math("MULTIPLY", fr_, .8), .05), 1.0)), 1.0, .35, smooth=True), ht)
hot, n, hgt = magma(t, p, passed)
tot = t.math("ADD", t.math("ADD", hot, t.math("MULTIPLY", ringg, .75)), t.math("MULTIPLY", pool, rng(t, n, .3, .7, .55, 1.1)), clamp=True)
rock_c = mixc(t, rng(t, n, .35, .65), "#1E1210", "#54382E")
fres = t.math("POWER", t.n("ShaderNodeLayerWeight", {"Blend": .4}).outputs["Facing"], 3.0)
e = vm(t, "SCALE", lava(t, tot), s=rng(t, tot, 0, 1, .15, 2.9))
e = vm(t, "ADD", e, vm(t, "SCALE", lin("#FF5A20"), s=t.math("MULTIPLY", fres, .40)))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": rock_c, "Roughness": .85, "Emission Color": e, "Emission Strength": 1.0, "Normal": t.n("ShaderNodeBump", {"Height": hgt, "Strength": .9, "Distance": .12}).outputs[0]})
out(t, b.outputs[0])
v6, f6 = ico(6)
earth = mesh_obj("young", v6 * R, f6, C, em)
earth.rotation_mode = "XYZ"

# ---- the other world
mm, t = new_mat("theia")
p = t.n("ShaderNodeTexCoord").outputs["Object"]


def craters(t, p, scale, off):
    v = t.n("ShaderNodeTexVoronoi", {"Vector": vm(t, "ADD", p, (off, 1.3 * off, .7)), "Scale": scale})
    d = v.outputs["Distance"]
    big = rng(t, t.n("ShaderNodeSeparateColor", {0: v.outputs["Color"]}).outputs[0], .45, .55)
    return t.math("MULTIPLY", t.math("ADD", rng(t, d, .1, .3, -1, 0), t.math("MULTIPLY", t.math("MULTIPLY", rng(t, d, .24, .3), rng(t, d, .3, .42, 1, 0)), .9)), big)


n = noise(t, vm(t, "ADD", p, vm(t, "SCALE", noise(t, p, 1.2, 4.0, out=1), s=.8)), 1.5, 9.0, .65)
c1, c2, c3 = craters(t, p, 1.7, 0.), craters(t, p, 4.2, 3.1), craters(t, p, 10., 7.7)
col = ramp_node(t, n, [(.32, "#332822"), (.45, "#6E5146"), (.56, "#9A7866"), (.70, "#C0AC9E")])
col = mixc(t, rng(t, c1, -1, 0, .5, 0), col, "#40302C")
h = t.math("ADD", t.math("ADD", c1, t.math("MULTIPLY", c2, .5)), t.math("ADD", t.math("MULTIPLY", c3, .25), t.math("MULTIPLY", n, .7)))
nd = t.n("ShaderNodeVectorTransform", {0: tuple(-nrm)}, vector_type="VECTOR", convert_from="WORLD", convert_to="OBJECT").outputs[0]
melt = vm(t, "DOT_PRODUCT", vm(t, "NORMALIZE", p), nd)              # the melt eats its way through from the contact side
melt = t.math("MULTIPLY", rng(t, t.math("SUBTRACT", melt, molten.of(t)), 0.0, .7), heat.of(t))
hot = t.math("MULTIPLY", melt, rng(t, n, .3, .6, .55, 1.1), clamp=True)
fres = t.math("POWER", t.n("ShaderNodeLayerWeight", {"Blend": .3}).outputs["Facing"], 3.0)
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .9, "Specular IOR Level": .2, "Normal": t.n("ShaderNodeBump", {"Height": h, "Strength": .9, "Distance": .06}).outputs[0],
    "Emission Color": vm(t, "ADD", vm(t, "SCALE", lava(t, hot), s=t.math("MULTIPLY", hot, 5.0)), vm(t, "SCALE", lin("#FF9A70"), s=t.math("MULTIPLY", fres, .12))), "Emission Strength": 1.0})
out(t, b.outputs[0])
theia = mesh_obj("theia", v6 * RI, f6, C, mm)
theia.rotation_mode = "QUATERNION"

# ---- spray: every piece flies on its own orbit under the Earth's gravity
r_ = np.random.RandomState(12)
GM = .0158
e1 = d0 - nrm * (d0 @ nrm); e1 /= np.linalg.norm(e1)                 # downrange along the surface
e2 = np.cross(nrm, e1)


def launch(n, vmax, spread, late):
    phi = r_.normal(0, spread, n) + np.where(r_.rand(n) < .22, math.pi, 0)       # mostly downrange, some straight back
    el = np.clip(r_.normal(.62, .24, n), .12, 1.45)
    hd = np.cos(phi)[:, None] * e1 + np.sin(phi)[:, None] * e2
    v = (np.cos(el)[:, None] * hd + np.sin(el)[:, None] * nrm) * (vmax * (.30 + .70 * r_.rand(n) ** 1.3))[:, None]
    rr = 1.05 * np.sqrt(r_.rand(n))
    x = nrm * (R + .05) + hd * rr[:, None] + r_.normal(0, .06, (n, 3))
    born = HIT + late * r_.rand(n) ** 1.6
    return x, v, born


def fly(n, vmax, spread, late):
    x, v, born = launch(n, vmax, spread, late)
    X, V, A = np.zeros((N_, n, 3), np.float32), np.zeros((N_, n, 3), np.float32), np.zeros((N_, n), bool)
    dead = np.zeros(n, bool)
    for f in range(N_):
        on = (f >= born) & ~dead
        for _ in range(4):
            r3 = np.maximum(np.linalg.norm(x, axis=1), .5) ** 3
            v[on] -= (GM * x / r3[:, None] / 4)[on]
            x[on] += v[on] / 4
        dead |= on & (np.linalg.norm(x, axis=1) < R * .97)
        X[f], V[f], A[f] = x, v, on & ~dead
    return X, V, A, born


ND, NR, NP = 22000, 700, 420
DX, DV, DA, DB = fly(ND, .165, .75, 16)
RX, RV, RA, RB = fly(NR, .135, .7, 8)
PX, PV, PA, PB = fly(NP, .105, .8, 12)
dm, t = new_mat("drop")
c, a = inst_col(t)
out(t, emit(t, c))
vd, fd = ico(1)
drops = Inst("drops", ND, C, mesh_obj("dropsrc", vd, fd, C), dm)
dsize = .008 + .026 * r_.rand(ND) ** 5
dtemp, dcool = r_.uniform(.62, 1.0, ND), r_.uniform(26, 95, ND)
rm, t = new_mat("chunk")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
c, a = inst_col(t)
crk = rng(t, t.n("ShaderNodeTexVoronoi", {"Vector": p, "Scale": 1.3}, feature="DISTANCE_TO_EDGE").outputs["Distance"], .055, 0, smooth=True)
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#4A3A34"), 1), "Roughness": .9, "Emission Color": c, "Emission Strength": t.math("ADD", .10, crk)})
out(t, b.outputs[0])
rocks = Inst("rocks", NR, C, rock("rocksrc", C, 3, 3, .75), rm)
rform = r_.uniform(.5, 1.25, (NR, 3))
rsize, rspin, rrot = .022 + .10 * r_.rand(NR) ** 5, r_.normal(0, .12, (NR, 3)), r_.uniform(0, TAU, (NR, 3))
puffs = Inst("puffs", NP, C, card("cardsrc", C), puff_mat("fire"))
psize, pseed, proll = r_.uniform(.35, .95, NP), r_.rand(NP), r_.uniform(0, TAU, NP)
for o in (drops, puffs):
    o.ob.visible_shadow = False
# flash: one soft card at the contact point
fm, t = new_mat("flash", blended=True)
o_ = t.n("ShaderNodeTexCoord").outputs["Object"]
rr = vm(t, "LENGTH", o_)
fl = Clock()
g = t.math("ADD", t.math("DIVIDE", .012, t.math("ADD", t.math("MULTIPLY", rr, rr), .010)), 0.0)
additive(t, (1, .76, .46, 1), t.math("MULTIPLY", t.math("MULTIPLY", g, rng(t, rr, 1.0, .1, smooth=True)), fl.of(t)))
flash = card("flash", C)
flash.data.materials.append(fm)
flash.visible_shadow = False
FL = {78: 3.2, 79: 6.5, 80: 4.2, 81: 1.9, 82: .7}

sun(C, SUN, 4.2)
sun(C, (.9, .4, -.2), .5, "#7A86FF")
pl = bpy.data.lights.new("burst", "POINT")
pl.color, pl.shadow_soft_size = lin("#FF9A48"), .5
burst = link(bpy.data.objects.new("burst", pl), C)
burst.location = nrm * (R + 1.3) + np.array([0, -.8, 0])
bloom(sc, threshold=1.4, size=6)
TH = np.arccos(np.clip(v6 @ nrm, -1, 1))
SHK = np.random.RandomState(3).normal(size=(60, 2))


def update(f):
    a = max(0.0, f - HIT)                                              # frames since contact
    clock.set(f)
    # Earth rings like a struck drop: dent, rebound, dying wobble
    if a > 0:
        dent = -.17 * math.exp(-a / 22) * math.cos(a * .105) * (1 - math.exp(-a / 3))
        wob = .035 * math.exp(-a / 50) * math.sin(a * .12)
        k = 1 + dent * np.exp(-(TH / .62) ** 2) + wob * (1.5 * np.cos(TH) ** 2 - .5)
    else:
        k = np.ones(len(v6))
    # the turn is baked into the shape so the wound stays where the blow landed
    earth.data.vertices.foreach_set("co", (v6 * (R * k)[:, None]).astype(np.float32).ravel())
    earth.data.update()
    front.set(.12 + .036 * a)
    molten.set(1.0 - 2.9 * float(ramp(f, HIT - 1, HIT + 10, out_quad)))
    heat.set(float(ramp(f, HIT - 1, HIT + 4)))
    # incoming world speeds up as it falls, then ploughs in, flattens and is gone inside the fire
    if f <= HIT:
        s = 1 - (f / HIT)
        pos = CON - d0 * 7.6 * s ** .86 + np.array([0, 0, .5]) * s * (1 - s)
        sq = 1.0
    else:
        j = 1 - math.exp(-a / 7)
        pos = CON + (d0 * .42 - nrm * 1.5) * j * 1.25
        sq = 1 - .58 * j
    theia.location = pos
    q = Vector(nrm).to_track_quat("Z", "X")
    theia.rotation_quaternion = q
    grow = 1 if f <= HIT else 1 + .18 * (1 - math.exp(-a / 7))
    fin = 1 - float(ramp(f, HIT + 12, HIT + 30))
    theia.scale = (max(grow * fin, .01), max(grow * fin, .01), max(sq * fin, .01))
    theia.hide_render = f > HIT + 34
    # spray
    ag = np.maximum(f - DB, 0)
    T = dtemp * (.16 + .84 * np.exp(-ag / dcool))
    sp = np.linalg.norm(DV[f], axis=1)
    s = dsize * np.clip(ag / 2, 0, 1) * DA[f]
    drops.set(DX[f], along(DV[f]), np.column_stack([s * .75, s * .75, s * (1 + 42 * sp)]), fire(T) * .8)
    ag = np.maximum(f - RB, 0)
    rocks.set(RX[f], rrot + rspin * f, rform * (rsize * np.clip(ag / 3, 0, 1) * RA[f])[:, None], fire(.35 + .5 * np.exp(-ag / 45)))
    ag = np.maximum(f - PB, 0)
    gr = psize * (.35 + 1.5 * (1 - np.exp(-ag / 26)))
    st = PA[f] * np.clip(ag / 2, 0, 1) * np.exp(-ag / 24) * .50
    puffs.set(PX[f], np.column_stack([np.zeros(NP), proll + .006 * ag, np.zeros(NP)]), gr * (st > .002), np.column_stack([fire(.22 + .42 * np.exp(-ag / 18)) * st[:, None], pseed]))
    x = FL.get(int(f), 0)
    flash.hide_render = not x
    fl.set(x)
    sz = 5.2 + 1.2 * min(a, 3)
    eye = np.array(cam.location)                                          # in front of both worlds, on the line of sight to the contact point
    hitp = nrm * (R + .15)
    k = 1 - 4.6 / np.linalg.norm(hitp - eye)
    flash.location = eye + (hitp - eye) * k
    flash.scale = (sz * k, 1, sz * k)
    pl.energy = 0 if a <= 0 and f < HIT else 5200 * math.exp(-a / 14) + 500 * math.exp(-a / 60)
    burst.hide_render = f < HIT
    sh = SHK[int(a) % 60] * 5 * math.exp(-a / 5) / 1080 if f >= HIT else (0, 0)
    cam.data.shift_x, cam.data.shift_y = SH[0] + sh[0], SH[1] + sh[1]


animate(update, N_)
