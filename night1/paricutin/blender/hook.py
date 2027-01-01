"""One shot: the one-day-old cone, back to the farmer's field, crack, swelling, and the cone up to the height of the Eiffel Tower. Heights are true."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fieldlib import *
import json
W_ = json.load(open(os.path.join(R, "night1/paricutin/src/timing.json")))["words"]; at = lambda word, n=0: [w["s"] for w in W_ if w["t"].strip(".,:?").lower() == word][n]
ONE, CRACK, SWELL, TALL, HISS, OUT, BY, DAY1, WEEK, DBL, YEAR, TOP = at("one"), at("cracked"), at("swelled"), at("taller"), at("hissed"), at("got"), at("by"), at("fifteen-story"), at("week"), at("doubled"), at("year"), at("eiffel")
act = Act("night1/paricutin", "hook", {
    "young_cone": Hold.seen((0, -36, .34), (0, 0, 2.7), 50), "farmer": Hold((-.04, -.06, .12), 1.6, az=5, up=17, fov=46), "crack": Hold((-.07, .04, .14), 1.36, az=8, up=19, fov=46),
    "smoking_field": Hold((0, .06, .30), 2.3, az=7, up=13, fov=48), "grown_cone": Hold((0, 0, 21), 185, az=0, up=8, fov=50)}, ease=.5)
act.keys[1][1][3] = act.keys[0][1][3] - .03  # a slow push: the farmer stays in the picture for the whole first line
act.points.update(foot=(-19, 0, 0), top=(0, 0, 33.6), front=(0, -10, 0))
wedge = lambda x, y: (np.abs(x) > 1.6 + .36 * (y + 38)) | (y > 13)
free = lambda x, y: wedge(x, y) | ((np.abs(x + .1) < .62) & (y > -2.6) & (y < .75)) | ((np.hypot(x, y + .1) < .8)) | ((np.abs(x) < .16 + .02 * (y + 36)) & (y < -34.0)) | ((np.abs(x + .13) < .2) & (y < -34.0) & (y > -35.2))
w = Field(size=38, step=(.125, .09), free=free, fogk=1000, ground=lambda x, y: hills(x, y) - .6 * sst(1.35, 1.15, np.hypot(x, y)))
w.gz = lambda x, y: 0 * x; H = Clock(); cone = Cone(w, cinder(w, H)); plume, sparks = Plume(w), Sparks(w); man, first = Farmer(w), Farmer(w)
r = np.random.RandomState(9); tx, ty = r.uniform(-230, 230, 16000), r.uniform(-90, 420, 16000); ok = (fbm(tx * .03 + 50, ty * .03 + 50, 12, 4) > .53) & (np.hypot(tx, ty) > 42); tx, ty = tx[ok], ty[ok]
from taiga import conifer
m, t = new_mat("pine"); t.n("ShaderNodeOutputMaterial", {0: fog(t, t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, t.n("ShaderNodeObjectInfo").outputs["Random"], "#1F3A20", "#4A6B34"), "Roughness": .9}).outputs[0], w.fogc, w.fogk)})
pines = Inst("pines", np.column_stack([tx, ty, hills(tx, ty) - .05]), mesh_obj("pine", *conifer(3, h=2.0, w=.55, tiers=7, n=9), w.C, m, smooth=False), w.C); ps = r.uniform(.7, 1.3, len(tx)); pines.set(np.column_stack([0 * tx, 0 * tx, r.uniform(0, 6, len(tx))]), np.repeat(ps[:, None], 3, 1))

# the patch of ground that swells and cracks
n = 420; g = np.linspace(-1.6, 1.6, n); gx, gy = [q.ravel() for q in np.meshgrid(g, g)]; gm, t = new_mat("patch"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; b, c = (t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": s, "Detail": 6}).outputs[0] for s in (3.0, 24.0)); hot = t.n("ShaderNodeAttribute", attribute_name="hot").outputs["Fac"]
col = mixc(t, rng(t, t.math("ADD", t.math("MULTIPLY", b, .5), t.math("MULTIPLY", c, .5)), .38, .62), "#38261B", "#7B5D42"); s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, hot, col, "#120A08"), "Roughness": .95, "Specular IOR Level": .1, "Emission Color": mixc(t, hot, (1, .04, .002, 1), (1, .33, .03, 1)), "Emission Strength": t.math("MULTIPLY", t.math("POWER", hot, 1.6), 5.0), "Normal": t.n("ShaderNodeBump", {"Height": c, "Strength": .9, "Distance": .02}).outputs[0]}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)}); patch = fast_mesh("patch", np.column_stack([gx, gy, 0 * gx]), n, n, w.C, gm); patch.data.attributes.new("hot", "FLOAT", "POINT")
line = lambda x: .04 + .07 * np.sin(x * 5 + 1) + .035 * np.sin(x * 17) + .02 * np.sin(x * 41 + 2) - .10 * x; rough = .02 * (fbm(gx * 9 + 9, gy * 9 + 9, 6, 4) - .5) + .012 * np.sin(gx * TAU / .125) * sst(.6, .9, np.hypot(gx, gy)); edge = sst(1.55, 1.25, np.maximum(abs(gx), abs(gy)))
bump = lambda x, y, k: k * .30 * np.exp(-((np.hypot(x - .10, (y - .34) * 1.15) / .50) ** 2.4))
smoke = Puffs("jets", 90, w.C, dark="#4B4548", light="#EDE2D6", light2d=(-.8, .35), gain=.9); q = np.random.RandomState(3); ju, jx, js, jr = q.rand(90), q.uniform(-.75, .85, 90), q.uniform(.7, 1.3, 90), q.uniform(0, TAU, 90); bits = Sparks(w, 90, 8, "bits")
brush = Puffs("brush", 26, w.C, dark="#77706C", light="#F2E9DC", gain=.9, light2d=(-.8, .35)); fl, t = new_mat("flame"); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1, .22, .02, 1), "Strength": 5}).outputs[0]}); heap = mesh_obj("heap", *merge([struts([((-.46 + .05 * math.cos(a), -.30 + .05 * math.sin(a), 0), (-.46 + .03 * math.cos(a + 2), -.30 + .03 * math.sin(a + 2), .035 + .02 * (i % 3)))], .0035, 5) for i, a in enumerate(np.linspace(0, 9, 34))]), w.C, bpy.data.materials["corn"]); fire = Sparks(w, 40, 12, "fire")
RISE = BY + 5; back = lambda f: ramp(f, ONE - 6, ONE + 58, inout_cubic)


def height(f):
    if f < RISE: return 5.0 * (1 - float(back(f)))
    k = path({RISE: 0, DAY1 - 4: math.log(5.0 / .22), WEEK + 2: math.log(5.6 / .22), DBL + 2: math.log(11 / .22), YEAR: math.log(12.5 / .22), TOP + 6: math.log(33.6 / .22), TOP + 60: math.log(33.7 / .22)}, f); return .22 * math.exp(k) * min(1, (f - RISE) / 5)


def update(f):
    sec, h = f / 30, height(f); then = f > ONE + 20; rs = -2.2 * float(back(f)) * 1.4; w.T.set(sec); H.set(1.0 + .25 * math.sin(f * .9)); late = f >= RISE; cone.set(h); w.A.set(max(.02, 3.4 * h * (1 if not late else 1)))
    sw = float(ramp(f, SWELL - 4, TALL + 8)); op = float(ramp(f, CRACK - 4, CRACK + 16, out_quad)); reach = -.95 + 2.1 * op; wide = op * (.016 + .034 * sw + .02 * float(ramp(f, HISS - 2, HISS + 10)))
    d = np.abs(gy - line(gx)) * .97; nt = np.exp(-(d / max(wide, 1e-4)) ** 2) * (gx < reach) * sst(-1.1, -.8, gx) * sst(1.2, .9, gx) if op > 0 else 0 * gx; z = (bump(gx, gy, sw) + rough + .02 * np.exp(-((d - wide * 1.7) / .03) ** 2) * op * (gx < reach) * sst(1.2, .9, abs(gx)) - .16 * nt) * edge; patch.data.vertices.foreach_set("co", np.column_stack([gx, gy, z + .001]).astype(np.float32).ravel()); patch.data.attributes["hot"].data.foreach_set("value", (nt ** 3).astype(np.float32)); patch.data.update(); patch.hide_render = h > 1.5
    foot = max(2.02 * h, 62 * float(ramp(f, WEEK - 6, DBL + 8)) if f > WEEK - 6 else 0); w.stalks(lambda x, y: bump(x, y, sw), lambda x, y: sst(foot * .98, foot * 1.05 + .02, np.hypot(x, y)))
    if foot > 38: pines.set(scl=np.repeat((ps * (np.hypot(tx, ty) > foot * 1.0))[:, None], 3, 1))
    eye = act.eye(f); hs = max(h, .3); ka = float(np.clip(h / .8, 0, 1)); tt = sec if not (ONE - 6 < f < ONE + 70) else sec + rs
    plume.set(tt, .74 * h, .30 * hs, (2.3 if h < 6 else 2.3 - .5 * min(1, (h - 6) / 25)) * hs, .97 * ka, w.cam, rate=.075); sparks.set(tt, .74 * h, .95 * hs, 1.0 if ka > .3 else 0)
    k = float(ramp(f, CRACK + 4, CRACK + 30)) * .35 + .65 * float(ramp(f, HISS - 4, HISS + 8)); k *= 1 - float(ramp(f, RISE + 24, RISE + 50)); u = (ju + sec * (.45 + .3 * k)) % 1; zz = bump(jx, line(jx), sw); smoke.set(np.column_stack([jx + .25 * u * u, line(jx), zz + u * (.35 + .75 * k)]), js * (.05 + .22 * u), k * .85 * sst(0, .08, u) * sst(1, .5, u) * (jx < reach), .5, jr + sec * .4, sec * .8, w.cam)
    bits.set(sec, bump(0, .2, sw) + .02, .42, float(ramp(f, HISS - 2, HISS + 6)) * (h < .8), at=(.05, .06), life=1.3)
    hb = then and f < RISE + 8; heap.hide_render = not hb; ub = (np.arange(26) / 26 + sec * .35) % 1; brush.set(np.column_stack([-.46 + .22 * ub ** 1.5 + .012 * np.sin(np.arange(26) * 9), -.30 + 0 * ub, .04 + .55 * ub]), .025 + .11 * ub, .5 * hb * sst(0, .1, ub) * sst(1, .4, ub), .6, np.arange(26) * 1.7, sec, w.cam); fire.set(sec, .02, .055, 1.0 if hb else 0, at=(-.46, -.30), life=.6)
    first.ob.hide_render = f > ONE + 34; first.pose((-.13, -34.40, 0), -.05, still=1)
    a, b = SWELL + 6, OUT - 4; st = float(ramp(f, a, TALL + 10)); go = max(0, f - b) / 30; man.ob.hide_render = not then or go > 2.4; y = -.20 - .14 * st - 1.1 * go; x = -.19 - .02 * st - .06 * go
    if go > 0: man.pose((x, y, 0), math.pi - .1, ph=go * 11)
    elif 0 < st < 1: man.pose((x, y, 0), -.45, ph=-st * 7, still=.35)
    else: man.pose((x, y, 0), -.45 if f > CRACK + 6 else .9 - 1.35 * float(ramp(f, CRACK - 4, CRACK + 6)), still=1)


act.animate(w.cam, update)
