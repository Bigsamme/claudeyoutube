"""Sunlit Earth, centre (960, 480), radius 380 px; frames 185-225 a quarter wedge slides out to the upper right and shows the
layers (crust, mantle, outer core 0.546, inner core 0.192), holds to 330. EEVEE, no text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from globe import *

N_ = TOTAL(330)
sc, C = setup("EEVEE", samples=24, look="AgX - Medium High Contrast", exposure=.25, size=(1920, 1080))
space(sc, amb=.16)
SUN = Vector((-.56, -.72, .42)).normalized()
D = dist_for(1, 380)
LON0, RATE = 24.0, -.14                     # longitude facing the camera at frame 0; the planet turns eastward
MID = LON0 + RATE * 270 - 5                 # wedge centre: nearly face-on while it is open
HALF = math.radians(45)
G0, G1 = math.radians(MID) - HALF, math.radians(MID) + HALF
maps = earth_maps()
cloud_turn, fade = Clock(), Clock()


def solid(t, sh, fading):
    if not fading:
        return out(t, sh)
    out(t, t.n("ShaderNodeMixShader", {0: fade.of(t), 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: sh}).outputs[0])


def earth_mat(fading):
    m, t = new_mat("earth" + str(fading))
    p = vm(t, "NORMALIZE", t.n("ShaderNodeTexCoord").outputs["Object"])
    dat = t.n("ShaderNodeSeparateColor", {0: env(t, maps["data"], p)})
    col = env(t, maps["col"], p)
    rot = t.n("ShaderNodeVectorRotate", {"Vector": p, "Axis": (0, 0, 1), "Angle": cloud_turn.of(t)}).outputs[0]
    cl = t.n("ShaderNodeSeparateColor", {0: env(t, maps["cloud"], rot)}).outputs[0]
    sd = t.n("ShaderNodeVectorTransform", {0: tuple(SUN)}, vector_type="VECTOR", convert_from="WORLD", convert_to="OBJECT").outputs[0]
    shp = t.n("ShaderNodeVectorRotate", {"Vector": vm(t, "ADD", p, vm(t, "SCALE", sd, s=.013)), "Axis": (0, 0, 1), "Angle": cloud_turn.of(t)}).outputs[0]
    shd = t.n("ShaderNodeSeparateColor", {0: env(t, maps["cloud"], shp)}).outputs[0]
    fine = noise(t, rot, 55.0, 6.0, .65)
    cl = t.math("MULTIPLY", cl, rng(t, fine, .25, .62, .55, 1.12), clamp=True)
    water = t.math("MULTIPLY", dat.outputs[1], t.math("SUBTRACT", 1.0, cl))
    ground = mixc(t, t.math("MULTIPLY", shd, .6), col, "#02060F")
    base = mixc(t, t.math("MULTIPLY", cl, .96), ground, "#FFFFFF")
    h = t.math("ADD", t.math("MULTIPLY", dat.outputs[0], 1.0), t.math("MULTIPLY", cl, .4))
    nrm = t.n("ShaderNodeBump", {"Height": h, "Strength": .8, "Distance": .016}).outputs[0]
    g = t.n("ShaderNodeNewGeometry").outputs["Normal"]
    day = rng(t, vm(t, "DOT_PRODUCT", g, tuple(SUN)), -.12, .5, smooth=True)
    face = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
    haze = t.math("MULTIPLY", t.math("ADD", t.math("MULTIPLY", t.math("POWER", face, 3.2), .95), .035), day)
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": rng(t, water, 0, 1, .95, .42), "Specular IOR Level": rng(t, water, 0, 1, .05, .22), "Normal": nrm,
        "Emission Color": (*lin("#4F9BFF"), 1), "Emission Strength": t.math("MULTIPLY", haze, .75)})
    solid(t, b.outputs[0], fading)
    return m


def cut_mat(fading):
    m, t = new_mat("cut" + str(fading))
    p = t.n("ShaderNodeTexCoord").outputs["Object"]
    r = vm(t, "LENGTH", p)
    d = vm(t, "NORMALIZE", p)
    # mantle: slow rising and sinking plumes, stretched along the radius
    w = vm(t, "ADD", d, vm(t, "SCALE", noise(t, p, 3.0, 3.0, out=1), s=.35))
    pl = noise(t, t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", t.n("ShaderNodeSeparateXYZ", {0: w}).outputs[2], 3.2), 1: t.math("MULTIPLY", r, 1.6), 2: vm(t, "DOT_PRODUCT", w, (1.7, 1.1, 0))}).outputs[0], 2.6, 6.0, .55)
    fine = noise(t, p, 26.0, 6.0, .65)
    mant = ramp_node(t, t.math("ADD", t.math("MULTIPLY", pl, .8), t.math("MULTIPLY", fine, .2)), [(.30, "#5A1006"), (.44, "#A32A0A"), (.54, "#DB4A10"), (.66, "#FF8428"), (.78, "#FFB45A")])
    swirl = noise(t, vm(t, "ADD", p, vm(t, "SCALE", noise(t, p, 5.0, 3.0, out=1), s=.4)), 7.0, 5.0, .55, Distortion=1.2)
    core = ramp_node(t, swirl, [(.3, "#C45A02"), (.5, "#F59A0C"), (.68, "#FFC93A")])
    rj = t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .010))
    kc = rng(t, rj, .541, .551, smooth=True)
    ku = rng(t, rj, .885, .905, smooth=True)      # upper mantle, a little cooler and browner
    kcr = rng(t, t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .006)), .984, .987)
    upper = mixc(t, .45, mant, "#6A2A12")
    c = mixc(t, kc, core, mixc(t, kcr, mixc(t, ku, mant, upper), "#6B4A34"))
    sx = t.math("DIVIDE", t.math("SUBTRACT", r, .546), .018)
    seam = t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", sx, sx), -1.0))
    s = t.math("ADD", t.math("MULTIPLY", t.math("SUBTRACT", 1.0, kc), rng(t, r, .19, .546, 1.5, .85)), t.math("MULTIPLY", kc, rng(t, r, .55, .985, .95, .42)))
    s = t.math("ADD", t.math("MULTIPLY", s, rng(t, kcr, 0, 1, 1, .15)), t.math("MULTIPLY", seam, .9))
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": vm(t, "SCALE", c, s=.45), "Roughness": .8, "Specular IOR Level": .1, "Emission Color": c, "Emission Strength": s,
        "Normal": t.n("ShaderNodeBump", {"Height": t.math("ADD", pl, t.math("MULTIPLY", fine, .6)), "Strength": .6, "Distance": .03}).outputs[0]})
    solid(t, b.outputs[0], fading)
    return m


tilt = link(bpy.data.objects.new("tilt", None), C)
tilt.rotation_euler = (math.radians(13), math.radians(11), 0)   # north pole leans a little to the camera and to the right
spin = link(bpy.data.objects.new("spin", None), C)
spin.parent = tilt
away = link(bpy.data.objects.new("away", None), C)               # carries the wedge, in world axes
wspin = link(bpy.data.objects.new("wspin", None), C)
wspin.parent = away
prof = [(math.cos(a), math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 160)]
em0, em1, cm0, cm1 = earth_mat(False), earth_mat(True), cut_mat(False), cut_mat(True)


def shell(name, a0, a1, n, mat, parent):
    v, f, nc = revolve(prof, a0, a1, n)
    f = f[:len(f) - nc] if nc else f
    f = [q for i, q in enumerate(f) if i % 160 != 159]             # no faces along the axis
    return mesh_obj(name, v, f, C, mat, parent=parent)


def face(name, phi, mat, parent):
    ns, nz = 90, 180
    S_, A_ = np.meshgrid(np.linspace(0, 1, ns), np.linspace(-math.pi / 2, math.pi / 2, nz), indexing="ij")
    rr, z = S_ * np.cos(A_), S_ * np.sin(A_)
    V = np.column_stack([rr.ravel() * math.cos(phi), rr.ravel() * math.sin(phi), z.ravel()])
    ix = np.arange(ns * nz).reshape(ns, nz)
    return mesh_obj(name, V, np.stack([ix[:-1, :-1], ix[1:, :-1], ix[1:, 1:], ix[:-1, 1:]], -1).reshape(-1, 4), C, mat, smooth=False, parent=parent)


whole = [shell("whole", 0, TAU, 320, em0, spin)]
opened = [shell("body", G1, G0 + TAU, 240, em0, spin), face("fa", G0, cm0, spin), face("fb", G1, cm0, spin)]
piece = [shell("wedge", G0, G1, 90, em1, wspin), face("wa", G0, cm1, wspin), face("wb", G1, cm1, wspin)]
# inner core: a whole white-hot ball
im, t = new_mat("inner")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
n = noise(t, p, 16.0, 5.0, .6)
fr = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
c = mixc(t, t.math("POWER", fr, 1.6), "#FFFBEE", "#FFC860")
out(t, emit(t, c, t.math("MULTIPLY", rng(t, n, .3, .7, 2.6, 4.2), rng(t, fr, 0, 1, 1.0, .7))))
v, f = ico(5)
opened.append(mesh_obj("inner", v * .192, f, C, im, parent=spin))
glow = bpy.data.lights.new("glow", "POINT")
glow.color, glow.shadow_soft_size = lin("#FFA040"), .2
go = link(bpy.data.objects.new("glow", glow), C)
go.location = (0, -.62, .12)

sun(C, SUN, 5.2)
rim = sun(C, (.9, .5, -.1), .5, "#6FA0FF")
cam = frame_cam(sc, 1, 380)
air = atmosphere(C, 1, D, SUN, strength=1.7, thick=.014)
bloom(sc, threshold=1.6, size=5)


def update(f):
    a = facing(LON0 + RATE * f)
    spin.rotation_euler = wspin.rotation_euler = (0, 0, a)
    wspin.parent = away
    cloud_turn.set(math.radians(.035 * f))
    op = f >= 185
    k = float(ramp(f, 185, 225))
    for o in whole:
        o.hide_render = op
    for o in opened:
        o.hide_render = not op
    for o in piece:
        o.hide_render = not op or k >= .999
    # first straight out towards the camera, then up and to the right
    o1 = float(ramp(f, 185, 207, out_quad))
    o2 = float(ramp(f, 191, 226, in_quad))
    away.location = (.10 * o1 + 2.3 * o2, -.55 * o1 - .5 * o2, .06 * o1 + 1.25 * o2)
    away.rotation_euler = (math.radians(13 - 10 * o2), math.radians(11 + 16 * o2), math.radians(14 * o2))
    fade.set(1 - float(ramp(f, 212, 225, linear)))
    sc.eevee.taa_render_samples = 40 if 212 <= f < 226 else 24     # the see-through wedge needs more samples to stay free of grain
    glow.energy = 3 * float(ramp(f, 187, 222))
    go.hide_render = not op


animate(update, N_)
