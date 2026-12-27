"""Kola earth: Earth with a quarter wedge cut away (crust, mantle, outer core, inner core) on dark navy space.
Slow orbit, then in the last third a push toward the crust at the wedge edge so its thinness reads. EEVEE. No text.
Env as kit.animate, plus TOTAL (frames, default 586). Writes kola/blender/earth_marker.json: screen px of the
borehole marker point (empty "borehole_marker") on every frame, and prints it for the last frame."""
import json, os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../templates/blender"))
sys.path.insert(0, HERE_)
from kit import *
from common import *
from bpy_extras.object_utils import world_to_camera_view

N_ = TOTAL(586)
sc, C = setup("EEVEE", samples=24, look="AgX - Medium High Contrast", exposure=0.1)
# real radii / 6371 km: mantle top ~0.995 (crust stylised a bit thicker than true 0.5% so it shows at all), outer core 0.546, inner core 0.192
R_CRUST, R_CMB, R_ICB = 0.991, 0.546, 0.192
G0, G1 = math.radians(-135), math.radians(-45)  # the wedge removed faces the camera (-y)

# ---- space: dark navy with faint stars
t = NT(sc.world.node_tree)
dirv = t.n("ShaderNodeTexCoord").outputs["Generated"]
star = t.n("ShaderNodeMapRange", {0: t.n("ShaderNodeTexVoronoi", {"Vector": dirv, "Scale": 180.0}).outputs["Distance"], 1: 0.06, 2: 0.0, 3: 0.0, 4: 1.0}).outputs[0]
star = t.math("MULTIPLY", t.math("POWER", star, 6.0), t.n("ShaderNodeMapRange", {0: t.n("ShaderNodeTexNoise", {"Vector": dirv, "Scale": 60.0}).outputs[0], 1: 0.55, 2: 0.7}).outputs[0])
bg = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", star, 3.0), "A": (*lin("#0B1430"), 1), "B": (0.9, 0.93, 1.0, 1)}, data_type="RGBA").outputs["Result"]
cam_bg = t.n("ShaderNodeBackground", {"Color": bg, "Strength": 1.0}).outputs[0]
amb = t.n("ShaderNodeBackground", {"Color": (*lin("#2A3A66"), 1), "Strength": 0.25}).outputs[0]
t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: amb, 2: cam_bg}).outputs[0]})

# ---- surface shell: a sphere with the wedge missing
prof = [(math.cos(a), math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 96)]
v, f, ncut = revolve(prof, G1, G0 + TAU, 200)
f = f[:len(f) - ncut]  # drop the end caps: the cut faces are drawn separately
surf, t = new_mat("surface")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
sp = t.n("ShaderNodeSeparateXYZ", {0: pos})
cont = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.6, "Detail": 5, "Roughness": 0.55}).outputs[0]
land = t.n("ShaderNodeMapRange", {0: cont, 1: 0.53, 2: 0.545}).outputs[0]
lcol = t.n("ShaderNodeMix", {"Factor": t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 5.0, "Detail": 4}).outputs[0], "A": (*lin("#4E7A3A"), 1), "B": (*lin("#A08A5A"), 1)}, data_type="RGBA").outputs["Result"]
ocol = t.n("ShaderNodeMix", {"Factor": t.n("ShaderNodeMapRange", {0: cont, 1: 0.35, 2: 0.53}).outputs[0], "A": (*lin("#0E3A78"), 1), "B": (*lin("#1E6AA8"), 1)}, data_type="RGBA").outputs["Result"]
col = t.n("ShaderNodeMix", {"Factor": land, "A": ocol, "B": lcol}, data_type="RGBA").outputs["Result"]
ice = t.n("ShaderNodeMapRange", {0: t.math("ABSOLUTE", sp.outputs[2]), 1: 0.86, 2: 0.9}).outputs[0]
col = t.n("ShaderNodeMix", {"Factor": ice, "A": col, "B": (0.92, 0.95, 1.0, 1)}, data_type="RGBA").outputs["Result"]
cloud = t.n("ShaderNodeMapRange", {0: t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": pos, "Scale": (1, 1, 2.2)}).outputs[0], "Scale": 3.0, "Detail": 4}).outputs[0], 1: 0.56, 2: 0.68, 3: 0.0, 4: 0.75}).outputs[0]
col = t.n("ShaderNodeMix", {"Factor": cloud, "A": col, "B": (0.95, 0.96, 1.0, 1)}, data_type="RGBA").outputs["Result"]
rim = t.math("POWER", t.n("ShaderNodeLayerWeight", {"Blend": 0.3}).outputs["Facing"], 3.0)
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": t.n("ShaderNodeMapRange", {0: land, 3: 0.25, 4: 0.85}).outputs[0],
                                     "Emission Color": (*lin("#6FA8FF"), 1), "Emission Strength": t.math("MULTIPLY", rim, 1.2)})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
mesh_obj("earth", v, f, C, surf)

# ---- the two cut faces, coloured by radius
cut, t = new_mat("layers")
pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
rr = t.n("ShaderNodeVectorMath", {0: pos}, operation="LENGTH").outputs["Value"]
nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 9.0, "Detail": 5}).outputs[0]
rj = t.math("ADD", rr, t.math("MULTIPLY", t.math("SUBTRACT", nz, 0.5), 0.012))  # slightly ragged boundaries
ramp = t.n("ShaderNodeValToRGB", {0: rj})
e = ramp.color_ramp.elements
for _ in range(8):
    e.new(0.5)
stops = [(0.0, "#FFF4C0"), (R_ICB - 0.004, "#FFE48A"), (R_ICB + 0.004, "#FFA41E"), (R_CMB - 0.01, "#E8800E"), (R_CMB + 0.004, "#A8240E"),
         (0.80, "#B83414"), (R_CRUST - 0.004, "#7A1E0E"), (R_CRUST + 0.001, "#B9A88E"), (1.0, "#8F8270")]
for q, (p, c) in zip(e, stops):
    q.position, q.color = p, (*lin(c), 1)
glow = t.n("ShaderNodeMapRange", {0: rr, 1: 0.0, 2: R_CRUST, 3: 1.1, 4: 0.35}).outputs[0]
crust = t.n("ShaderNodeMapRange", {0: rr, 1: R_CRUST - 0.0005, 2: R_CRUST + 0.0015}).outputs[0]
es = t.math("MULTIPLY", glow, t.math("SUBTRACT", 1.0, crust))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": ramp.outputs[0], "Roughness": 0.7, "Emission Color": ramp.outputs[0], "Emission Strength": es,
                                     "Normal": t.n("ShaderNodeBump", {"Height": nz, "Strength": 0.15, "Distance": 0.01}).outputs[0]})
t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
NS, NZ = 140, 280
ss = np.linspace(0, 1, NS)
for nm, phi in (("cut_a", G0), ("cut_b", G1)):
    zz = np.linspace(-1, 1, NZ)
    S_, Z_ = np.meshgrid(ss, zz, indexing="ij")
    lim = np.sqrt(np.clip(1 - Z_ ** 2, 0, 1))
    S_ = S_ * lim  # squeeze each row inside the circle
    V = np.column_stack([S_.ravel() * math.cos(phi), S_.ravel() * math.sin(phi), Z_.ravel()])
    idx = np.arange(NS * NZ).reshape(NS, NZ)
    F = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
    mesh_obj(nm, V, F, C, cut, smooth=False)

sun = bpy.data.lights.new("sun", "SUN")
sun.energy, sun.color, sun.angle = 3.2, lin("#FFF2E0"), math.radians(2)
link(bpy.data.objects.new("sun", sun), C).rotation_euler = (math.radians(62), 0, math.radians(-38))
fill = softbox(sc, (-4, -3, 2), (0, 0, 0), 4, 120, "#8FB0FF")

# the point the camera pushes toward: the crust edge on cut_b, 18 degrees north
LAT = math.radians(18)
P = Vector((math.cos(G1) * math.cos(LAT), math.sin(G1) * math.cos(LAT), math.sin(LAT)))
mk = link(bpy.data.objects.new("borehole_marker", None), C)
mk.location = P
mk.empty_display_size = 0.02


def sph(az, el, d):
    az, el = math.radians(az), math.radians(el)
    return (math.cos(az) * math.cos(el) * d, math.sin(az) * math.cos(el) * d, math.sin(el) * d)


view_dir = Vector((-0.35, -1.0, 0.25)).normalized()  # seen from inside the gap, a little left and above
END = P + view_dir * 0.62 + Vector((0, 0, 0))
cam = camera(sc, sph(-58, 20, 7.8), (0, 0, 0), fov=34)
cam.data.clip_start = 0.005
bloom(sc, threshold=1.0, size=6)


def pose(f):
    k = f / max(N_ - 1, 1)
    cam.location = Vector(path({0: sph(-58, 20, 7.8), 0.66: sph(-92, 15, 5.6), 1: tuple(END)}, k))
    aim(cam, Vector(path({0: (0, 0, 0.05), 0.66: (0.1, -0.1, 0.1), 1: tuple(P + Vector((0.0, 0.0, -0.03)))}, k)))
    cam.data.angle_y = math.radians(path({0: 34, 0.66: 34, 1: 38}, k))
    cam.data.shift_y = path({0: -0.07, 0.66: -0.07, 1: -0.02}, k)


def scr(p):
    bpy.context.view_layer.update()
    q = world_to_camera_view(sc, cam, Vector(p))
    return [round(q.x * W, 1), round((1 - q.y) * H, 1)]


track = []
for fr in range(N_):
    pose(fr)
    track.append(scr(P))
json.dump({"point": "crust edge borehole marker", "px": track, "size": [W, H]}, open(os.path.join(HERE_, "earth_marker.json"), "w"))
print("MARKER last frame px", track[-1], "first", track[0], flush=True)

animate(pose, N_)
