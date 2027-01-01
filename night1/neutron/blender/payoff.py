"""The city of the first picture without the star. A gold ring on a ledge; the camera goes through it, and the star hangs there again: the first picture."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from citylib import *
H = HOLDS["star_over_city"]; a, e = math.radians(AZ), math.radians(UP); back = np.array((math.cos(e) * math.sin(a), -math.cos(e) * math.cos(a), math.sin(e))); right = np.array((math.cos(a), math.sin(a), 0)); up = np.cross(back, right); eye = H.look + back * DIST
G = eye + back * 1.0; RR = .56                                      # the ring stands just behind the place from which the first picture is seen
act = Act("night1/neutron", "payoff", {"star_over_city": H, "gold_ring": Hold(G, 3.1, az=AZ, up=UP, fov=FOV), "empty_sky": Hold.seen(eye + back * 6 + up * 2.6, H.look + (0, 0, 9), fov=FOV), "gold_cloud": Hold.seen(eye - back * 20 + up * 1.0, H.look + (0, 0, 2), fov=FOV)})
c = City()
m, t = new_mat("gold"); co = t.n("ShaderNodeTexCoord").outputs["Object"]; b = t.n("ShaderNodeBump", {"Height": t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 34.0, "Detail": 6.0}).outputs[0], "Strength": .05, "Distance": .01})
t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#FFB938"), 1), "Metallic": 1.0, "Roughness": .17, "Normal": b.outputs[0], "Emission Color": (*lin("#FF9A1E"), 1), "Emission Strength": .045}).outputs[0]})
# a plain band: rounded outside, flat inside
q = np.linspace(0, TAU, 33)[:-1]; prof = [(RR + .036 * math.copysign(abs(math.cos(x)) ** .8, math.cos(x)) * (1.25 if math.cos(x) > 0 else .7), .105 * math.copysign(abs(math.sin(x)) ** .55, math.sin(x))) for x in q]
v, f, _ = revolve(prof, n=220); B = np.stack([right, up, back], 1); hub = link(bpy.data.objects.new("hub", None), c.C); hub.location = G.tolist()
from mathutils import Matrix
hub.rotation_mode = "QUATERNION"; hub.rotation_quaternion = Matrix(B.tolist()).to_quaternion(); ring_ = mesh_obj("ring", v, f, c.C, m, parent=hub)
from extras import box
s_, u = new_mat("stone"); n_ = u.n("ShaderNodeTexNoise", {"Vector": u.n("ShaderNodeTexCoord").outputs["Object"], "Scale": 14.0, "Detail": 9.0}).outputs[0]
u.n("ShaderNodeOutputMaterial", {"Surface": u.n("ShaderNodeBsdfPrincipled", {"Base Color": (.035, .04, .055, 1), "Roughness": u.math("ADD", .12, u.math("MULTIPLY", n_, .3)), "Normal": u.n("ShaderNodeBump", {"Height": n_, "Strength": .15, "Distance": .02}).outputs[0]}).outputs[0]})
bv, bf = box((0, -RR - .045 - .16, 1.9), (12, .32, 5.0)); mesh_obj("ledge", bv, bf, c.C, s_, smooth=False, parent=hub)
def area(p, size, watts, col):
    L = bpy.data.lights.new("a", "AREA"); L.energy, L.size, L.color = watts, size, lin(col); o = link(bpy.data.objects.new("a", L), c.C); o.parent = hub; o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat("-Z", "Y").to_euler(); return o
warm = area((-2.2, 1.6, 1.4), .9, 60, "#FFD9A0"); cold = area((2.4, .9, .9), .6, 34, "#9CC6FF"); area((0, 2.4, -.9), 1.2, 40, "#FFE6C0")
bt = [x for x in __import__("json").load(open(os.path.join(F, "src/storyboard.json")))["beats"] if x["scene"] == "payoff"]; t0, last = bt[0]["from"], bt[-1]["from"]


def update(f):
    on = ramp(f, last - t0 - 4, last - t0 + 16); c.put(STAR, on, f * .0012); ring_.rotation_euler = (0, .22 * math.sin(f * .045) * (1 - on), 0); warm.location.x = -2.2 + 3.0 * math.sin(f * .05); warm.rotation_euler = (-warm.location).to_track_quat("-Z", "Y").to_euler()


act.animate(c.cam, update)
