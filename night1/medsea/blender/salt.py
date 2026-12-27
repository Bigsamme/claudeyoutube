"""The last blue water sinks away and cubes of salt grow and knit into a white floor. 90 frames: water gone by about 40, crystals closed by about 66."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from medlib import *
N = TOTAL(90)
FOG, FK = "#F3E3CC", 170.0
sc, C = setup("EEVEE", samples=int(os.environ.get("SPP", 24)), look=None, size=(1080, 1920))
sc.eevee.use_raytracing = False
T, LV = Clock(), Clock()
r = np.random.RandomState(8)
gr = lambda x, y: .30 * (fbm(x * .22 + 9, y * .22 + 9, 3, 4) - .5) * 2 + .05 * (fbm(x * 1.5 + 9, y * 1.5 + 9, 9, 4) - .5)
nx, ny = 380, 420
X, Y = np.meshgrid(np.linspace(-14, 14, nx), np.linspace(-6, 36, ny))
m, t = new_mat("bed")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
vo = t.n("ShaderNodeTexVoronoi", {"Vector": pos, "Scale": .8}, feature="DISTANCE_TO_EDGE").outputs[0]
nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 3.0, "Detail": 7}).outputs[0]
col = mixc(t, nz, "#C99A62", "#EBCB98")
col = mixc(t, rng(t, vo, .05, .0), col, "#7E5533")
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .8, "Normal": t.n("ShaderNodeBump", {"Height": rng(t, vo, 0, .08), "Strength": .7, "Distance": .1}).outputs[0]}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: fog(t, b, lin(FOG), FK)})
fast_mesh("bed", np.column_stack([X.ravel(), Y.ravel(), gr(X, Y).ravel()]), nx, ny, C, m)
# salt cubes: one mesh, 24 corner points each (flat faces), scaled in numpy
NC = 5200
y = -4.6 + 34 * r.rand(NC) ** 1.7
x = r.uniform(-1, 1, NC) * (3.2 + .36 * (y + 5))
big = r.rand(NC)
sz = (.10 + .34 * big ** 3.2) * (1 + .035 * (y + 4))
z = gr(x, y)
grow0 = 12 + 30 * fbm(x * .5 + 20, y * .5 + 20, 19, 3) + 18 * r.rand(NC)
q = np.array([(a, b_, c) for a in (-1, 1) for b_ in (-1, 1) for c in (-1, 1)], float)
faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
corner = np.array([q[i] for f_ in faces for i in f_])          # 24, 3
yaw, tx, ty = r.uniform(0, TAU, NC), r.normal(0, .11, NC), r.normal(0, .11, NC)
cy, sy = np.cos(yaw), np.sin(yaw)
R_ = np.zeros((NC, 3, 3)); R_[:, 0, 0], R_[:, 0, 1], R_[:, 1, 0], R_[:, 1, 1], R_[:, 2, 2] = cy, -sy, sy, cy, 1
R_[:, 2, 0], R_[:, 2, 1] = tx, ty
R_[:, 0, 2], R_[:, 1, 2] = -(cy * tx + -sy * ty), -(sy * tx + cy * ty)
loc = np.einsum("nij,kj->nki", R_, corner)                      # NC, 24, 3
m, t = new_mat("salt")
fu = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeAttribute", attribute_name="fuv").outputs["Vector"]}).outputs
ed = t.math("MAXIMUM", t.math("ABSOLUTE", fu[0]), t.math("ABSOLUTE", fu[1]))
g = t.n("ShaderNodeNewGeometry")
step = t.math("PINGPONG", t.math("MULTIPLY", ed, 3.0), .5)     # hopper steps on each face
col = mixc(t, rng(t, ed, .55, 1.0), "#CFE8EF", "#FFFFFF")
col = mixc(t, t.math("MULTIPLY", t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeAttribute", attribute_name="fuv").outputs["Vector"]}).outputs[2], .4), col, "#FFE6D2")
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .3, "Specular IOR Level": .4, "Emission Color": col, "Emission Strength": .08,
                                     "Normal": t.n("ShaderNodeBump", {"Height": step, "Strength": .3, "Distance": .03}).outputs[0]}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: fog(t, b, lin(FOG), FK)})
me = bpy.data.meshes.new("cubes")
nv = NC * 24
me.vertices.add(nv); me.loops.add(nv); me.loops.foreach_set("vertex_index", np.arange(nv, dtype=np.int32))
me.polygons.add(NC * 6); me.polygons.foreach_set("loop_start", np.arange(0, nv, 4, dtype=np.int32))
me.update(calc_edges=True); me.materials.append(m)
fuv = np.tile(np.array([(-1, -1), (-1, 1), (1, 1), (1, -1)] * 6, float), (NC, 1))
me.attributes.new("fuv", "FLOAT_VECTOR", "POINT").data.foreach_set("vector", np.column_stack([fuv, np.repeat(r.rand(NC), 24)]).astype(np.float32).ravel())
link(bpy.data.objects.new("cubes", me), C)
# water skin
m, t = new_mat("water", blended=True)
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
bz = t.n("ShaderNodeAttribute", attribute_name="bed").outputs["Fac"]
d = t.math("SUBTRACT", LV.of(t), bz)
w = t.n("ShaderNodeTexNoise", {"Vector": pos, "W": T.of(t), "Scale": 1.6, "Detail": 4}, noise_dimensions="4D").outputs[0]
col = mixc(t, rng(t, d, 0, .55), "#6FE3DA", "#0A7FB4")
col = mixc(t, rng(t, d, .05, .0), col, "#FFFFFF")
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .06, "IOR": 1.33, "Emission Color": col, "Emission Strength": .2, "Normal": t.n("ShaderNodeBump", {"Height": w, "Strength": .35, "Distance": .12}).outputs[0]}).outputs[0]
al = t.math("MULTIPLY", rng(t, d, 0, .03), rng(t, d, 0, .5, .5, .97))
t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: al, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: fog(t, b, lin(FOG), FK)}).outputs[0]})
wat = fast_mesh("water", np.column_stack([X.ravel(), Y.ravel(), np.zeros(nx * ny)]), nx, ny, C, m)
wat.data.attributes.new("bed", "FLOAT", "POINT").data.foreach_set("value", gr(X, Y).astype(np.float32).ravel())
wat.visible_shadow = False
sunlight(C, (-.55, .55, .5), 3.1, "#FFEDD0", 1.2)
ambient(sc, "#CFE3F2", .55, [(0, "#FFF0D8"), (.1, "#CDE6F2"), (.4, "#6FB7E6")])
cam = camera(sc, (0, -6, 4), (0, 4, 0), fov=52)
bloom(sc, 1.8, 4)


def update(f):
    T.set(f / 30)
    lv = path({0: .42, 44: -.36, 90: -.6}, f); LV.set(lv); wat.location = (0, 0, lv)
    a = np.clip((f - grow0) / 24, 0, 1)
    s = sz * (1 - (1 - a) ** 3) * (1 + .12 * np.sin(np.pi * a))
    V = loc * s[:, None, None]
    V += np.column_stack([x, y, z + s * .45])[:, None]
    me.vertices.foreach_set("co", V.astype(np.float32).ravel()); me.update()
    k = f / 89
    pose(cam, (.5 - 1.0 * k, -7.0 + 2.2 * k, 3.7 - .5 * k), (0, 3.4 + 1.2 * k, -.2), 54, roll=2 - 3 * k)


animate(update, N)
