"""Siberian taiga and the blast that flattened it (Tunguska, 1908). EEVEE. 1 unit = 10 m, z up, the point under the blast is the origin.
Taiga(cold=False, R=95, step=.95, fat=2.4, fogk=230)   living forest with a river on a clear morning; cold=True: 1927, dead silver wood, pale ground, snow patches
  core: radius in which the bare trunks stay up; tiers: detail of the living trees
  .blast(t, r0, v)       t seconds after the front stood at radius r0 (units) and moves at v: trees it has passed lose their branches and lie pointing away from the origin,
                         inside core the bare trunks stay up. t = 99: everything is over, t = -99: nothing has happened
  .dust(n, bits, span, bit)  makes dust and branches for .front(t, r0, v, cam), the wall along the front (bit: branch size, .25 for shots at eye level)          .flash(k)  0..1 light from the burst (at BURST), also brightens the sky
Inst(name, pos, src, C)  many copies of one mesh, moved by numpy: set(rot xyz, scale xyz, pos)       conifer(seed) / snag(seed)  one tree each -> verts, faces
Explorer(w, at, turn)    1.8 m figure in a long coat with a pack and a stick, pose(at, turn, walk phase)"""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(HERE_, ".."), HERE_]
from kit import *
from extras import *
from medlib import fbm, sst, rng, mixc, Puffs, pose

CORE, BURST = 7.0, (0, 0, 42)
river = lambda x: -31 + .34 * x + 6.5 * np.sin(x * .11 + .4) + 2.2 * np.sin(x * .27)


def ground_z(x, y):
    d = np.hypot(x, y)
    z = 2.6 * (fbm(x * .035 + 40, y * .035 + 40, 5, 4) - .5) * sst(12, 38, d) + .16 * (fbm(x * .5 + 90, y * .5 + 90, 9, 3) - .5)
    z = z + sst(95, 190, d) * 15 * fbm(x * .013 + 20, y * .013 + 20, 31, 4)
    w = np.abs(y - river(x)) / np.sqrt(1 + (.34 + .7 * np.cos(x * .11 + .4)) ** 2)
    bank = sst(6.5, 1.1, w)
    return z * (1 - bank) - 1.0 * bank * sst(3.2, .9, w)


def conifer(seed, h=2.0, w=.40, tiers=11, n=14):
    r = np.random.RandomState(seed); parts = [struts([((0, 0, -.1), (0, 0, h * .92))], h * .011, 5)]
    for i in range(tiers):
        u = i / (tiers - 1); z0 = h * (.12 + .78 * u); z1 = z0 + h * (.17 - .09 * u) * (11 / tiers) ** .4; R = w * (1 - u) ** .8 * r.uniform(.78, 1.15) + .03 * h
        a = (np.arange(n) + r.uniform(-.28, .28, n)) * TAU / n + r.uniform(0, TAU); q = R * np.where(np.arange(n) % 2, .42, 1.0) * r.uniform(.68, 1.2, n)
        V = np.column_stack([np.cos(a) * q, np.sin(a) * q, z0 - .42 * q * r.uniform(.4, 1.5, n)]); V = np.vstack([V, (0, 0, z1), (0, 0, z0 + .03 * h)])
        parts.append((V, [(j, (j + 1) % n, n) for j in range(n)] + [((j + 1) % n, j, n + 1) for j in range(n)]))
    return merge(parts)


def snag(seed, h=2.0, r0=.028, stubs=16, reach=.16, root=True):
    """bare trunk, broken top, stumps of branches; the root plate is under the ground until the tree falls"""
    r = np.random.RandomState(seed); k = 9; z = np.linspace(-.06, h, k); cx, cy = np.cumsum(r.normal(0, .006, k)) * h / 2, np.cumsum(r.normal(0, .006, k)) * h / 2
    rad = r0 * np.interp(z / h, [-.1, 0, .06, 1], [1.7, 1.45, 1.05, .42]); a = np.arange(7) * TAU / 7
    parts = [loft([np.column_stack([cx[i] + np.cos(a) * rad[i], cy[i] + np.sin(a) * rad[i], np.full(7, z[i]) + (r.uniform(-.05, .05, 7) if i == k - 1 else 0)]) for i in range(k)])]
    for _ in range(stubs):
        q = r.uniform(.3, .97); p = np.array([np.interp(q * h, z, cx), np.interp(q * h, z, cy), q * h]); an, L = r.uniform(0, TAU), reach * r.uniform(.25, 1) * (1.25 - q * .7)
        e = p + (math.cos(an) * L, math.sin(an) * L, L * r.uniform(-.15, .5)); d = (e - p) / np.linalg.norm(e - p); s1 = np.cross(d, (0, 0, 1)); s1 /= np.linalg.norm(s1); s2 = np.cross(d, s1); w = r0 * .34
        parts.append((np.array([p + s1 * w, p - s1 * w * .5 + s2 * w * .87, p - s1 * w * .5 - s2 * w * .87, e]), [(0, 1, 3), (1, 2, 3), (2, 0, 3)]))
    if root:
        n = 14; a = np.arange(n) * TAU / n; q = r0 * np.where(np.arange(n) % 2, 2.4, 5.2) * r.uniform(.7, 1.2, n)
        V = np.column_stack([np.cos(a) * q, np.sin(a) * q, -.05 - .4 * r0 * r.uniform(0, 2, n)]); parts.append((np.vstack([V, (0, 0, .05), (0, 0, -.16)]), [(j, (j + 1) % n, n) for j in range(n)] + [((j + 1) % n, j, n + 1) for j in range(n)]))
    return merge(parts)


class Inst:
    def __init__(s, name, pos, src, C):
        s.n = len(pos); me = s.me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(pos, float).tolist(), [], [])
        for a in ("irot", "iscl"): me.attributes.new(a, "FLOAT_VECTOR", "POINT")
        s.ob = link(bpy.data.objects.new(name, me), C); g = bpy.data.node_groups.new(name, "GeometryNodeTree")
        g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry"); g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
        t = NT(g); at = lambda a: t.n("GeometryNodeInputNamedAttribute", {"Name": a}, data_type="FLOAT_VECTOR").outputs[0]
        ob = t.n("GeometryNodeObjectInfo", {"Object": src, "As Instance": True}).outputs["Geometry"]
        t.n("NodeGroupOutput", {0: t.n("GeometryNodeInstanceOnPoints", {"Points": t.n("NodeGroupInput").outputs[0], "Instance": ob, "Rotation": at("irot"), "Scale": at("iscl")}).outputs[0]})
        s.ob.modifiers.new("gn", "NODES").node_group = g; src.location = (0, 0, -300)

    def set(s, rot=None, scl=None, pos=None):
        for a, v in (("irot", rot), ("iscl", scl)):
            if v is not None: s.me.attributes[a].data.foreach_set("vector", np.asarray(v, np.float32).ravel())
        if pos is not None: s.me.vertices.foreach_set("co", np.asarray(pos, np.float32).ravel())
        s.me.update()


class Taiga:
    def __init__(w, cold=False, R=95, step=.95, fat=2.4, fogk=230.0, samples=20, near=None, live=True, seed=3, exposure=0.0, core=CORE, tiers=11, look="AgX - Medium High Contrast"):
        w.cold, w.core, w.tiers = cold, core, tiers; w.sc, w.C = sc, C = setup("EEVEE", int(os.environ.get("SPP", samples)), look, exposure, size=(1080, 1920))
        sc.eevee.use_raytracing = False; sc.eevee.shadow_pool_size = "1024"; w.T, w.F, w.RF = Clock(), Clock(), Clock()  # seconds, flash, radius of the front
        w.fogc = lin("#C9D6DE") if cold else lin("#BFD6E2"); w.fogk = fogk; w._sky(); w._ground(); w._trees(R, step, fat, near, live, seed); bloom(sc, 1.15, 7)
        ld = bpy.data.lights.new("sun", "SUN"); ld.energy, ld.color, ld.angle = (3.9, lin("#FFE6C4"), .03) if cold else (4.2, lin("#FFD9A6"), .015)
        w.sun = link(bpy.data.objects.new("sun", ld), C); w.sun.rotation_euler = Vector((-.62, -.30, .42) if cold else (-.66, .34, .40)).to_track_quat("Z", "Y").to_euler(); w.sun0 = ld.energy
        ld = bpy.data.lights.new("burst", "POINT"); ld.color, ld.shadow_soft_size = lin("#FFF0D2"), 1.2; w.lamp = link(bpy.data.objects.new("burst", ld), C); w.lamp.location = BURST
        w.cam = camera(sc, (0, -50, 20), (0, 0, 0), fov=46); w.cam.data.clip_start, w.cam.data.clip_end = .02, 900
        w.T.set(0); w.RF.set(-99); w.flash(0)

    # ---------- surroundings
    def _sky(w):
        t = NT(w.sc.world.node_tree); d = t.n("ShaderNodeTexCoord").outputs["Generated"]; z = t.n("ShaderNodeSeparateXYZ", {0: d}).outputs[2]
        rp = t.n("ShaderNodeValToRGB", {0: t.math("MAXIMUM", z, 0.0)}); e = rp.color_ramp.elements; e.new(.5); e.new(.6)
        for q, (p, c) in zip(e, [(0, "#D7E0E6"), (.10, "#C3D0DA"), (.4, "#9FB3C4"), (1, "#7C93AB")] if w.cold else [(0, "#F4DDB4"), (.07, "#C4DCE6"), (.30, "#5FA3D6"), (1, "#1C5AA6")]): q.position, q.color = p, (*lin(c), 1)
        cl = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": d, "Scale": (1.6, 1.6, 6)}).outputs[0], "Scale": 1.8, "Detail": 7, "Roughness": .58}).outputs[0]
        col = mixc(t, t.math("MULTIPLY", rng(t, cl, .50, .74), .55 if w.cold else .75), rp.outputs[0], "#EEF2F4" if w.cold else "#FFF4E2")
        col = mixc(t, t.math("MULTIPLY", w.F.of(t), .85, clamp=True), col, (1.0, .95, .84, 1))
        seen = t.n("ShaderNodeBackground", {"Color": col, "Strength": t.math("ADD", 1.0, t.math("MULTIPLY", w.F.of(t), 1.2))}).outputs[0]
        amb = t.n("ShaderNodeBackground", {"Color": (*lin("#C4D2E0" if w.cold else "#8FB4DA"), 1), "Strength": t.math("ADD", .50 if w.cold else .55, t.math("MULTIPLY", w.F.of(t), .5))}).outputs[0]
        lp = t.n("ShaderNodeLightPath"); vis = t.math("MAXIMUM", lp.outputs["Is Camera Ray"], lp.outputs["Is Glossy Ray"])
        t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: vis, 1: amb, 2: seen}).outputs[0]})

    def _ground(w):
        m, t = new_mat("ground"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; ns = lambda s, d=6: t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": s, "Detail": d, "Roughness": .6}).outputs[0]
        a, b, c = ns(.35), ns(2.6), ns(11.0, 4); mixn = t.math("ADD", t.math("MULTIPLY", a, .5), t.math("MULTIPLY", b, .5))
        live = mixc(t, rng(t, mixn, .40, .62), "#1D3A22", "#5E7434"); dead = mixc(t, rng(t, mixn, .38, .62), "#3A2A1E", "#7A5A3C")
        flat = t.n("ShaderNodeVectorMath", {0: P, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]; r = t.n("ShaderNodeVectorMath", {0: flat}, operation="LENGTH").outputs["Value"]
        d = t.math("SUBTRACT", t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", b, .5), 2.0)), w.RF.of(t))  # below 0: the front has passed
        if w.cold:
            col = mixc(t, rng(t, mixn, .38, .62), "#5E5442", "#A3946F"); col = mixc(t, rng(t, t.math("ADD", t.math("MULTIPLY", a, .7), t.math("MULTIPLY", c, .3)), .50, .56), col, "#EDF2F6")
        else:
            pz = t.n("ShaderNodeSeparateXYZ", {0: P}).outputs[2]; col = mixc(t, rng(t, d, .6, -.8), live, dead); col = mixc(t, t.math("MULTIPLY", rng(t, pz, -.30, -.46), t.n("ShaderNodeAttribute", attribute_name="bank").outputs["Fac"]), col, "#B79B6E"); far = rng(t, r, 92, 104); col = mixc(t, far, col, mixc(t, c, "#16301F", "#3D5A34"))
        hot = t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("ABSOLUTE", t.math("DIVIDE", d, .55)), 2.0), -1.0)), 1.1)
        bp = t.n("ShaderNodeBump", {"Height": t.math("ADD", b, t.math("MULTIPLY", c, .45)), "Strength": .8, "Distance": .16}).outputs[0]
        s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .95, "Specular IOR Level": .15, "Normal": bp, "Emission Color": (1, .86, .62, 1), "Emission Strength": hot}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)})
        n = 620; g = np.sign(np.linspace(-1, 1, n)) * np.abs(np.linspace(-1, 1, n)) ** 1.5 * 330; gx, gy = np.meshgrid(g, g); V = np.column_stack([gx.ravel(), gy.ravel(), ground_z(gx, gy).ravel()])
        from medlib import fast_mesh
        w.ground = fast_mesh("ground", V, n, n, w.C, m); at = w.ground.data.attributes.new("bank", "FLOAT", "POINT")
        at.data.foreach_set("value", sst(6.5, 5.0, np.abs(gy - river(gx)) / np.sqrt(1 + (.34 + .7 * np.cos(gx * .11 + .4)) ** 2)).astype(np.float32).ravel())
        m, t = new_mat("river"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]
        nz = t.n("ShaderNodeTexNoise", {"Vector": P, "W": t.math("MULTIPLY", w.T.of(t), .5), "Scale": 2.2, "Detail": 4}, noise_dimensions="4D").outputs[0]
        big = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": .5, "Detail": 5}).outputs[0]
        s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, rng(t, big, .38, .64), "#0A2A38", "#2B6673"), "Roughness": .12, "IOR": 1.33, "Specular IOR Level": .6, "Normal": t.n("ShaderNodeBump", {"Height": nz, "Strength": .5, "Distance": .12}).outputs[0]}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)})
        x = np.linspace(-150, 150, 260); y = river(x); mesh_obj("river", [(a, b + o, -.52) for a, b in zip(x, y) for o in (-4.2, 4.2)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(x) - 1)], w.C, m, smooth=False)

    # ---------- trees
    def bark(w, name, dark, light, rough=.9):
        m, t = new_mat(name); co = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": (26, 26, 2.2)}).outputs[0]
        nz = t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 1.4, "Detail": 5}).outputs[0]; col = mixc(t, rng(t, nz, .36, .64), dark, light); rnd = t.n("ShaderNodeObjectInfo").outputs["Random"]
        col = mixc(t, t.math("MULTIPLY", rnd, .35), col, dark)
        s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": rough, "Specular IOR Level": .2, "Normal": t.n("ShaderNodeBump", {"Height": nz, "Strength": .7, "Distance": .01}).outputs[0]}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)}); return m

    def needles(w):
        m, t = new_mat("needles"); P = t.n("ShaderNodeTexCoord").outputs["Object"]; z = t.n("ShaderNodeSeparateXYZ", {0: P}).outputs[2]; rnd = t.n("ShaderNodeObjectInfo").outputs["Random"]
        out = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: P, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]}, operation="LENGTH").outputs["Value"]
        tip = t.math("DIVIDE", out, t.math("MAXIMUM", t.math("MULTIPLY", t.math("SUBTRACT", 2.05, z), .215), .03)); nz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": P, "Scale": (1, 1, .35)}).outputs[0], "Scale": 55.0, "Detail": 3}).outputs[0]
        col = mixc(t, rng(t, t.math("ADD", tip, t.math("MULTIPLY", t.math("SUBTRACT", nz, .5), .9)), .35, 1.15), mixc(t, rnd, "#0B211C", "#15301F"), mixc(t, rnd, "#2F6444", "#6E8E3E"))
        s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .8, "Specular IOR Level": .2, "Normal": t.n("ShaderNodeBump", {"Height": nz, "Strength": .9, "Distance": .03}).outputs[0]}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)}); return m

    def _trees(w, R, step, fat, near, live, seed):
        r = np.random.RandomState(seed); g = np.arange(-R, R, step); x, y = [q.ravel() for q in np.meshgrid(g, g)]; x, y = x + r.uniform(-.46, .46, len(x)) * step, y + r.uniform(-.46, .46, len(x)) * step
        ok = (np.hypot(x, y) < R) & (np.abs(y - river(x)) > 2.5) & (fbm(x * .09 + 60, y * .09 + 60, 17, 3) > .30)
        if near is not None: ok &= near(x, y)
        x, y = x[ok], y[ok]; n = w.n = len(x); w.xy, w.d = np.column_stack([x, y]), np.hypot(x, y); w.az = np.arctan2(y, x) + r.normal(0, .11, n); w.pos = np.column_stack([x, y, ground_z(x, y)])
        w.size, w.u, w.dur, w.end = r.uniform(.72, 1.22, n), r.rand(n), r.uniform(.34, .62, n), np.radians(r.normal(86.5, 2.2, n)); w.spin, w.lean = r.uniform(0, TAU, n), np.radians(np.abs(r.normal(0, 2.4, n)))
        k = sst(w.core, w.core + 5.0, w.d); w.falls = w.u < k; w.fat = fat; wood = w.bark("wood", *(("#6E6A66", "#C9C6C0") if w.cold else ("#5B4634", "#D9BE96")))
        w.kind = r.randint(0, 2, n); w.bare = []; w.live = []
        for q in range(2):
            i = np.flatnonzero(w.kind == q); w.bare.append((i, Inst(f"bare{q}", w.pos[i], mesh_obj(f"snag{q}", *snag(5 + q, r0=.028 * fat, reach=.10 + .05 * min(fat, 2)), w.C, wood), w.C)))
            if live:
                if q == 0: nm = w.needles()
                w.live.append((i, Inst(f"live{q}", w.pos[i], mesh_obj(f"conifer{q}", *conifer(11 + q, w=(.36, .46)[q], tiers=w.tiers), w.C, nm, smooth=False), w.C)))

    def blast(w, t, r0=0.0, v=22.0):
        w.RF.set(r0 + v * t if abs(t) < 90 else 999 if t > 0 else -99)
        age = t - (w.d - r0) / v + .05 * (w.u - .5); hit = age > 0; u = np.clip(age / w.dur, 0, None)
        f = np.where(u < 1, np.clip(u, 0, 1) ** 2.1, 1 - .07 * np.exp(-5 * (u - 1)) * np.abs(np.sin(8 * (u - 1)))); tilt = np.where(w.falls, w.end, w.lean + .25 * (w.d > w.core) * w.u) * np.where(w.falls, f, sst(0, .5, age))
        shake = np.where(hit & ~w.falls, .10 * np.exp(-3.2 * np.maximum(age, 0)) * np.sin(17 * age), 0); bow = np.where(~hit, .20 * np.exp(-np.maximum(-age, 0) / .05), 0)
        rot = np.column_stack([np.zeros(w.n), tilt + shake + bow, np.where(hit | (bow > .02), w.az, w.spin)]); s = w.size[:, None] * np.ones(3)
        up = np.sin(np.clip(tilt, 0, 1.6)) * .028 * w.fat * w.size; p = w.pos + np.column_stack([np.zeros((w.n, 2)), up * 1.1])
        for i, o in w.bare: o.set(rot[i], np.where(hit[i, None], s[i], 0), p[i])
        for i, o in w.live: o.set(rot[i], np.where(hit[i, None], 0, s[i]), w.pos[i])

    def flash(w, k, sun=1.0, power=5.2e5):
        w.F.set(min(k, 1.0)); w.lamp.data.energy = power * k; w.lamp.hide_render = k < .002; w.sun.data.energy = w.sun0 * sun

    # ---------- the front
    def dust(w, n=620, bits=1500, dark="#5E452F", light="#FFF0D6", span=(0, TAU), seed=8, bit=1.0):
        r = np.random.RandomState(seed); w.pn = n; w.pa = r.uniform(*span, n); w.pl, w.ph, w.ps, w.pk = r.rand(n) ** 1.5, r.rand(n), r.uniform(.6, 1.25, n), r.uniform(-1, 1, n)
        w.puffs = Puffs("dust", n, w.C, dark=dark, light=light, gain=1.0, rough=1.1, fogc=w.fogc, fogk=w.fogk)
        m, t = new_mat("bits"); t.n("ShaderNodeOutputMaterial", {0: fog(t, t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#2E3B22"), 1), "Roughness": 1.0}).outputs[0], w.fogc, w.fogk)})
        w.bn = bits; w.ba, w.bl, w.bh, w.bs, w.br = r.uniform(*span, bits), r.rand(bits), r.rand(bits), r.uniform(.5, 1.6, bits) * bit, r.uniform(0, TAU, (bits, 3)); w.bits = Inst("bitsI", np.zeros((bits, 3)), mesh_obj("bit", *struts([((-.16, 0, 0), (.16, 0, 0)), ((0, 0, 0), (.08, .08, .02))], .022, 4), w.C, m), w.C)

    def front(w, t, r0, v, cam, thick=6.0, high=2.4, alpha=.8, shade=.9, size=1.0):
        rf = r0 + v * t; on = 0 if t < 0 else 1; lag = w.pl * thick; rr = np.maximum(rf - lag + .4, .1); x, y = np.cos(w.pa) * rr, np.sin(w.pa) * rr; z = ground_z(x, y); k = lag / thick
        s = (.7 + 1.7 * k + .012 * rf) * w.ps * size; a = on * alpha * (1 - k) ** 1.1 * sst(0, .07, k + .03) * sst(1.0, 4.0, rf)
        w.puffs.set(np.column_stack([x, y, z + .35 + high * w.ph * (.35 + .65 * k)]), s, a, shade * (.18 + .95 * w.ph ** 1.3) + .16 * (1 - k), w.pk * (1 + 1.2 * t), .5 * t + w.pk, cam, floor=z)
        lag = w.bl * thick * 1.2 - 1.0; rr = np.maximum(rf - lag, .1); x, y = np.cos(w.ba) * rr, np.sin(w.ba) * rr; live = on * (np.sin(np.pi * np.clip((lag + 1) / (thick * 1.2), 0, 1)) > .15)
        w.bits.set(w.br + 9 * t * (w.bh[:, None] + .3), (w.bs * live)[:, None] * np.ones(3), np.column_stack([x, y, ground_z(x, y) + .2 + 3.4 * w.bh * np.sin(np.pi * np.clip((lag + 1) / (thick * 1.2), 0, 1))]))


class Explorer:
    def __init__(s, w, coat="#4A3527", pack="#C98A3C", scale=.1):
        from cavelib import capsule
        s.cap, s.k = capsule, scale; mats = []
        for nm, c, e in (("coat", coat, 0), ("dark", "#1C1A1C", 0), ("fur", "#8A6A4C", 0), ("pack", pack, 0), ("face", "#D8A684", 0)):
            m, t = new_mat("ex" + nm); t.n("ShaderNodeOutputMaterial", {0: fog(t, t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin(c), 1), "Roughness": .85}).outputs[0], w.fogc, w.fogk)}); mats.append(m)
        V, Fc, mi = s.build(0, 1); s.ob = mesh_obj("explorer", V, Fc, w.C, None)
        for m in mats: s.ob.data.materials.append(m)
        s.ob.data.polygons.foreach_set("material_index", mi)

    def build(s, ph, still=0.0):
        P, mi, k = [], [], 1 - still
        def add(m, a, b, ra, rb):
            v, f = s.cap(a, b, ra, rb); P.append((v, f)); mi.extend([m] * len(f))
        hip = np.array((0, 0, .92 + .02 * abs(math.sin(ph)) * k))
        for q in (-1, 1):
            a = .45 * math.sin(ph + (0 if q > 0 else math.pi)) * k; kn = max(0, math.cos(ph + (0 if q > 0 else math.pi))) * .8 * k + .05; h = hip + (q * .1, 0, 0); kp = h + .45 * np.array((0, math.sin(a), -math.cos(a))); ft = kp + .43 * np.array((0, math.sin(a - kn), -math.cos(a - kn)))
            add(1, h, kp, .1, .085); add(1, kp, ft, .09, .085); add(1, ft, ft + (0, .15, 0), .08, .06)
        ch = hip + (0, .05, .50); add(0, hip + (0, 0, -.30), hip + (0, 0, .1), .235, .19); add(0, hip, ch, .19, .21); add(3, hip + (0, -.24, .14), ch + (0, -.23, .0), .17, .16); add(3, ch + (-.16, -.23, .15), ch + (.16, -.23, .15), .085, .085)
        for q in (-1, 1):
            a = (-.45 * math.sin(ph + (0 if q > 0 else math.pi)) * k) if q < 0 else .75 + .12 * math.sin(ph) * k; sh = ch + (q * .25, 0, .06); el = sh + .30 * np.array((q * .18, math.sin(a), -math.cos(a))); ha = el + .27 * np.array((0, math.sin(a + .5), -math.cos(a + .5)))
            add(0, sh, el, .085, .07); add(0, el, ha, .07, .06); add(4, ha, ha + (0, .02, -.05), .05, .045)
            if q > 0: add(2, ha + (0, .04, .45), ha + (.02, .10, -.95 - ha[2] + .95 - .0), .018, .018)
        hd = ch + (0, .03, .33); add(4, hd + (0, .03, -.04), hd + (0, .04, .02), .1, .1); add(2, hd + (0, -.01, .07), hd + (0, 0, .13), .145, .13); add(2, hd + (-.13, 0, .02), hd + (-.13, .01, .08), .05, .05); add(2, hd + (.13, 0, .02), hd + (.13, .01, .08), .05, .05)
        V, Fc = merge(P); return V, Fc, mi

    def pose(s, at, turn=0.0, ph=0.0, still=0.0):
        s.ob.data.vertices.foreach_set("co", s.build(ph, still)[0].astype(np.float32).ravel()); s.ob.data.update(); s.ob.location, s.ob.rotation_euler, s.ob.scale = at, (0, 0, turn), (s.k,) * 3
