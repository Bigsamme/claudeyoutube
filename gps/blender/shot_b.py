"""GPS shot B: macro of an opened rubidium frequency standard. EEVEE, 760 frames, 1920x1080. Env as kit.animate; SPP samples; TRACK=1 only writes gps/src/anchors/b.json.
Units are centimetres. The optical axis runs along X at height AXIS: lamp (left), gold microwave cavity with the glass rubidium cell, photodetector (right)."""
import json, os, sys
ROOT_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT_, "../../templates/blender"))
from kit import *
from bpy_extras.object_utils import world_to_camera_view

smooth = lambda f, a, b: float(ramp(f, a, b))
TOTAL, AXIS, FLOOR = 760, 2.5, -0.85
sc, C = setup("EEVEE", samples=int(os.environ.get("SPP", 48)), look="AgX - Medium High Contrast", exposure=0.0)
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
r = np.random.RandomState(4)
sc.eevee.ray_tracing_options.resolution_scale = os.environ.get("RT", "2")
sc.eevee.shadow_resolution_scale = 0.5  # all shadows here are soft
sc.eevee.use_bokeh_jittered, sc.eevee.bokeh_overblur = True, 12  # true lens blur, so the blended glass is sharp where it should be

# ---- world: never seen directly. It is the studio the metal reflects: big warm panels with darker gaps between them
t = NT(sc.world.node_tree)
d = t.n("ShaderNodeTexCoord").outputs["Generated"]


def panel(v, half, soft, power):
    """A soft-edged round light panel in direction v, `half` degrees wide."""
    v = Vector(v).normalized()
    c = t.n("ShaderNodeVectorMath", {0: d, 1: tuple(v)}, operation="DOT_PRODUCT").outputs["Value"]
    k = t.n("ShaderNodeMapRange", {"Value": c, "From Min": math.cos(math.radians(half + soft)), "From Max": math.cos(math.radians(half))}, interpolation_type="SMOOTHSTEP").outputs[0]
    return t.math("MULTIPLY", k, power)


up = t.n("ShaderNodeSeparateXYZ", {0: d}).outputs[2]
lit = t.math("ADD", 0.42, t.math("MULTIPLY", t.math("SMOOTH_MAX", up, 0.0, 0.2), 0.35))
for a in (((-0.5, 0.35, 0.9), 24, 16, 2.2), ((-1, -0.55, 0.35), 17, 12, 1.7), ((0.9, -0.1, 0.45), 12, 10, 1.5), ((0.25, 1, 0.35), 20, 18, 1.0)):
    lit = t.math("ADD", lit, panel(*a))
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": (1.0, 0.91, 0.81, 1), "Strength": lit}).outputs[0]})

# ---- materials


def grain_(t, b, scale, amount, base, spread):
    """Fine machining lines: a stretched noise in roughness and a whisper of bump."""
    co = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": scale}).outputs[0]
    n = t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 1.0, "Detail": 2}).outputs[0]
    t.t.links.new(t.math("ADD", base, t.math("MULTIPLY", t.math("SUBTRACT", n, 0.5), spread)), b.inputs["Roughness"])
    t.t.links.new(t.n("ShaderNodeBump", {"Height": n, "Strength": amount, "Distance": 0.01}).outputs[0], b.inputs["Normal"])


BAND, LEVEL, GLOW = Clock(), Clock(), Clock()  # where the microwave band is along X, how bright, and the lamp glow
PINK, BANDC = (0.85, 0.16, 0.72), (1.0, 0.78, 0.52)


def band(t, width, x=None):
    """Bell curve round the band's position, in world X."""
    x = x or t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[0]
    q = t.math("DIVIDE", t.math("SUBTRACT", x, BAND.of(t)), width)
    return t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", q, q), -1.0))


gold, tg, bg = pbr("gold", "#F3CB88", 0.2, 1.0)
grain_(tg, bg, (26, 26, 1.2), 0.10, 0.20, 0.10)
bore, tb, bb = pbr("bore", "#F6CF8E", 0.16, 1.0, Emission_Color=(*BANDC, 1))  # the cavity wall; the band lights it up
tb.t.links.new(tb.math("MULTIPLY", band(tb, 0.16), tb.math("MULTIPLY", LEVEL.of(tb), 1.6)), bb.inputs["Emission Strength"])
brass, tr_, br_ = pbr("brass", "#E6BA72", 0.22, 1.0)
polished, _, _ = pbr("polished", "#F8D699", 0.09, 1.0)
steel, _, _ = pbr("steel", "#D9D6D2", 0.17, 1.0)
dark, _, _ = pbr("recess", "#3A2A20", 0.5, 0.6)
ptfe, _, _ = pbr("ptfe", "#F6F0E6", 0.45, 0.0)
copper, _, _ = pbr("copper", "#E0835A", 0.20, 1.0)
base, tm, bm_ = pbr("base", "#DCD2C6", 0.27, 1.0)
grain_(tm, bm_, (1.0, 38, 1.0), 0.16, 0.27, 0.14)

# clear thin-walled glass: see-through, with Fresnel reflections and a faint dark edge
glass, t = new_mat("glass", blended=True)
fz = t.n("ShaderNodeLayerWeight", {"Blend": 0.5}).outputs["Facing"]
edge = t.math("POWER", fz, 3.0)
tint = t.n("ShaderNodeMix", {"Factor": edge, "A": (0.97, 0.96, 0.98, 1), "B": (0.50, 0.38, 0.46, 1)}, data_type="RGBA").outputs["Result"]
fres = t.math("ADD", 0.022, t.math("MULTIPLY", t.math("POWER", fz, 5.0), 0.6))
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: fres, 1: t.n("ShaderNodeBsdfTransparent", {"Color": tint}).outputs[0], 2: t.n("ShaderNodeBsdfGlossy", {"Color": (1, 1, 1, 1), "Roughness": 0.04}).outputs[0]}).outputs[0]})

# rubidium vapour: adds light in proportion to the depth of gas looked through, and tints what is behind it
vapour, t = new_mat("vapour", blended=True)
thick = t.math("SUBTRACT", 1.0, t.n("ShaderNodeLayerWeight", {"Blend": 0.5}).outputs["Facing"])
em = t.n("ShaderNodeEmission", {"Color": (*PINK, 1), "Strength": t.math("MULTIPLY", t.math("POWER", thick, 2.6), t.math("MULTIPLY", GLOW.of(t), 0.34))}).outputs[0]
em2 = t.n("ShaderNodeEmission", {"Color": (*BANDC, 1), "Strength": t.math("MULTIPLY", band(t, 0.13), t.math("MULTIPLY", LEVEL.of(t), 0.22))}).outputs[0]
veil = t.n("ShaderNodeMix", {"Factor": thick, "A": (1, 1, 1, 1), "B": (0.80, 0.52, 0.80, 1)}, data_type="RGBA").outputs["Result"]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeAddShader", {0: em, 1: em2}).outputs[0], 1: t.n("ShaderNodeBsdfTransparent", {"Color": veil}).outputs[0]}).outputs[0]})
# the microwave field drawn as a soft ring of light round the cell
halo, t = new_mat("halo", blended=True)
em = t.n("ShaderNodeEmission", {"Color": (*BANDC, 1), "Strength": t.math("MULTIPLY", band(t, 0.09), t.math("MULTIPLY", LEVEL.of(t), 0.75))}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeAddShader", {0: em, 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
lens, t = new_mat("lens")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1.0, 0.42, 0.78, 1), "Strength": t.math("MULTIPLY", GLOW.of(t), 2.2)}).outputs[0]})

# seamless sand sweep: mostly its own soft light so the text side stays even, plus real shadows
sweep, t = new_mat("sweep")
w = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Window"]})
mixf = t.math("ADD", t.math("MULTIPLY", w.outputs[0], 0.55), t.math("MULTIPLY", t.math("SUBTRACT", 1.0, w.outputs[1]), 0.45))
col = t.n("ShaderNodeMix", {"Factor": mixf, "A": (*lin("#FADDB0"), 1), "B": (*lin("#D09A62"), 1)}, data_type="RGBA").outputs["Result"]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeEmission", {"Color": col, "Strength": 0.36}).outputs[0], 1: t.n("ShaderNodeBsdfDiffuse", {"Color": col}).outputs[0]}).outputs[0]})

# ---- building blocks
ALONG = Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # outline (u, v) -> (Y, Z), depth -> X
OUT = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))    # depth -> -Y, toward the viewer
UP = Matrix.Identity(4)


def put(ob, at, frame=UP, turn=0.0):
    ob.matrix_world = Matrix.Translation(at) @ frame @ Matrix.Rotation(turn, 4, "Z")
    return ob


def turned(profile, mat, at, frame=UP, n=96):
    v, f, _ = revolve(profile, n=n)
    ob = mesh_obj("turned", v, f, C, mat)
    ob.modifiers.new("split", "EDGE_SPLIT").split_angle = math.radians(35)
    return put(ob, at, frame)


def bar(r0, z0, z1, b=0.04):
    """Bevelled solid rod outline."""
    return [(1e-4, z0), (r0 - b, z0), (r0, z0 + b), (r0, z1 - b), (r0 - b, z1), (1e-4, z1)]


def cut_plate(outline, holes, depth, bevel, mat, at, frame=UP, turn=0.0):
    return put(plate("plate", np.array(outline), holes, depth, bevel, mat, C), at, frame, turn)


hexa = lambda q: ring(q, 6)


def bolt(at, frame=UP, q=0.24, mat=None, turn=None):
    """Socket-head cap screw on a washer; its axis is the frame's depth."""
    turn = r.uniform(0, 1) if turn is None else turn
    m = Matrix.Translation(at) @ frame
    turned([(0.02, 0), (q * 1.45, 0), (q * 1.45, 0.035), (q * 1.40, 0.05), (0.02, 0.05)], steel, at, frame, 48)
    cut_plate(ring(q, 48), [hexa(q * 0.56)], 0.24, 0.03, mat or steel, m @ Vector((0, 0, 0.17)), frame, turn)
    turned(bar(q * 0.8, 0.04, 0.12, 0.01), dark, at, frame, 24)


def threads(r0, z0, z1, pitch=0.085, depth=0.045):
    z = np.arange(z0, z1, pitch)
    p = [(r0 - depth, z0)]
    for a in z:
        p += [(r0 - depth, a + pitch * 0.1), (r0, a + pitch * 0.42), (r0, a + pitch * 0.58), (r0 - depth, a + pitch * 0.9)]
    return p + [(r0 - depth, z1 + 0.02)]


def sma(at, frame, s=1.0):
    """Gold coaxial connector: flange nut, threaded barrel, white insulator, centre pin."""
    m = Matrix.Translation(at) @ frame
    cut_plate(hexa(0.56 * s), [], 0.24 * s, 0.03, polished, m @ Vector((0, 0, 0.13 * s)), frame, 0.3)
    turned([(q * s, z * s) for q, z in [(0.02, 0.2), (0.44, 0.2), (0.44, 0.33), (0.38, 0.36)] + threads(0.40, 0.38, 1.16) + [(0.36, 1.24), (0.30, 1.24), (0.29, 1.22), (0.29, 0.95), (0.02, 0.95)]], polished, at, frame)
    turned([(q * s, z * s) for q, z in [(0.07, 0.94), (0.285, 0.94), (0.285, 1.08), (0.07, 1.08)]], ptfe, at, frame, 48)
    turned([(q * s, z * s) for q, z in [(1e-4, 0.94), (0.062, 0.94), (0.062, 1.17), (0.03, 1.22), (1e-4, 1.22)]], polished, at, frame, 32)


def wire(pts, rad, mat, res=10):
    cu = bpy.data.curves.new("wire", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = "3D", rad, res // 2, True
    s = cu.splines.new("POLY")
    s.points.add(len(pts) - 1)
    s.points.foreach_set("co", np.column_stack([pts, np.ones(len(pts))]).astype(np.float32).ravel())
    s.use_smooth = True
    cu.materials.append(mat)
    return link(bpy.data.objects.new("wire", cu), C)


def bend(keys, n=60):
    return np.array([path({i: k for i, k in enumerate(keys)}, u) for u in np.linspace(0, len(keys) - 1, n)])


def rounded(pts, rr, n=8):
    """Round every corner of a polygon."""
    out, p = [], [Vector(q) for q in pts]
    for i, b in enumerate(p):
        a, c = p[i - 1], p[(i + 1) % len(p)]
        q = min(rr, (a - b).length / 2.1, (c - b).length / 2.1)
        s, e = b + (a - b).normalized() * q, b + (c - b).normalized() * q
        out += [tuple(s * (1 - u) ** 2 + b * 2 * u * (1 - u) + e * u * u) for u in np.linspace(0, 1, n)]
    return np.array(out)


def cradle(outer, inner, top, rr=0.12):
    """End view of the opened cavity (Y, Z about the axis): solid behind and below, open to the front and top."""
    a = np.radians(np.linspace(78, -152, 70))
    arc = np.column_stack([np.cos(a), np.sin(a)]) * inner
    o = rounded([(-outer, -AXIS + 0.02), (outer, -AXIS + 0.02), (outer, top), (arc[0][0], top), (arc[0][0], arc[0][1] - 0.5), (arc[-1][0], arc[-1][1]), (-outer, arc[-1][1])], rr)
    k = 8
    return np.concatenate([o[:4 * k], arc, o[6 * k:]])


# ---- base plate: fine milled, stepped so nothing reaches into the text side
outline = rounded([(-4.75, -1.15), (-2.75, -1.15), (-2.75, -3.1), (-0.6, -4.7), (7.5, -4.7), (7.5, 2.9), (-2.75, 2.9), (-2.75, 1.2), (-4.75, 1.2)], 0.35)
cut_plate(outline, [], 0.6, 0.07, base, (0, 0, -0.3))
for q in ((-2.3, 2.45), (-2.2, -2.75), (3.2, -2.75), (3.2, 2.45)):
    bolt((*q, 0), q=0.24)
for x in (-1.6, 3.0):
    turned(bar(0.5, FLOOR, -0.55, 0.05), steel, (x, -2.6, 0))
    turned(bar(0.5, FLOOR, -0.55, 0.05), steel, (x, 1.6, 0))

# ---- microwave cavity: gold block with a mirror bore, clamped between two end plates
cut_plate(cradle(2.1, 1.52, 2.0), [], 3.9, 0.06, gold, (0, 0, AXIS), ALONG)
a = np.radians(np.linspace(76, -150, 70))
v = np.concatenate([np.column_stack([np.full(70, x), np.cos(a) * 1.512, np.sin(a) * 1.512 + AXIS]) for x in np.linspace(-1.9, 1.9, 2)])
mesh_obj("bore", v, [(i, i + 1, i + 71, i + 70) for i in range(69)], C, bore)
for s in (-1, 1):
    cut_plate(cradle(2.28, 1.27, 2.18), [], 0.34, 0.05, gold, (s * 2.13, 0, AXIS), ALONG)
for y, z in ((1.86, 1.72), (1.86, -0.2), (1.86, -1.98), (-1.86, -1.98), (-0.0, -1.98)):
    bolt((2.3, y, AXIS + z), ALONG, 0.19)
for x in (-1.45, 1.45):
    bolt((x, 1.25, AXIS + 2.0), UP, 0.22)
for x in (-1.6, -0.55, 0.55, 1.6):
    bolt((x, -1.76, AXIS - 0.72), UP, 0.13)
cut_plate(rounded([(-1.8, -0.83), (1.8, -0.83), (1.8, 0.83), (-1.8, 0.83)], 0.12), [rounded([(-1.6, -0.63), (1.6, -0.63), (1.6, 0.63), (-1.6, 0.63)], 0.16)[::-1]], 0.14, 0.035, gold, (0, -2.1, AXIS - 1.62), OUT)  # milled pocket
# tuning screw with its lock nut
cut_plate(hexa(0.52), [ring(0.3, 40)], 0.26, 0.03, brass, (0, 1.2, AXIS + 2.14), UP, 0.2)
turned(threads(0.31, 0, 0.75) + [(0.24, 0.82), (1e-4, 0.82), (1e-4, 0)], polished, (0, 1.2, AXIS + 2.05))
sma((0, -2.1, AXIS - 1.62), OUT, 0.92)

# ---- rubidium cell: thin glass cylinder with flat windows and a sealed-off filling tip
L, R = 2.12, 1.2
cr = lambda R, L, c: [(1e-4, -L)] + [(R - c + c * math.sin(q), -L + c - c * math.cos(q)) for q in np.linspace(0, math.pi / 2, 9)] + [(R - c + c * math.cos(q), L - c + c * math.sin(q)) for q in np.linspace(0, math.pi / 2, 9)] + [(1e-4, L)]
turned(cr(R, L, 0.16), glass, (0, -0.012, AXIS), ALONG, 160)  # tiny offsets fix the drawing order
turned(cr(R - 0.10, L - 0.10, 0.12)[::-1], glass, (0, -0.006, AXIS), ALONG, 160)
turned(cr(R - 0.13, L - 0.14, 0.10), vapour, (0, 0, AXIS), ALONG, 160).visible_shadow = False
z = np.linspace(-1.85, 1.85, 3)
a = np.arange(160) * TAU / 160
hv = np.concatenate([np.column_stack([np.full(160, x), np.cos(a) * 1.33, np.sin(a) * 1.33 + AXIS]) for x in z])
mesh_obj("halo", hv, [(k * 160 + i, k * 160 + (i + 1) % 160, (k + 1) * 160 + (i + 1) % 160, (k + 1) * 160 + i) for k in range(2) for i in range(160)], C, halo).visible_shadow = False
tip = Matrix.Rotation(math.radians(24), 4, "X")
turned([(0.24, 1.14), (0.17, 1.24), (0.14, 1.36), (0.135, 1.5), (0.10, 1.62), (0.05, 1.70), (1e-4, 1.72), (1e-4, 1.14)], glass, (-1.25, 0, AXIS), tip, 40)

for o in C.objects:  # see-through shadows would be redrawn for every sample (three times the render time)
    if o.type == "MESH" and o.data.materials and o.data.materials[0] in (glass, vapour, halo):
        o.visible_shadow = False

# ---- C-field coils: copper windings on gold bobbins either side of the cavity
for s in (-1, 1):
    x = s * 2.72
    for e in (-1, 1):
        cut_plate(ring(1.78, 120), [ring(1.28, 100)], 0.07, 0.02, polished, (x + e * 0.27, 0, AXIS), ALONG)
    p = [(1.30, -0.23)]
    for i in range(6):
        p += [(1.62 + 0.038 * math.sin(q), -0.228 + 0.038 + i * 0.076 - 0.038 * math.cos(q)) for q in np.linspace(0.15, math.pi - 0.15, 7)]
    turned(p + [(1.30, 0.23)], copper, (x, 0, AXIS), ALONG, 160)
    cut_plate(rounded([(-0.8, -AXIS), (0.8, -AXIS), (0.55, -1.60), (-0.55, -1.60)], 0.1), [], 0.42, 0.04, brass, (x, 0, AXIS), ALONG)

# ---- lamp housing, with its copper exciter coil
turned([(0.62, -1.55), (0.98, -1.55), (1.05, -1.48), (1.05, -1.05), (0.90, -1.0), (0.90, -0.15), (1.05, -0.10), (1.05, 0.02), (0.98, 0.08), (0.66, 0.08), (0.60, 0.0), (0.60, -0.2), (0.02, -0.2), (0.02, -1.45)], brass, (-3.18, 0, AXIS), ALONG, 128)
turned([(1e-4, -0.12), (0.58, -0.12), (0.50, -0.02), (0.3, 0.05), (1e-4, 0.08)], lens, (-3.18, 0, AXIS), ALONG, 64)
q = np.linspace(0, TAU * 8, 700)
wire(np.column_stack([-4.08 + 0.085 * q / TAU * 1.12, np.cos(q) * 0.97, np.sin(q) * 0.97 + AXIS]), 0.045, copper)
cut_plate(rounded([(-0.75, -AXIS), (0.75, -AXIS), (0.6, -0.85), (-0.6, -0.85)], 0.1), [], 0.9, 0.05, gold, (-3.72, 0, AXIS), ALONG)

# ---- photodetector: steel can, dark window, output connector
turned([(0.70, -0.05), (0.98, -0.05), (1.06, 0.03), (1.06, 0.35), (0.98, 0.42), (0.98, 1.1), (1.06, 1.16), (1.06, 1.42), (0.98, 1.5), (0.02, 1.5), (0.02, 0.05), (0.70, 0.05)], steel, (3.55, 0, AXIS), ALONG, 128)
turned(bar(0.68, 0.0, 0.06, 0.02), dark, (3.55, 0, AXIS), ALONG, 64)
sma((5.05, 0, AXIS), ALONG, 0.9)
cut_plate(rounded([(-0.85, -AXIS), (0.85, -AXIS), (0.7, -0.85), (-0.7, -0.85)], 0.1), [], 0.9, 0.05, gold, (4.33, 0, AXIS), ALONG)
for y in (-1.25, 1.25):
    bolt((4.33, y, 0), q=0.17)

# ---- front connector panel and the leads
cut_plate(rounded([(-0.35, 0), (5.6, 0), (5.6, 1.25), (-0.35, 1.25)], 0.2), [], 0.32, 0.05, gold, (0, -4.25, 0), OUT)
for x in (0.75, 2.45, 4.15):
    sma((x, -4.41, 0.63), OUT, 0.95)
for x in (-0.02, 1.6, 3.3, 5.05):
    bolt((x, -4.41, 0.63), OUT, 0.13)
for s, x in ((-1, -2.72), (1, 2.72)):
    y0 = -1.58
    post = (x - s * 0.1, -2.35, 0)
    if s > 0:
        turned(bar(0.16, 0, 0.5, 0.03), polished, post, UP, 40)
        wire(bend([(x, y0 + 0.02, AXIS - 0.35), (x, y0 - 0.25, AXIS - 1.0), (post[0], post[1] + 0.12, 1.0), (post[0], post[1], 0.45)]), 0.04, copper)

# ---- sand sweep, square to the camera
YAW = 27
s, c = math.sin(math.radians(YAW)), math.cos(math.radians(YAW))
prof = [(-60, 0.0), (16, 0.0)] + [(16 + 14 * math.sin(q), 14 - 14 * math.cos(q)) for q in np.linspace(0.05, math.pi / 2, 24)] + [(30, 70)]
v = [(c * e * 90 - s * a, s * e * 90 + c * a, z + FLOOR) for a, z in prof for e in (-1, 1)]
mesh_obj("sweep", v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)], C, sweep)

# ---- lights
softbox(sc, (-7, 6, 13), (0, 0, 2), 9, 1500, "#FFE6C8", 12)
key = softbox(sc, (-6, -13, 10), (0, 0, 2), 7, 900, "#FFE9D2", 5)
softbox(sc, (13, -3, 8), (1, 0, 2), 3, 500, "#FFD0A0", 9)
ld = bpy.data.lights.new("vapour", "POINT")
ld.color, ld.shadow_soft_size, ld.use_shadow = PINK, 0.8, True
gl = [link(bpy.data.objects.new("vapour", ld), C) for _ in range(3)]
for o, x in zip(gl, (-1.2, 0, 1.2)):
    o.location = (x, 0, AXIS)

# ---- camera
CELL = Vector((0, 0, AXIS))
FRONT = Vector((2.45, -5.3, 0.9))
cam = camera(sc, (10, -20, 12), CELL, fov=18, fstop=0.088, focus=CELL)


def place(f):
    """Slow glide round and push in; lens shift keeps the cell on the right, clear of the text."""
    yaw, el, dist, x, y = path({0: (34, 23, 32, 1440, 470), 220: (30.5, 22.5, 29.8, 1440, 495), 480: (27.5, 22, 28.2, 1442, 515), 759: (25, 21.5, 27.2, 1445, 525)}, f)
    yaw, el = math.radians(yaw), math.radians(el)
    cam.location = CELL + Vector((math.sin(yaw) * math.cos(el), -math.cos(yaw) * math.cos(el), math.sin(el))) * dist
    aim(cam, CELL)
    cam.data.shift_x, cam.data.shift_y = -(x - 960) / 1080, (y - 540) / 1080
    refocus(cam, path({0: FRONT, 80: FRONT, 205: (0, -0.95, AXIS), 759: (0, -0.95, AXIS)}, f))


def update(f):
    place(f)
    g = 1 + 0.05 * math.sin(TAU * f / 97) + 0.025 * math.sin(TAU * f / 41 + 1)
    GLOW.set(g)
    ld.energy = 16 * g
    # the microwave band hunts along the cavity in ever smaller swings, then holds on the centre
    k = 1 - smooth(f, 330, 560)
    BAND.set(1.4 * k * math.cos(TAU * (f - 330) / 120))
    LEVEL.set(smooth(f, 325, 375) * (0.75 + 0.25 * smooth(f, 530, 575)))


MARKS = {"cell": (0, 0, AXIS), "lamp": (-3.7, 0, AXIS), "cavity": (0.0, 1.2, AXIS + 2.0)}
if os.environ.get("TRACK"):
    tr = {k: [] for k in MARKS}
    for f in range(TOTAL):
        place(f)
        bpy.context.view_layer.update()
        for k, p in MARKS.items():
            q = world_to_camera_view(sc, cam, Vector(p))
            tr[k].append([round(q.x * 1920, 1), round((1 - q.y) * 1080, 1)])
    json.dump(tr, open(os.path.join(ROOT_, "../src/anchors/b.json"), "w"), separators=(",", ":"))
    print({k: (v[0], v[200], v[-1]) for k, v in tr.items()})
else:
    animate(update, TOTAL)
