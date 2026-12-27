"""Shot C: a gravity well. A fine luminous sheet of curved spacetime dips under the Earth while a GPS satellite glides round its shallow rim.
EEVEE, 700 frames, 1920x1080. The orbit (4.17 Earth radii) and the shape of the dip (the Newtonian potential, -1/r outside, parabola inside) are to scale;
its depth and the satellite's size are not. The dip forms over frames 40-150, the camera settles by 200 and then only drifts.
Env as kit.animate (OUT, FRAMES, PREVIEW); TRACK=1 only writes gps/src/anchors/c.json."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from orbit_kit import *

TOTAL, ORBIT, DEPTH, HOVER = 700, 4.17, 1.20, 0.22
SUN = unit3((0.74, -0.58, 0.50))
sc, C = scene(samples=int(os.environ.get("SPP", 40)))
cam = camera(sc, (0, -13, 4), (0, 0, 0), fov=30)
cam.data.clip_start, cam.data.clip_end = 0.5, 4000

ELEV = {0: 33.0, 200: 20.0, 700: 18.5}
AZIM = {0: -7.0, 200: 0.0, 700: 7.0}
RANGE = {0: 14.6, 200: 12.9, 700: 12.3}
AIMZ = {0: 0.95, 200: 0.28, 700: 0.28}  # what the lens points at, above the flat sheet


def dip(f):
    return DEPTH * float(ramp(f, 40, 150))


def level(r, d):
    """Height of the sheet at distance r (Earth radii)."""
    r = np.asarray(r, float)
    return np.where(r > 1, -d / np.maximum(r, 1), -d * (1.5 - 0.5 * r * r))


def place(f):
    e, a, k = math.radians(path(ELEV, f)), math.radians(path(AZIM, f)), path(RANGE, f)
    t = Vector((0, 0, path(AIMZ, f)))
    cam.location = t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * k
    aim(cam, t)
    bpy.context.view_layer.update()


def earthpos(f):
    return Vector((0, 0, float(level(0, dip(f))) + 1.0 + 0.14 * dip(f) / DEPTH))


def satangle(f):
    return math.radians(-24 + 40 * f / TOTAL)


def satpos(f):
    a = satangle(f)
    return Vector((ORBIT * math.cos(a), ORBIT * math.sin(a), float(level(ORBIT, dip(f))) + HOVER))


if os.environ.get("TRACK"):
    tr = {"earth": [], "surface": [], "sat": []}
    for f in range(TOTAL):
        place(f)
        e = earthpos(f)
        tr["earth"].append(screen(sc, cam, e))
        up = cam.matrix_world.to_3x3() @ Vector((math.sin(math.radians(24)), math.cos(math.radians(24)), 0))  # upper limb, a little right of the top
        tr["surface"].append(screen(sc, cam, e + up * 0.985))
        tr["sat"].append(screen(sc, cam, satpos(f)))
    write_track("c", tr)
    sys.exit()

# Earth, painted face toward the camera
E0 = math.radians(20)
M = Matrix(((1, 0, 0), (0, math.sin(E0), -math.cos(E0)), (0, math.cos(E0), math.sin(E0))))  # columns: right, up, toward us
earth = Earth(C, 1.0, SUN, center=(-18, 18), half=104, size=int(os.environ.get("BAKE", 3072)), spin=-12, grid=360, sun_local=np.array(M.transposed()) @ SUN,
              storms=((-30, 42, 0.45, 0.14), (-32, -22, 0.30, 0.12)), haze=0.75, light=1.0, night=0.045)
sky = Sky(sc, SUN, top="#081740", low="#123272", thick=0.022, glow=0.9, key=(0.5, -0.7, 0.5))
stars(C, 1300, 2500, seed=5, bright=0.42, px=1.0, keep=lambda d: d[:, 2] > -0.12)
sunlamp(sc, SUN, 5.0)

# the sheet
nr, na = 260, 288
rr = np.concatenate([np.linspace(0.0, 6, 170, endpoint=False), np.geomspace(6, 90, nr - 170)])
aa = np.arange(na) * TAU / na
XY = np.stack([np.outer(rr, np.cos(aa)), np.outer(rr, np.sin(aa))], -1).reshape(-1, 2)
RAD = np.repeat(rr, na)
sheet = mesh_obj("sheet", np.column_stack([XY, np.zeros(len(XY))]), [(i * na + j, i * na + (j + 1) % na, (i + 1) * na + (j + 1) % na, (i + 1) * na + j) for i in range(nr - 1) for j in range(na)], C)
sheet.visible_shadow = False
m, t = new_mat("sheet", blended=True)
pos = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]})
dist = t.n("ShaderNodeCameraData").outputs["View Distance"]
nrm = t.n("ShaderNodeNewGeometry").outputs["Normal"]
r_ = t.math("SQRT", t.math("ADD", t.math("MULTIPLY", pos.outputs[0], pos.outputs[0]), t.math("MULTIPLY", pos.outputs[1], pos.outputs[1])))
STEP, FPX = 0.52, 540 / math.tan(math.radians(15))
line = None
for ax in (0, 1):
    u = t.math("DIVIDE", pos.outputs[ax], STEP)
    k = t.math("MULTIPLY", t.math("ABSOLUTE", t.math("SUBTRACT", t.math("FRACT", t.math("ADD", u, 0.5)), 0.5)), STEP * FPX)  # distance to the nearest line, in pixels once divided by depth
    k = t.math("DIVIDE", k, dist)
    g = sstep(t, k, 1.35 if ax == 0 else 2.6, 0.25)
    halo = t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", k, -0.22)), 0.07)
    g = t.math("ADD", g, halo)
    line = g if line is None else t.math("MAXIMUM", line, g)
far = t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", r_, 9.5), 2.0), -1.0))
back = t.math("DIVIDE", t.math("MAXIMUM", pos.outputs[1], 0.0), 7.5)
far = t.math("MULTIPLY", far, t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", back, back), -1.0)))
# no lines right under the globe, and where the near wall of the dip crosses in front of the Earth it thins out, so the globe stays clean
ec = t.n("ShaderNodeCombineXYZ")
geo = t.n("ShaderNodeNewGeometry")
off = vm(t, "LENGTH", vm(t, "CROSS_PRODUCT", vm(t, "SUBTRACT", geo.outputs["Position"], ec.outputs[0]), geo.outputs["Incoming"]))
far = t.math("MULTIPLY", far, sstep(t, r_, 1.0, 1.45))
far = t.math("MULTIPLY", far, t.math("ADD", 0.30, t.math("MULTIPLY", sstep(t, off, 0.96, 1.06), 0.70)))
near = sstep(t, dist, 3.0, 9.0)
slope = t.math("SUBTRACT", 1.0, t.math("ABSOLUTE", t.n("ShaderNodeSeparateXYZ", {0: nrm}).outputs[2]))
sunside = t.math("MAXIMUM", vm(t, "DOT_PRODUCT", nrm, tuple(unit3((-0.75, 0.2, 0.62)))), 0.0)
deep = sstep(t, t.math("MULTIPLY", pos.outputs[2], -1.0), 0.15, DEPTH * 1.1)
lcol = mixc(t, deep, (0.20, 0.46, 1.0), (0.62, 0.82, 1.0))
lamp_ = t.math("ADD", 0.30, t.math("MULTIPLY", deep, 0.55))
glow = vm(t, "SCALE", lcol, scale=t.math("MULTIPLY", line, lamp_))
fill = vm(t, "SCALE", (0.06, 0.20, 0.62), scale=t.math("ADD", 0.025, t.math("ADD", t.math("MULTIPLY", slope, 0.42), t.math("MULTIPLY", t.math("POWER", sunside, 6.0), 0.05))))
tot = vm(t, "SCALE", vm(t, "ADD", glow, fill), scale=t.math("MULTIPLY", far, near))
t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeEmission", {"Color": tot}).outputs[0], 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
sheet.data.materials.append(m)

# orbit ring with a brighter wake behind the satellite
mr, t = new_mat("ring", blended=True)
p2 = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Object"]})
where = Clock()
lag = t.math("FRACT", t.math("DIVIDE", t.math("SUBTRACT", where.of(t), t.math("ARCTAN2", p2.outputs[1], p2.outputs[0])), TAU))
b = t.math("ADD", 0.12, t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", lag, -7.0)), 0.75))
b = t.math("MULTIPLY", b, t.math("MULTIPLY", sstep(t, lag, 0.018, 0.045), sstep(t, lag, 0.992, 0.970)))  # open around the satellite
t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeEmission", {"Color": (1.0, 0.44, 0.09, 1), "Strength": b}).outputs[0], 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
ring_ = tube(C, np.column_stack([ring(ORBIT, 360), np.zeros(360)]), 0.0085, mr, None, cyclic=True, name="orbit")
ring_.visible_shadow = False

sat, wings = satellite(C)
sat.scale = (0.25,) * 3
last = [None]


def update(f):
    place(f)
    d = dip(f)
    if d != last[0]:
        last[0] = d
        sheet.data.vertices.foreach_set("co", np.column_stack([XY, level(RAD, d)]).astype(np.float32).ravel())
        sheet.data.update()
    earth.ob.location = earthpos(f)
    earth.ob.rotation_euler = (Matrix.Rotation(math.radians(9 * (f / TOTAL - 0.5)), 3, "Z") @ M).to_euler()
    bpy.context.view_layer.update()
    earth.pose()
    ec.inputs[2].default_value = earth.ob.location.z
    sky.pose(cam.location, earth.ob.location, 1.0)
    p = satpos(f)
    ring_.location = (0, 0, p.z)
    a = satangle(f)
    where.set(a)
    sat.location = p
    up = Vector((0.50, 0.10, 1)).normalized()  # antennas lean toward the Earth; wings spread across the view
    fwd = Matrix.Rotation(math.radians(path({0: -30, TOTAL: 12}, f)), 3, "Z") @ Vector((1, 0, 0))
    fwd = (fwd - up * fwd.dot(up)).normalized()
    sat.rotation_euler = Matrix((fwd, up.cross(fwd), up)).transposed().to_euler()
    for w in wings:
        w.rotation_euler = (math.radians(42), 0, 0)


animate(update, TOTAL)
