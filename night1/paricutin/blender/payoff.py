"""Today: the dead volcano, hundreds of old cones behind it, then down to a cornfield between them where a thin crack starts to smoke. The cones stand closer together than in reality."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fieldlib import *
import json
W_ = json.load(open(os.path.join(R, "night1/paricutin/src/timing.json"))); T0 = W_["cuts"]["payoff"]; W_ = W_["words"]; at = lambda word, n=0: [w["s"] for w in W_ if w["t"].strip(".,:?").lower() == word][n] - T0
VENTS, MAYBE = at("already"), at("maybe"); FX, FY = 26.0, -250.0
act = Act("night1/paricutin", "payoff", {
    "old_volcano": Hold((0, 0, 24), 150, az=-8, up=16, fov=48), "cone_field": Hold((0, 60, 10), 330, az=0, up=21, fov=50), "all_cones": Hold((0, 170, 0), 560, az=3, up=31, fov=52),
    "next_field": Hold((FX - .02, FY + .1, .17), 1.75, az=5, up=12, fov=48)}, ease=.5)
gz = lambda x, y: hills(x, y, (500, 900), 110) - .6 * sst(1.35, 1.15, np.hypot(x - FX, y - FY))
wedge = lambda x, y: (np.abs(x) > 1.4 + .42 * (y + 5)) | (y < -4)
w = Field(size=13, step=(.12, .085), free=lambda x, y: wedge(x, y) | ((np.abs(x + .05) < .62) & (y > -2.6) & (y < .8)), fogk=2600, ground=gz, corn_at=(FX, FY), haze="#DCD6C4", sun=(-.70, -.38, .50))
w.gz = lambda x, y: 0 * x; H = Clock(); H.set(0); cone = Cone(w, cinder(w, H)); cone.set(42.4, 1.0); w.A.set(118)
# the others: grown over, the further away the older
LIT = Clock(); m, t = new_mat("oldcone"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; rnd = t.n("ShaderNodeObjectInfo").outputs["Random"]; b = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": .9, "Detail": 8}).outputs[0]; oz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Object"]}).outputs[2]
col = mixc(t, rng(t, b, .38, .62), mixc(t, rnd, "#565F36", "#747142"), mixc(t, rnd, "#6E6340", "#5D5438")); wave = t.math("SUBTRACT", LIT.of(t), rnd, clamp=True); k = t.math("MULTIPLY", rng(t, wave, 0, .06), rng(t, oz, .52, .95))
s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .95, "Specular IOR Level": .1, "Emission Color": (1, .33, .008, 1), "Emission Strength": t.math("MULTIPLY", k, 1.5), "Normal": t.n("ShaderNodeBump", {"Height": b, "Strength": .7, "Distance": .5}).outputs[0]}).outputs[0]; t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)})
src = Cone(w, m, nr=40, na=72, seed=8, name="old"); r = np.random.RandomState(21); pts = []
for _ in range(30000):
    x, y = r.uniform(-620, 620), r.uniform(-215, 1150); h = r.uniform(7, 21)
    if math.hypot(x, y) < 95 + 2 * h or math.hypot(x - FX, y - FY) < 34 + 2.2 * h or abs(x) > 130 + .62 * (y + 480): continue
    if all(math.hypot(x - a, y - b_) > 1.7 * (h + c) for a, b_, c in pts): pts.append((x, y, h))
    if len(pts) >= 420: break
p = np.array(pts); print("cones", len(p)); I = Inst("cones", np.column_stack([p[:, 0], p[:, 1], hills(p[:, 0], p[:, 1], (500, 900), 110) - .4]), src.ob, w.C); sc3 = np.column_stack([p[:, 2] * r.uniform(1, 1.25, len(p)), p[:, 2] * r.uniform(1, 1.25, len(p)), p[:, 2]]); I.set(np.column_stack([0 * p[:, 0], 0 * p[:, 0], r.uniform(0, 6, len(p))]), sc3)
from taiga import conifer
n = 15000; tx, ty = r.uniform(-420, 420, n), r.uniform(-330, 700, n); ok = (fbm(tx * .02 + 50, ty * .02 + 50, 12, 4) > .50) & (np.hypot(tx, ty) > 105) & (np.maximum(abs(tx - FX), abs(ty - FY)) > 15); ok &= np.array([np.min(np.hypot(p[:, 0] - a, p[:, 1] - b_) - 2.1 * p[:, 2]) > 0 for a, b_ in zip(tx, ty)]); tx, ty = tx[ok], ty[ok]
pm, t = new_mat("pine"); t.n("ShaderNodeOutputMaterial", {0: fog(t, t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, t.n("ShaderNodeObjectInfo").outputs["Random"], "#1F3A20", "#4A6B34"), "Roughness": .9}).outputs[0], w.fogc, w.fogk)})
pines = Inst("pines", np.column_stack([tx, ty, hills(tx, ty, (500, 900), 110) - .05]), mesh_obj("pine", *conifer(3, h=2.2, w=.6, tiers=6, n=9), w.C, pm, smooth=False), w.C); pines.set(np.column_stack([0 * tx, 0 * tx, r.uniform(0, 6, len(tx))]), np.repeat(r.uniform(.8, 1.7, len(tx))[:, None], 3, 1))

n = 380; g = np.linspace(-1.6, 1.6, n); gx, gy = [q.ravel() for q in np.meshgrid(g, g)]; gm, t = new_mat("patch"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; b, c = (t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": s_, "Detail": 6}).outputs[0] for s_ in (3.0, 24.0)); hot = t.n("ShaderNodeAttribute", attribute_name="hot").outputs["Fac"]
col = mixc(t, rng(t, t.math("ADD", t.math("MULTIPLY", b, .5), t.math("MULTIPLY", c, .5)), .38, .62), "#38261B", "#7B5D42"); s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, hot, col, "#120A08"), "Roughness": .95, "Specular IOR Level": .1, "Emission Color": mixc(t, hot, (1, .04, .002, 1), (1, .33, .03, 1)), "Emission Strength": t.math("MULTIPLY", t.math("POWER", hot, 1.6), 5.0), "Normal": t.n("ShaderNodeBump", {"Height": c, "Strength": .9, "Distance": .02}).outputs[0]}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)}); patch = fast_mesh("patch", np.column_stack([gx, gy, 0 * gx]), n, n, w.C, gm); patch.location = (FX, FY, 0); patch.data.attributes.new("hot", "FLOAT", "POINT")
line = lambda x: .04 + .07 * np.sin(x * 5 + 1) + .035 * np.sin(x * 17) + .02 * np.sin(x * 41 + 2) - .10 * x; rough = .02 * (fbm(gx * 9 + 9, gy * 9 + 9, 6, 4) - .5); edge = sst(1.55, 1.25, np.maximum(abs(gx), abs(gy)))
smoke = Puffs("jets", 60, w.C, dark="#6B6362", light="#F4EADF", light2d=(-.8, .35), gain=.92); q = np.random.RandomState(3); ju, jx, js, jr = q.rand(60), q.uniform(-.6, .8, 60), q.uniform(.7, 1.3, 60), q.uniform(0, TAU, 60); man = Farmer(w)


def update(f):
    sec = f / 30; w.T.set(sec); LIT.set(1.1 * float(ramp(f, VENTS - 2, VENTS + 38, linear)) * (1 - float(ramp(f, MAYBE - 4, MAYBE + 12))))
    op = float(ramp(f, MAYBE + 18, MAYBE + 52, out_quad)); reach = -.95 + 2.1 * op; wide = .020 * op + 1e-4; d = np.abs(gy - line(gx)) * .97; nt = np.exp(-(d / wide) ** 2) * (gx < reach) * sst(-1.1, -.8, gx) * sst(1.2, .9, gx) * (op > 0)
    patch.data.vertices.foreach_set("co", np.column_stack([gx, gy, (rough + .015 * np.exp(-((d - wide * 1.7) / .03) ** 2) * op * (gx < reach) * sst(1.2, .9, abs(gx)) - .12 * nt) * edge + .001]).astype(np.float32).ravel()); patch.data.attributes["hot"].data.foreach_set("value", (nt ** 3).astype(np.float32)); patch.data.update()
    u = (ju + sec * .5) % 1; smoke.set(np.column_stack([FX + jx + .2 * u * u, FY + line(jx), u * .6]), js * (.05 + .20 * u), op * .42 * sst(0, .08, u) * sst(1, .5, u) * (jx < reach), .55, jr + sec * .4, sec * .8, w.cam)
    man.pose((FX - .24, FY - .20, 0), -.45, still=1)


act.animate(w.cam, update)
