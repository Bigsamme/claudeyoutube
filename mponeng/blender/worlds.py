"""Two worlds: Mars with a wedge cut away (rust crust, buried ice, rock mantle, warm core) 0-83, then the camera swings to
Europa (white ice, brown cracks), settled by 105. Hard sunlight, stars. EEVEE, no text. Env as kit.animate, plus TOTAL (default 215)."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../templates/blender"))
sys.path.insert(0, HERE_)
from kit import *
from common import *

N_ = TOTAL(215)
sc, C = setup("EEVEE", samples=20, look="AgX - Medium High Contrast", exposure=0.25)


def mixc(t, k, a, b, **kw):
    f = lambda c: c if isinstance(c, bpy.types.NodeSocket) else (*(lin(c) if isinstance(c, str) else c), 1)
    return t.n("ShaderNodeMix", {"Factor": k, "A": f(a), "B": f(b)}, data_type="RGBA", **kw).outputs["Result"]


def rng(t, x, a, b, c=0.0, d=1.0):
    return t.n("ShaderNodeMapRange", {0: x, 1: a, 2: b, 3: c, 4: d}).outputs[0]


t = NT(sc.world.node_tree)
dirv = t.n("ShaderNodeTexCoord").outputs["Generated"]
star = rng(t, t.n("ShaderNodeTexVoronoi", {"Vector": dirv, "Scale": 130.0}).outputs["Distance"], .09, 0)
star = t.math("MULTIPLY", t.math("POWER", star, 4.0), rng(t, t.n("ShaderNodeTexNoise", {"Vector": dirv, "Scale": 50.0}).outputs[0], .5, .68))
neb = rng(t, t.n("ShaderNodeTexNoise", {"Vector": dirv, "Scale": 1.8, "Detail": 5}).outputs[0], .45, .75)
cb = t.n("ShaderNodeBackground", {"Color": mixc(t, t.math("MULTIPLY", star, 4.0, clamp=True), mixc(t, neb, "#04060E", "#141B38"), (1, 1, 1)), "Strength": 1.0}).outputs[0]
am = t.n("ShaderNodeBackground", {"Color": (*lin("#3A4A78"), 1), "Strength": .12}).outputs[0]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: am, 2: cb}).outputs[0]})


def craters(t, p, scale, seedoff):
    q = t.n("ShaderNodeVectorMath", {0: p, 1: (seedoff, 1.3 * seedoff, .7)}, operation="ADD").outputs[0]
    v = t.n("ShaderNodeTexVoronoi", {"Vector": q, "Scale": scale, "Randomness": 1.0})
    d = v.outputs["Distance"]
    big = rng(t, t.n("ShaderNodeSeparateColor", {0: v.outputs["Color"]}).outputs[0], .55, .6)
    bowl = rng(t, d, .1, .3, -1.0, 0.0)
    rimh = t.math("MULTIPLY", rng(t, d, .24, .3), rng(t, d, .3, .42, 1.0, 0.0))
    return t.math("MULTIPLY", t.math("ADD", bowl, t.math("MULTIPLY", rimh, .9)), big)


# ---- Mars: sphere without the wedge that faces the camera
G0, G1 = math.radians(-100), math.radians(-28)
prof = [(math.cos(a), math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 120)]
v, f, ncut = revolve(prof, G1, G0 + TAU, 220)
f = f[:len(f) - ncut]
v = v * (1 + .004 * smooth_noise(v, 1, 5))[:, None]
mm, t = new_mat("mars")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
wp = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 2.0, "Detail": 3}).outputs["Color"], 1: (.5, .5, .5), 2: p}, operation="MULTIPLY_ADD").outputs[0]
n1 = t.n("ShaderNodeTexNoise", {"Vector": wp, "Scale": 1.7, "Detail": 9, "Roughness": .62}).outputs[0]
n2 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 9.0, "Detail": 8, "Roughness": .7}).outputs[0]
rp = t.n("ShaderNodeValToRGB", {0: t.math("ADD", t.math("MULTIPLY", n1, .75), t.math("MULTIPLY", n2, .25))})
e = rp.color_ramp.elements
for _ in range(3):
    e.new(.5)
for q, (x, c) in zip(e, [(.36, "#4A2416"), (.45, "#8C3F1E"), (.52, "#BF6231"), (.6, "#D9854A"), (.72, "#EDB47C")]):
    q.position, q.color = x, (*lin(c), 1)
c1, c2, c3 = craters(t, p, 3.2, 0.), craters(t, p, 7.5, 3.1), craters(t, p, 17.0, 7.7)
h = t.math("ADD", t.math("ADD", t.math("MULTIPLY", c1, 1.0), t.math("MULTIPLY", c2, .5)), t.math("ADD", t.math("MULTIPLY", c3, .22), t.math("MULTIPLY", n2, .5)))
lat = t.math("ADD", t.n("ShaderNodeSeparateXYZ", {0: p}).outputs[2], t.math("MULTIPLY", t.math("SUBTRACT", n2, .5), .12))
col = mixc(t, rng(t, lat, .9, .93), mixc(t, rng(t, c1, -1, 0, .45, 0), rp.outputs[0], "#5A2A18"), "#F6F4F0")
rim = t.math("POWER", t.n("ShaderNodeLayerWeight", {"Blend": .25}).outputs["Facing"], 3.5)
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .9, "Specular IOR Level": .2, "Normal": t.n("ShaderNodeBump", {"Height": h, "Strength": .9, "Distance": .035}).outputs[0],
    "Emission Color": (*lin("#FF9A66"), 1), "Emission Strength": t.math("MULTIPLY", rim, .5)})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
mars = link(bpy.data.objects.new("mars", None), C)
mesh_obj("mars_s", v, f, C, mm, parent=mars)
cut, t = new_mat("layers")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
rr = t.n("ShaderNodeVectorMath", {0: p}, operation="LENGTH").outputs["Value"]
nz = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 7.0, "Detail": 6}).outputs[0]
rj = t.math("ADD", rr, t.math("MULTIPLY", t.math("SUBTRACT", nz, .5), .035))
rp = t.n("ShaderNodeValToRGB", {0: rj})
e = rp.color_ramp.elements
for _ in range(7):
    e.new(.5)
for q, (x, c) in zip(e, [(0, "#FFD27A"), (.33, "#F29A3A"), (.36, "#7A2E16"), (.62, "#6A3320"), (.80, "#7D4A34"), (.835, "#8A5A44"), (.85, "#BFEFFF"), (.915, "#7FD0F0"), (.93, "#A8542C")]):
    q.position, q.color = x, (*lin(c), 1)
icem = t.math("MULTIPLY", rng(t, rj, .838, .85), rng(t, rj, .918, .93, 1.0, 0.0))
es = t.math("ADD", t.math("ADD", rng(t, rr, .0, .36, 1.1, .12), t.math("MULTIPLY", icem, .55)), .05)
mot = mixc(t, t.math("MULTIPLY", rng(t, nz, .4, .6), .3), rp.outputs[0], "#2A120A", blend_type="MIX")
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mot, "Roughness": t.math("SUBTRACT", .85, t.math("MULTIPLY", icem, .6)), "Emission Color": rp.outputs[0], "Emission Strength": es,
    "Normal": t.n("ShaderNodeBump", {"Height": nz, "Strength": .7, "Distance": .03}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
NS, NZ = 120, 240
for nm, phi in (("a", G0), ("b", G1)):
    S_, Z_ = np.meshgrid(np.linspace(0, 1, NS), np.linspace(-1, 1, NZ), indexing="ij")
    S_ = S_ * np.sqrt(np.clip(1 - Z_ ** 2, 0, 1))
    V = np.column_stack([S_.ravel() * math.cos(phi), S_.ravel() * math.sin(phi), Z_.ravel()])
    idx = np.arange(NS * NZ).reshape(NS, NZ)
    mesh_obj("cut_" + nm, V, np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4), C, cut, smooth=False, parent=mars)

# ---- Europa
EU = Vector((5.6, 3.4, .5))
sv, sf = ico(6)
em, t = new_mat("europa")
p = t.n("ShaderNodeTexCoord").outputs["Object"]
warp = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 1.6, "Detail": 4}).outputs["Color"], 1: (.55, .55, .55), 2: p}, operation="MULTIPLY_ADD").outputs[0]
ln = []
for sc_, wd, st in ((1.7, .016, (1, 1, .6)), (3.1, .02, (.6, 1.2, 1)), (6.5, .028, (1.3, .7, 1))):
    ed = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeMapping", {"Vector": warp, "Scale": st, "Rotation": (sc_, .4 * sc_, 0)}).outputs[0], "Scale": sc_}, feature="DISTANCE_TO_EDGE").outputs["Distance"]
    ln.append((rng(t, ed, 0, wd, 1, 0), rng(t, ed, 0, wd * 6, 1, 0)))
nz = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 2.4, "Detail": 8, "Roughness": .65}).outputs[0]
ice = mixc(t, rng(t, nz, .38, .62), "#B9CFDD", "#FBF8F0")
ice = mixc(t, t.math("MULTIPLY", rng(t, t.n("ShaderNodeTexNoise", {"Vector": warp, "Scale": 1.3, "Detail": 5}).outputs[0], .52, .66), .55), ice, "#B07A52")
halo = t.math("ADD", t.math("MULTIPLY", ln[0][1], .5), t.math("MULTIPLY", ln[1][1], .3), clamp=True)
core = t.math("MAXIMUM", t.math("MAXIMUM", ln[0][0], t.math("MULTIPLY", ln[1][0], .85)), t.math("MULTIPLY", ln[2][0], .5))
col = mixc(t, t.math("MULTIPLY", core, .9), mixc(t, t.math("MULTIPLY", halo, .6), ice, "#C08A5E"), "#6E3318")
rim = t.math("POWER", t.n("ShaderNodeLayerWeight", {"Blend": .25}).outputs["Facing"], 4.0)
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .45, "Specular IOR Level": .5, "Normal": t.n("ShaderNodeBump", {"Height": t.math("SUBTRACT", t.math("MULTIPLY", nz, .4), core), "Strength": .7, "Distance": .02}).outputs[0],
    "Emission Color": (*lin("#9CCBFF"), 1), "Emission Strength": t.math("MULTIPLY", rim, .5)})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
eu = mesh_obj("europa", sv, sf, C, em)
eu.location = EU

sun = bpy.data.lights.new("sun", "SUN")
sun.energy, sun.color, sun.angle = 4.4, lin("#FFF4E6"), math.radians(.6)
so = link(bpy.data.objects.new("sun", sun), C)
aim(so, (0, 0, 0))
so.rotation_euler = Vector((.62, .72, -.38)).to_track_quat("-Z", "Y").to_euler()  # from the upper left, behind the camera
cam = camera(sc, (0, -7, 0), (0, 0, 0), fov=40)
bloom(sc, threshold=1.0, size=6)
# planets sit above centre: aim below them so they land near screen y 800
A0, A1 = Vector((-.5, -6.6, .9)), Vector((.25, -6.0, .75))
B0, B1 = EU + Vector((-1.3, -6.2, .5)), EU + Vector((-.2, -5.7, .4))
LOW = Vector((0, 0, -.38))


def update(f):
    mars.rotation_euler = (math.radians(8), math.radians(14), math.radians(-14 + f * .16))
    eu.rotation_euler = (.2, .35, .9 + f * .003)
    k = float(ramp(f, 80, 106))
    a = A0.lerp(A1, min(f / 84, 1))
    b_ = B0.lerp(B1, float(ramp(f, 104, 214, linear)))
    cam.location = a.lerp(b_, k)
    aim(cam, (Vector((0, 0, 0)) + LOW).lerp(EU + LOW, k))


animate(update, N_)
