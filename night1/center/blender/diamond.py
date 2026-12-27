"""Rough eight-sided diamond, turning at screen (800, 470), about 520 px tall. From 200 the camera pushes in and a deep-blue
grain inside lights up (full by 260). Cycles, no text. Env as kit.animate, plus TOTAL (default 360)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "templates", "blender"))
from kit import *
from extras import *

N_ = TOTAL(360)
sc, C = setup("CYCLES", samples=64, look="AgX - Medium High Contrast", exposure=0.25, size=(1920, 1080))
sc.cycles.max_bounces, sc.cycles.transmission_bounces, sc.cycles.glossy_bounces, sc.cycles.transparent_max_bounces = 12, 12, 6, 8
sc.cycles.sample_clamp_indirect = 14
sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = True
sc.cycles.blur_glossy = 0
r = np.random.RandomState(11)
GLOW, ZOOM, READY = Clock(), Clock(), Clock()


def mixc(t, k, a, b, **p):
    f = lambda c: c if isinstance(c, bpy.types.NodeSocket) else (*(lin(c) if isinstance(c, str) else c), 1)
    return t.n("ShaderNodeMix", {"Factor": k, "A": f(a), "B": f(b)}, data_type="RGBA", **p).outputs["Result"]


def rng(t, x, a, b, c=0.0, d=1.0, smooth=False):
    return t.n("ShaderNodeMapRange", {0: x, 1: a, 2: b, 3: c, 4: d}, interpolation_type="SMOOTHSTEP" if smooth else "LINEAR").outputs[0]


# ---- world: what the camera sees is a soft icy studio with out-of-focus glints; what the stone sees is a set of softboxes and pin lights
t = NT(sc.world.node_tree)
d = t.n("ShaderNodeTexCoord").outputs["Generated"]
sp = t.n("ShaderNodeSeparateXYZ", {0: d})
nz = t.n("ShaderNodeTexNoise", {"Vector": d, "Scale": 2.2, "Detail": 3}).outputs[0]
up = t.math("ADD", sp.outputs[2], t.math("MULTIPLY", t.math("SUBTRACT", nz, .5), .35))
env = mixc(t, rng(t, up, -.7, .75), "#071C33", "#6FB4DA")


def lobe(dirn, inner, outer, power):
    q = np.array(dirn, float)
    q /= np.linalg.norm(q)
    dp = t.n("ShaderNodeVectorMath", {0: d, 1: tuple(q)}, operation="DOT_PRODUCT").outputs["Value"]
    return t.math("MULTIPLY", rng(t, dp, math.cos(math.radians(outer)), math.cos(math.radians(inner)), smooth=True), power)


big, pins = None, None
for q, i, o, p in [((-1, -.6, .9), 20, 27, 5.0), ((1, .25, .5), 13, 18, 5.5), ((.2, 1, .5), 16, 24, 2.6), ((.1, -.4, -1), 22, 32, 1.4), ((-.9, .7, -.2), 9, 14, 3.5), ((.7, -1, -.25), 8, 12, 3.0)]:
    v = lobe(q, i, o, p)
    big = v if big is None else t.math("ADD", big, v)
for k in range(34):
    v = lobe(r.normal(size=3), 1.3, 2.6, r.uniform(60, 170))
    pins = v if pins is None else t.math("ADD", pins, v)
stone = t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeBackground", {"Color": env, "Strength": .34}).outputs[0],
    1: t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeBackground", {"Color": (.86, .95, 1, 1), "Strength": big}).outputs[0], 1: t.n("ShaderNodeBackground", {"Color": (1, .97, .92, 1), "Strength": pins}).outputs[0]}).outputs[0]}).outputs[0]
win = t.n("ShaderNodeTexCoord").outputs["Window"]
wm = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeVectorMath", {0: win, 1: (.4167, .565, 0)}, operation="SUBTRACT").outputs[0], "Scale": (1.778, 1, 0)}).outputs[0]
rad = t.n("ShaderNodeVectorMath", {0: wm}, operation="LENGTH").outputs["Value"]
bnz = t.n("ShaderNodeTexNoise", {"Vector": wm, "Scale": 1.7, "Detail": 2}).outputs[0]
bg = mixc(t, rng(t, t.math("ADD", rad, t.math("MULTIPLY", t.math("SUBTRACT", bnz, .5), .7)), .05, 1.15, smooth=True), "#4C9CC6", "#061B33")
BACK = t.n("ShaderNodeTexImage", {"Vector": t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: win, 1: (.4167, .565, 0)}, operation="SUBTRACT").outputs[0], "Scale": ZOOM.of(t)}, operation="SCALE").outputs[0], 1: (.4167, .565, 0)}, operation="ADD").outputs[0]}, interpolation="Cubic", extension="EXTEND")
pool = rng(t, rad, .12, 1.2, .62, .16, smooth=True)
seen = t.n("ShaderNodeMixShader", {0: t.math("LESS_THAN", READY.of(t), .5), 1: t.n("ShaderNodeBackground", {"Color": BACK.outputs[0], "Strength": pool}).outputs[0], 2: t.n("ShaderNodeBackground", {"Color": bg, "Strength": .3}).outputs[0]}).outputs[0]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: stone, 2: seen}).outputs[0]})

# ---- the crystal: eight planes with softened, terraced edges and little triangular etch pits (trigons)
V, F_ = ico(8)
s3 = 1 / math.sqrt(3)
Nn = np.array([(a, b, c) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], float) * s3
off = s3 * r.uniform(.94, 1.05, 8)
dp = V @ Nn.T / off
K = 34.0
m_ = dp.max(1)
sm = m_ + np.log(np.exp(K * (dp - m_[:, None])).sum(1)) / K
R_ = 1 / sm
cube = np.abs(V).max(1)
R_ = np.minimum(R_, .955 / cube ** 1.0 * (1 + .0 * cube))  # tips worn off a little
P = V * R_[:, None]
fi = dp.argmax(1)
h = np.zeros(len(P))
for i in range(8):
    s = np.where(fi == i)[0]
    n_ = Nn[i]
    e = np.array([np.eye(3)[k] * np.sign(n_[k]) for k in range(3)])
    e = e - (e @ n_)[:, None] * n_
    e /= np.linalg.norm(e, axis=1)[:, None]
    q = P[s] @ e.T  # triangular coordinates: the face corners lie at large q
    edge = (-q).max(1)  # distance towards the nearest edge, in-plane (0.41 at the edge)
    w = .012 * smooth_noise(P[s], 20 + i, 9) + .006 * smooth_noise(P[s], 40 + i, 25)
    g = np.zeros(len(s))
    for lv, dpth in ((.27, .006), (.315, .008), (.35, .010), (.378, .012)):
        lv = lv + r.uniform(-.02, .012)
        g -= dpth * clamp01((edge + w - lv) / .012)
    for _ in range(9):
        a, b = r.uniform(-.24, .24, 2)
        c = e[0] * a + np.cross(n_, e[0]) * b
        sz = r.uniform(.02, .075) * (1 if r.rand() < .8 else 1.5)
        td = ((P[s] - n_ * (P[s] @ n_)[:, None] - c) @ e.T).max(1)
        g -= sz * .16 * clamp01((sz - td) / (sz * .55))
    h[s] = g
h += .0035 * smooth_noise(P, 3, 5)
P = P + V * h[:, None]
P *= np.array((1.0, .95, 1.06))
gm, t = new_mat("diamond")
pos = t.n("ShaderNodeTexCoord").outputs["Object"]
fine = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 26.0, "Detail": 3}).outputs[0]
bmp = t.n("ShaderNodeBump", {"Height": fine, "Strength": .035, "Distance": .02}).outputs[0]
parts = [t.n("ShaderNodeBsdfGlass", {"Color": c, "Roughness": 0.0, "IOR": i, "Normal": bmp}).outputs[0] for c, i in (((.985, 0, 0, 1), 2.33), ((0, .992, 0, 1), 2.42), ((0, 0, 1.0, 1), 2.53))]
glass = t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeAddShader", {0: parts[0], 1: parts[1]}).outputs[0], 1: parts[2]}).outputs[0]
# a calm window over the grain, so it stays readable at the same place while the stone turns
cw = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexCoord").outputs["Window"], 1: (.4167, .565, 0)}, operation="SUBTRACT").outputs[0], "Scale": (1.778, 1, 0)}).outputs[0]
wr = t.math("DIVIDE", t.n("ShaderNodeVectorMath", {0: cw}, operation="LENGTH").outputs["Value"], ZOOM.of(t))
lp = t.n("ShaderNodeLightPath")
see = t.math("MULTIPLY", t.math("MULTIPLY", t.math("LESS_THAN", lp.outputs["Transmission Depth"], .5), t.math("LESS_THAN", lp.outputs["Glossy Depth"], .5)), t.math("MULTIPLY", rng(t, wr, .085, .03, smooth=True), t.math("MULTIPLY", GLOW.of(t), .9)))
halo = t.math("MULTIPLY", t.math("MULTIPLY", t.math("POWER", rng(t, wr, .19, .0), 3.0), GLOW.of(t)), t.math("MULTIPLY", lp.outputs["Is Camera Ray"], .2))
t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeMixShader", {0: see, 1: glass, 2: t.n("ShaderNodeBsdfTransparent", {"Color": (.55, .7, 1, 1)}).outputs[0]}).outputs[0],
    1: t.n("ShaderNodeEmission", {"Color": (.02, .12, 1, 1), "Strength": halo}).outputs[0]}).outputs[0]})
gem = mesh_obj("gem", P, F_, C, gm)

# ---- the grain: a tiny faceted deep-blue crystal at the centre, with a soft halo
gv, gf = ico(2)
gv = gv * (1 + .22 * smooth_noise(gv, 5, 3))[:, None] * np.array((.066, .052, .082))
m, t = new_mat("grain")
fc = t.n("ShaderNodeLayerWeight", {"Blend": .4}).outputs["Facing"]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#0A2BC8"), 1), "Roughness": .15}).outputs[0],
    1: t.n("ShaderNodeEmission", {"Color": mixc(t, fc, "#2468FF", "#0010F0"), "Strength": t.math("MULTIPLY", GLOW.of(t), 1.0)}).outputs[0]}).outputs[0]})
grain = mesh_obj("grain", gv, gf, C, m, smooth=False)

# ---- the studio behind: a dark geode wall of ice-blue crystals, far out of focus, with pin glints that turn into soft discs
cm, t = new_mat("ice")
pz = t.n("ShaderNodeNewGeometry").outputs["Position"]
nz = t.n("ShaderNodeTexNoise", {"Vector": pz, "Scale": .8, "Detail": 3}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, rng(t, nz, .35, .65), "#0A3358", "#5FA9D0"), "Roughness": .16, "Specular IOR Level": .9, "Emission Color": (*lin("#1E6E9E"), 1), "Emission Strength": .03}).outputs[0]})
par = []
for k in range(330):
    a, q = r.uniform(0, TAU), r.uniform(0, 1) ** .5
    c = np.array((2.1 + 9.5 * q * math.cos(a), 9 + 3.5 * (1 - q) + r.uniform(-1, 1), -.3 + 5.6 * q * math.sin(a)))
    ax = np.array((-math.cos(a) * q * .8, -1.0, -math.sin(a) * q * .8)) + r.normal(0, .35, 3)
    ax /= np.linalg.norm(ax)
    e1 = np.cross(ax, (0, 0, 1)); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    w, ln = r.uniform(.18, .55), r.uniform(1.0, 3.2)
    rot = r.uniform(0, 1)
    ringp = lambda z, k_: np.array([c + ax * z + k_ * w * (math.cos(TAU * (j + rot) / 6) * e1 + math.sin(TAU * (j + rot) / 6) * e2) for j in range(6)])
    par.append(loft([ringp(-1.5, 1), ringp(ln, .96), ringp(ln + w * 1.1, .12)]))
wall = mesh_obj("wall", *merge(par), C, cm, smooth=False)
em, t = new_mat("glint")
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (.6, .88, 1, 1), "Strength": 7.0}).outputs[0]})
iv, ifc = ico(1)
gp = [(r.uniform(-7, 11), r.uniform(5.5, 7.5), r.uniform(-4.5, 4.5)) for _ in range(46)]
dots = mesh_obj("glints", *merge([(iv * r.uniform(.012, .03) + np.array(p), ifc) for p in gp]), C, em)
dots.visible_diffuse = dots.visible_shadow = False
softbox(sc, (-7, 1, 6), (1, 10, 0), 4, 330, "#BFE8FF")
softbox(sc, (11, 3, -3), (4, 10, 0), 3, 190, "#2F8CE0")

FOV = 24.0
FP = 540 / math.tan(math.radians(FOV / 2))
D0 = FP / 268  # px per unit at the stone
cam = camera(sc, (0, -D0, 0), (0, 0, 0), fov=FOV, shift=((960 - 800) / 1080, (470 - 540) / 1080))
cam.data.clip_start = .01
cam.data.dof.aperture_blades = 0
bloom(sc, threshold=1.6, size=5)
# star glints on the brightest sparkles
ng = sc.compositing_node_group
gl = [n for n in ng.nodes if n.bl_idname == "CompositorNodeGlare"][0]
out = [n for n in ng.nodes if n.bl_idname == "NodeGroupOutput"][0]
st = ng.nodes.new("CompositorNodeGlare")
for k, v in (("Type", "Streaks"), ("Quality", "High"), ("Threshold", 3.0), ("Strength", .3), ("Streaks", 4), ("Streaks Angle", math.radians(45)), ("Iterations", 3), ("Fade", .86), ("Color Modulation", .1)):
    st.inputs[k].default_value = v
ng.links.new(gl.outputs[0], st.inputs[0])
ng.links.new(st.outputs[0], out.inputs[0])
gl.inputs["Strength"].default_value = .35
from mathutils import Euler

# The far-out-of-focus geode never changes, so it is rendered once, clean, and then shown as a backdrop that grows slowly.
bgf = os.path.join(os.environ["OUT"], "backdrop.exr")
os.makedirs(os.environ["OUT"], exist_ok=True)
ims = sc.render.image_settings
if not os.path.exists(bgf):
    gem.hide_render = grain.hide_render = True
    cam.data.dof.use_dof, cam.data.dof.focus_distance, cam.data.dof.aperture_fstop = True, D0 - .6, .075
    keep = sc.cycles.samples, sc.render.resolution_percentage, sc.compositing_node_group, sc.view_settings.view_transform, sc.view_settings.exposure
    sc.cycles.samples, sc.render.resolution_percentage, sc.compositing_node_group = 400, 50, None
    ims.file_format, sc.render.filepath = "OPEN_EXR", bgf[:-4] + "_part.exr"
    bpy.ops.render.render(write_still=True)
    os.replace(sc.render.filepath, bgf)
    sc.cycles.samples, sc.render.resolution_percentage, sc.compositing_node_group = keep[:3]
    ims.file_format = "PNG"
    gem.hide_render = grain.hide_render = False
cam.data.dof.use_dof = False
for o in [wall, dots] + [o for o in sc.objects if o.type == "LIGHT"]:
    o.hide_render = True
READY.set(1.0)
BACK.image = bpy.data.images.load(bgf)


def update(f):
    z = path({200: 1.0, 360: 1.8}, f)
    cam.location = (0, -D0 / z, 0)
    ZOOM.nodes[0].outputs[0].default_value = z ** -.35  # backdrop drifts closer more slowly than the stone
    ZOOM.nodes[1].outputs[0].default_value = z
    a = .5 + f * .0155
    gem.rotation_euler = Euler((math.radians(9) + .03 * math.sin(f / 50), math.radians(-7), a))
    grain.rotation_euler = (.4, .3, -a * 1.5)
    g = float(ramp(f, 205, 258)) * (1 + .08 * math.sin((f - 258) / 9) * (f > 258))
    GLOW.set(g)
    grain.scale = [max(.35, min(1, .35 + .65 * g))] * 3


animate(update, N_)
