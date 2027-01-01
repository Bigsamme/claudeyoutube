"""Two neutron stars circle, touch, and throw out a shell of wreckage that turns to gold. One unit = 10 km. The speed is slowed down enormously."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from citylib import *
sc, C = setup("EEVEE", samples=32, exposure=.1); bloom(sc, 1.0, 8)
bt = [x for x in json.load(open(os.path.join(F, "src/storyboard.json")))["beats"] if x["scene"] == "crash"]; T0 = bt[0]["from"]; words = json.load(open(os.path.join(F, "src/timing.json")))["words"]; at = lambda w0: next(w["s"] - T0 for w in words if w["s"] >= T0 and w["t"].lower().startswith(w0)); HIT, GOLD = at("crash") + 14, bt[3]["from"] - T0
act = Act("night1/neutron", "crash", {"real_dot": Hold((0, 0, 0), 75, az=-10, up=30, fov=42), "star_pair": Hold((0, 0, 0), 32, az=0, up=34, fov=42), "flash_point": Hold((0, 0, 0), 19, az=16, up=30, fov=42), "gold_cloud": Hold((0, 0, 0), 46, az=34, up=16, fov=42)})
T = NT(sc.world.node_tree); st = T.n("ShaderNodeTexVoronoi", {"Vector": T.n("ShaderNodeTexCoord").outputs["Generated"], "Scale": 110.0}); k = T.math("MULTIPLY", T.math("LESS_THAN", st.outputs["Distance"], .05), T.math("POWER", T.n("ShaderNodeSeparateColor", {0: st.outputs["Color"]}).outputs[0], 4.0))
T.n("ShaderNodeOutputWorld", {"Surface": T.n("ShaderNodeAddShader", {0: T.n("ShaderNodeBackground", {"Color": (.0015, .002, .006, 1)}).outputs[0], 1: T.n("ShaderNodeBackground", {"Color": (.85, .92, 1, 1), "Strength": T.math("MULTIPLY", k, 1.6)}).outputs[0]}).outputs[0]})
cam = camera(sc, (0, -20, 5), (0, 0, 0), fov=42); cam.data.clip_end = 900
v, f_ = ico(6); sm = star_mat(); hm = halo_mat(); S = [fast_mesh(f"s{i}", v, f_, C, sm) for i in (0, 1)]; Hh = [fast_mesh(f"h{i}", v, f_, C, hm) for i in (0, 1)]; gain(hm, .8)
fm, t = new_mat("flash", blended=True); fc = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]; fg = t.n("ShaderNodeValue"); fcol = t.n("ShaderNodeRGB"); t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeEmission", {"Color": fcol.outputs[0], "Strength": t.math("MULTIPLY", t.math("POWER", t.math("SUBTRACT", 1.0, fc, clamp=True), 1.8), fg.outputs[0])}).outputs[0], 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]}); fm.use_backface_culling = True; flash = fast_mesh("flash", v, f_, C, fm)
# matter: first two thin tails, then the shell; it cools from white-blue to orange and shines as metal
r = np.random.RandomState(5); N = 9000; vs, fs = ico(1); fs = np.array(fs); D = r.normal(size=(N, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; clump = np.array([smooth_noise(D * 1.0, 3, 5)]).ravel(); clump = (clump - clump.min()) / np.ptp(clump); V = .8 + 8.6 * r.rand(N) ** .7 * clump ** 1.7 + .9 * r.rand(N); SZ = .02 + .11 * r.rand(N) ** 6 + .012 * r.rand(N); shp = vs[None] * r.uniform(.55, 1.3, (N, 1, 3)) * SZ[:, None, None]; tail = r.rand(N) < .3; U = r.rand(N, 3)
def metal(name):
    m, t = new_mat(name); h = t.n("ShaderNodeValue"); col = t.n("ShaderNodeRGB"); rnd_ = t.n("ShaderNodeAttribute", attribute_name="rnd").outputs["Fac"]
    t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#FFB52E"), 1), "Metallic": .8, "Roughness": .3, "Normal": t.n("ShaderNodeBump", {"Height": t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": 5.0, "Detail": 7.0}).outputs[0], "Strength": .45, "Distance": .12}).outputs[0], "Emission Color": col.outputs[0], "Emission Strength": t.math("MULTIPLY", h.outputs[0], t.math("ADD", .35, rnd_))}).outputs[0]}); return m, h, col
gm, gh, gc = metal("dust"); dust = fast_mesh("dust", shp.reshape(-1, 3), (fs[None] + len(vs) * np.arange(N)[:, None, None]).reshape(-1, 3), C, gm); a_ = dust.data.attributes.new("rnd", "FLOAT", "POINT"); a_.data.foreach_set("value", np.repeat(U[:, 0], len(vs)).astype(np.float32))
# nuggets that sail past the lens at the end
nm, nh, nc = metal("nugget"); nv, nf = ico(4); nug = []
for i in range(34):
    lump = nv * (1 + .22 * smooth_noise(nv * 1.0, 40 + i, 3)[:, None] / 3 + .07 * smooth_noise(nv * 1.0, 90 + i, 9)[:, None] / 3); o = fast_mesh(f"n{i}", lump * r.uniform(.6, 1.25, 3), nf, C, nm); nug.append((o, r.uniform(-1, 1, 3), r.uniform(0, TAU, 3), r.uniform(-1.6, 1.6, 3), r.uniform(.14, .5)))
def lamp(p, e, col, size=1.5):
    L = bpy.data.lights.new("p", "POINT"); L.energy, L.color, L.shadow_soft_size, L.use_shadow = e, lin(col), size, False; o = link(bpy.data.objects.new("p", L), C); o.location = p; return o
mid = lamp((0, 0, 0), 900, "#FFE2B0"); side = lamp((0, 0, 0), 300, "#FFF1D8"); cool = lamp((0, 0, 0), 160, "#8FBCFF")
span = HIT; turns = 2.35 * TAU
def orbit(f):
    """half the distance and the angle: slow and wide first, then faster and closer"""
    u = clamp01(f / span); s = 4.3 * (1 - u ** 1.7) ** .42 + .02; return max(s, .35 if u < 1 else 0), turns * (.32 * u + .68 * u ** 3.2)


def update(f):
    s, a = orbit(f); on = 1 - ramp(f, HIT + 1, HIT + 7)
    for i, (o, h) in enumerate(zip(S, Hh)):
        w = a + math.pi * i; p = (math.cos(w) * s, math.sin(w) * s, 0); o.location = h.location = p; near = max(0, 1.35 - s) * .32; o.scale = ((1 + near) * max(on, .001), (1 - near * .3) * max(on, .001), (1 - near * .3) * max(on, .001)); o.rotation_euler = (0, 0, w); h.scale = (1.22 * max(on, .001),) * 3
    t_ = (f - HIT) / 30; boom = 0 if t_ < 0 else math.exp(-t_ * 2.6); warmth = clamp01(t_ / 1.3)
    flash.scale = (.4 + 13 * (1 - math.exp(-max(0, t_) * 3.2)),) * 3; fg.outputs[0].default_value = 6.5 * boom + .2 * math.exp(-t_ * .5) if t_ >= 0 else 0; fcol.outputs[0].default_value = (*(np.array((.75, .87, 1.0)) * (1 - warmth) + np.array((1, .55, .18)) * warmth), 1); flash.hide_render = t_ < 0 or False
    if t_ < 0:  # thin tails of torn matter behind both stars
        u = clamp01((f - span * .45) / (span * .55)); back = U[:, 1] * 2.4 * u; q = [orbit(f - b * 9) for b in back[:0]]; w = a + math.pi * (U[:, 2] > .5) - back; rad_ = s * (1 + .42 * back) + .75 + .35 * (U[:, 0] - .5) * (1 + back); P = np.stack([np.cos(w) * rad_, np.sin(w) * rad_, .18 * D[:, 2] * (1 + back)], 1); k = (tail & (back > .12)) * (u > .02) * .8
    else: P = D * (V * (1.25 * (1 - math.exp(-t_ * 1.25)) + .06 * t_))[:, None] + D * .4; k = np.ones(N)
    dust.data.vertices.foreach_set("co", (P[:, None] + shp * k[:, None, None]).astype(np.float32).ravel()); dust.data.update()
    gh.outputs[0].default_value = 3.5 if t_ < 0 else .5 + 7 * math.exp(-t_ * 1.9); c0, c1, c2 = np.array((.55, .78, 1.0)), np.array((1, .72, .35)), np.array((1, .42, .04)); w = clamp01(t_ / .5); q = clamp01((t_ - .4) / 1.0); gc.outputs[0].default_value = (*((c0 * (1 - w) + c1 * w) * (1 - q) + c2 * q), 1); nh.outputs[0].default_value = .3; nc.outputs[0].default_value = (1, .5, .09, 1)
    # nuggets: placed in front of the lens, drifting past
    M = cam.matrix_world if False else None; g = (f - GOLD + 26) / 30; e_ = np.array(cam.location); d = -e_ / np.linalg.norm(e_); R_ = np.cross(d, (0, 0, 1)); R_ /= np.linalg.norm(R_); Up = np.cross(R_, d)
    for i, (o, h, r0, rs, sz) in enumerate(nug):
        z = 10.5 - 4.6 * g + 5.5 * (h[2] + 1) / 2 + i * .05; o.hide_render = g < 0 or z < .9; x, y = h[0] * 2.7 + .2 * g * h[1], h[1] * 4.0; o.location = (e_ + d * max(z, .5) + R_ * x + Up * y).tolist(); o.scale = (sz * clamp01(g * 3) + 1e-4,) * 3; o.rotation_euler = (r0 + rs * g).tolist()
    side.location = (e_ + d * 3 + R_ * 4 + Up * 5).tolist(); cool.location = (e_ + d * 4 - R_ * 5 - Up * 3).tolist(); mid.data.energy = 900 + 9000 * boom; side.data.energy = 1700 * (g > 0); cool.data.energy = 700 * (g > 0)


act.animate(cam, update)
