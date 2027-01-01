"""The Earth meets a neutron star 1.4 times as heavy as the Sun. One unit = one Earth radius; the Moon's path is at its true distance (60), the star outside it. The Earth, the Moon and the star are drawn larger while the camera is far away.
The side towards us wears NASA's real picture of the globe. The break-up is a drawn idea of what tides do: a long egg, cracks, two streams."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from citylib import *
sc, C = setup("EEVEE", samples=32, exposure=.2); bloom(sc, 1.1, 7)
bt = [x for x in json.load(open(os.path.join(F, "src/storyboard.json")))["beats"] if x["scene"] == "tear"]; T0 = bt[0]["from"]; B0 = [x["from"] - T0 for x in bt] + [bt[-1]["to"] - T0]
act = Act("night1/neutron", "tear", {"towers_below": Hold((0, 0, .35), 1.5, az=-6, up=8, fov=42), "whole_earth": Hold((0, 0, .55), 5.2, az=-4, up=8, fov=42), "moon_path": Hold((0, 0, 32), 400, az=0, up=26, fov=42), "near_side": Hold((0, 0, .75), 6.4, az=8, up=7, fov=42), "breaking_earth": Hold((0, 0, .8), 5.6, az=14, up=7, fov=42)})
W_ = sc.world.node_tree; T = NT(W_); st = T.n("ShaderNodeTexVoronoi", {"Vector": T.n("ShaderNodeTexCoord").outputs["Generated"], "Scale": 110.0}); mw = T.n("ShaderNodeTexNoise", {"Vector": T.n("ShaderNodeTexCoord").outputs["Generated"], "Scale": 2.2, "Detail": 8.0}).outputs[0]
k = T.math("MULTIPLY", T.math("LESS_THAN", st.outputs["Distance"], .05), T.math("POWER", T.n("ShaderNodeSeparateColor", {0: st.outputs["Color"]}).outputs[0], 4.0)); haze = T.n("ShaderNodeValToRGB", {0: mw}); e = haze.color_ramp.elements; e[0].position, e[0].color = .45, (.0012, .002, .006, 1); e[1].position, e[1].color = .8, (.012, .016, .045, 1)
T.n("ShaderNodeOutputWorld", {"Surface": T.n("ShaderNodeAddShader", {0: T.n("ShaderNodeBackground", {"Color": haze.outputs[0]}).outputs[0], 1: T.n("ShaderNodeBackground", {"Color": (.85, .92, 1, 1), "Strength": T.math("MULTIPLY", k, 1.8)}).outputs[0]}).outputs[0]})
cam = camera(sc, (0, -5, 0), (0, 0, 0), fov=42); cam.data.clip_start, cam.data.clip_end = .05, 3000

# ---- the crust in plates: every plate has its own corners, a top, a bottom and walls
v0, f0 = ico(7); f0 = np.array(f0); r = np.random.RandomState(11); N = 210; g = np.arange(N) + .5; ph = np.arccos(1 - 2 * g / N); th = math.pi * (1 + 5 ** .5) * g; seed = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1) + r.normal(0, .075, (N, 3)); seed /= np.linalg.norm(seed, axis=1)[:, None]
wob = v0 + .05 * np.stack([smooth_noise(v0 * 1.0, s_, 7) for s_ in (1, 2, 3)], 1); lab = np.argmax(wob @ seed.T, 1); fl = np.array([np.bincount(lab[q]).argmax() for q in f0])
Vt, Ft, Id = [], [], []; base = 0
for c in range(N):
    ff = f0[fl == c]
    if not len(ff): continue
    u, inv = np.unique(ff, return_inverse=True); ff = inv.reshape(-1, 3); n = len(u); top = v0[u]; Vt += [top, top * .86]; Id += [np.full(2 * n, c)]
    ed = np.concatenate([ff[:, [0, 1]], ff[:, [1, 2]], ff[:, [2, 0]]]); key = {(a, b) for a, b in ed.tolist()}; rim = [(a, b) for a, b in ed.tolist() if (b, a) not in key]
    Ft += [ff + base, ff[:, ::-1] + base + n]; w = np.array(rim); base += 2 * n; k_ = len(w); Vt += [top[w[:, 0]], top[w[:, 1]], top[w[:, 1]] * .86, top[w[:, 0]] * .86]; Id += [np.full(4 * k_, c)]; j = np.arange(k_); Ft += [np.stack([j + k_, j, j + 3 * k_], 1) + base, np.stack([j + k_, j + 3 * k_, j + 2 * k_], 1) + base]; base += 4 * k_
V0, F0, Id = np.concatenate(Vt), np.concatenate(Ft), np.concatenate(Id)
m, t = new_mat("crust"); at = t.n("ShaderNodeAttribute", attribute_name="home").outputs["Vector"]; xyz = t.n("ShaderNodeSeparateXYZ", {0: at}).outputs; w = json.load(open(os.path.join(F, "src/maps/manhattan.json")))["levels"][0]["w"]; s_ = 6371 / w
uv = t.n("ShaderNodeCombineXYZ", {0: t.math("ADD", t.math("MULTIPLY", xyz[0], s_ * .985), .5), 1: t.math("ADD", t.math("MULTIPLY", xyz[2], s_ * .985), .5)}).outputs[0]; im = t.n("ShaderNodeTexImage", {"Vector": uv}, extension="EXTEND"); im.image = bpy.data.images.load(os.path.join(F, "public/map/manhattan/0.jpg"))
rad = t.n("ShaderNodeVectorMath", {0: at}, operation="LENGTH").outputs["Value"]; deep = t.math("MULTIPLY", t.math("SUBTRACT", .994, rad), 9.0, clamp=True)
hot = t.n("ShaderNodeValToRGB", {0: deep}); e = hot.color_ramp.elements; e[0].color = (.09, .035, .02, 1); e[1].color = (1.0, .22, .03, 1)
top = t.n("ShaderNodeMix", {"Factor": t.math("MULTIPLY", deep, 30.0, clamp=True), "A": im.outputs[0], "B": hot.outputs[0]}, data_type="RGBA").outputs["Result"]; heat = t.n("ShaderNodeValue"); heat.outputs[0].default_value = 1
air = t.math("POWER", t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"], 3.0); air = t.math("MULTIPLY", air, t.math("SUBTRACT", 1.0, t.math("MULTIPLY", deep, 30.0, clamp=True)))
em = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: hot.outputs[0], "Scale": t.math("MULTIPLY", t.math("MULTIPLY", deep, 2.4), heat.outputs[0])}, operation="SCALE").outputs[0], 1: t.n("ShaderNodeVectorMath", {0: (.12, .32, .8), "Scale": t.math("MULTIPLY", air, .9)}, operation="SCALE").outputs[0]}).outputs[0]
t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeBsdfPrincipled", {"Base Color": top, "Roughness": .75, "Emission Color": em, "Emission Strength": 1.0, "Specular IOR Level": .25}).outputs[0]})
crust = fast_mesh("crust", V0, F0, C, m); a_ = crust.data.attributes.new("home", "FLOAT_VECTOR", "POINT"); a_.data.foreach_set("vector", V0.astype(np.float32).ravel())
skin = fast_mesh('skin', v0, f0, C, m); a_ = skin.data.attributes.new('home', 'FLOAT_VECTOR', 'POINT'); a_.data.foreach_set('vector', v0.astype(np.float32).ravel())
# the hot inside
li, t = new_mat("inside"); no = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": 4.5, "Detail": 8.0, "Roughness": .65}).outputs[0]; rr = t.n("ShaderNodeValToRGB", {0: no}); e = rr.color_ramp.elements; e[0].position, e[0].color = .35, (.45, .03, .004, 1); e[1].position, e[1].color = .68, (1, .62, .2, 1); q = e.new(.5); q.color = (1, .2, .02, 1)
t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeEmission", {"Color": rr.outputs[0], "Strength": 1.05}).outputs[0]}); vi, fi = ico(5); core = fast_mesh("core", vi * .9, fi, C, li)
# splinters
NS = 3600; vs, fs = ico(0 + 1); fs = np.array(fs); P0 = r.normal(size=(NS, 3)); P0 /= np.linalg.norm(P0, axis=1)[:, None]; P0 *= r.uniform(.75, 1.0, (NS, 1)); SZ = .004 + .02 * r.rand(NS) ** 4; RN = r.rand(NS, 4); shp = vs[None] * r.uniform(.5, 1.3, (NS, 1, 3)) * SZ[:, None, None]
gm, t = new_mat("grit"); hv = t.n("ShaderNodeAttribute", attribute_name="glow").outputs["Fac"]; t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeBsdfPrincipled", {"Base Color": (.12, .09, .08, 1), "Roughness": .9, "Emission Color": (1, .3, .05, 1), "Emission Strength": t.math("MULTIPLY", hv, 3.5)}).outputs[0]})
grit = fast_mesh("grit", shp.reshape(-1, 3), (fs[None] + len(vs) * np.arange(NS)[:, None, None]).reshape(-1, 3), C, gm); ga = grit.data.attributes.new("glow", "FLOAT", "POINT"); ga.data.foreach_set("value", np.repeat(RN[:, 3] ** 2, len(vs)).astype(np.float32))
# star, its glow, the Moon and the Moon's path
sm = star_mat("far_star", strength=2.5); vb, fb = ico(5); star = fast_mesh("star", vb, fb, C, sm); hm = halo_mat("far_halo"); gain(hm, 2.2); halo = fast_mesh("halo", vb, fb, C, hm); star.location = halo.location = (0, 0, 104)
mm, t = new_mat("moon"); t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeBsdfPrincipled", {"Base Color": (.42, .41, .4, 1), "Roughness": .95, "Emission Color": (.4, .4, .4, 1), "Emission Strength": .25, "Normal": t.n("ShaderNodeBump", {"Height": t.n("ShaderNodeTexNoise", {"Scale": 7.0, "Detail": 8.0}).outputs[0], "Strength": .5}).outputs[0]}).outputs[0]}); moon = fast_mesh("moon", vb, fb, C, mm); moon.location = (60 * math.cos(.35), 0, 60 * math.sin(.35)); act.points["moon"] = list(moon.location)
pm, t = new_mat("path"); pg = t.n("ShaderNodeValue"); t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeEmission", {"Color": (*lin("#FFC21A"), 1), "Strength": pg.outputs[0]}).outputs[0]}); NR = 240; q = np.arange(NR) * TAU / NR; rim = np.stack([np.cos(q) * 60, 0 * q, np.sin(q) * 60], 1); segs = [(rim[i], rim[(i + 1) % NR]) for i in range(NR) if i % 4 != 3]
from extras import struts
pv, pf = struts(segs, .42, 6); path_ = fast_mesh("path", pv, pf, C, pm)
def sun(rot, e_, col):
    L = bpy.data.lights.new("s", "SUN"); L.energy, L.color, L.angle = e_, lin(col), .01; o = link(bpy.data.objects.new("s", L), C); o.rotation_euler = rot; return L
key = sun((math.radians(62), 0, math.radians(-42)), 3.0, "#FFF0DC"); blue = sun((0, 0, 0), 1.0, "#9CC8FF")
ph_ = r.uniform(0, TAU, N); ax_ = r.normal(size=(N, 3)); ax_ /= np.linalg.norm(ax_, axis=1)[:, None]; sp = r.uniform(.5, 1.6, N); late = np.clip(.62 - .5 * seed[:, 2] + r.uniform(-.12, .25, N), 0, 1)
tw = [w["s"] - T0 for w in json.load(open(os.path.join(F, "src/timing.json")))["words"] if w["t"].lower().startswith("whole") and w["s"] > T0 + B0[2]]; pull, whole, apart, end = B0[2], tw[0], B0[4], B0[5]


def stretch(p, a):
    z = p[..., 2]; q = p.copy(); q[..., 2] = z * (1 + a * (1 + .5 * z)); k = 1 - .30 * a * (1 + .25 * z); q[..., 0] *= k; q[..., 1] *= k; return q


def update(f):
    a = .10 * ramp(f, pull, pull + 50) + .16 * ramp(f, pull + 40, whole) + .42 * ramp(f, whole - 6, end + 10, lambda u: u); a += .006 * math.sin(f * .9) * ramp(f, pull, whole)
    tt = max(0.0, (f - whole) / 30); go = np.maximum(0, tt - 1.0 * late); d = .03 * ramp(f, whole - 26, whole + 6) + .07 * go + .06 * go ** 2
    early = f < whole - 26; skin.hide_render, crust.hide_render = not early, early
    if early: skin.data.vertices.foreach_set('co', stretch(v0, a).astype(np.float32).ravel()); skin.data.update()
    P = stretch(V0, a); c = stretch(seed * .93, a); w = go * sp * .4; k = ax_[Id]; q = P - c[Id]; cs, sn = np.cos(w)[Id][:, None], np.sin(w)[Id][:, None]; q = q * cs + np.cross(k, q) * sn + k * (k * q).sum(1)[:, None] * (1 - cs); shrink = 1 - .10 * np.clip(d * 3, 0, 1)
    out = seed * np.array((1.0, 1.0, .5)) * d[:, None]; flow = np.zeros((N, 3)); flow[:, 2] = np.where(seed[:, 2] > -.15, 1.0, -.75) * (.5 * go ** 2) * (.4 + np.abs(seed[:, 2])); flow[:, :2] = -seed[:, :2] * (.05 * go ** 2)[:, None]
    P = c[Id] + q * shrink[Id][:, None] + (out + flow)[Id]; crust.data.vertices.foreach_set("co", P.astype(np.float32).ravel()); crust.data.update()
    ci = stretch(vi * .9, a * 1.05); ci[:, 2] *= 1 + .16 * tt ** 1.5; ci[:, :2] *= 1 - .12 * min(1, tt / 2.5); core.data.vertices.foreach_set("co", ci.astype(np.float32).ravel()); core.data.update()
    gs = np.maximum(0, tt - 1.1 * RN[:, 0]); s0 = stretch(P0, a); dz = np.where(P0[:, 2] > -.1, 1.0, -.7); s0[:, 2] += dz * (.35 * gs + 1.3 * gs ** 2) * (.4 + RN[:, 1]); s0[:, :2] *= (1 + .5 * gs * RN[:, 2] - .12 * gs ** 2)[:, None]; vis = (gs > 0)[:, None, None]
    grit.data.vertices.foreach_set("co", (s0[:, None] + shp * vis).astype(np.float32).ravel()); grit.data.update()
    # far away everything is drawn larger, or it would be a pixel
    far = np.clip((np.linalg.norm(np.array(cam.location)) - 25) / 180, 0, 1); far = far * far * (3 - 2 * far); big = max(1.0, (np.linalg.norm(np.array(cam.location)) / 7) ** .65)
    for o in (crust, skin, core, grit): o.scale = (big,) * 3
    moon.scale = (.27 * (1 + 14 * far),) * 3; z = 104 - 10 * clamp01(f / end); star.location = halo.location = (0, 0, z); star.scale = (.25 + 3.6 * far,) * 3; halo.scale = (1.0 + 9 * far,) * 3; pg.outputs[0].default_value = 1.6 * far ** .6; path_.hide_render = far < .002
    blue.energy = 1.0 + 2.2 * ramp(f, pull, end)


act.animate(cam, update)
