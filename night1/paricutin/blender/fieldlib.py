"""Paricutin: a dry February cornfield and the cone that comes up in it. EEVEE, 1 unit = 10 m, the crack runs through the origin.
Field(near, hills)   sky, ground with furrows, corn stalks, blue hills            .ash(r)  radius of the black ash on the ground (stalks inside r0 are buried)
Cone(w)              .set(h, heat)  cinder cone of height h, foot under the ground  Plume / Sparks  smoke column and glowing rocks from a vent at height z
Farmer(w)            1.7 m man in white clothes and a straw hat, pose(at, turn, phase, still)"""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from kit import *
from extras import *
from medlib import fbm, sst, rng, mixc, Puffs, fast_mesh
from taiga import Inst, Explorer
from rig import Act, Hold

HAZE = "#E9C9A0"


def corn(seed, h=.21):
    """a dry stalk with hanging leaves, a cob and a tassel"""
    r = np.random.RandomState(seed); top = np.array((r.uniform(-.02, .02), r.uniform(-.02, .02), h)); parts = [struts([((0, 0, -.02), tuple(top))], .0032, 5)]
    for i in range(8):
        q = .16 + .74 * i / 7; a = i * 2.6 + r.uniform(-.5, .5); p = top * q; L = r.uniform(.07, .115) * (1.15 - .5 * q); d = np.array((math.cos(a), math.sin(a), 0)); s = np.array((-d[1], d[0], 0)); V = []
        for u in np.linspace(0, 1, 5): c = p + d * L * u + np.array((0, 0, L * (.75 * u - 1.5 * u * u))); wd = .0085 * (1 - u) ** .6 * (.6 + u * 1.2) + .0006; V += [c + s * wd, c - s * wd]
        parts.append((np.array(V), [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(4)]))
    c = top * .55; parts.append(struts([(tuple(c), tuple(c + (.012, .004, .035)))], .007, 6))
    parts.append(struts([(tuple(top), tuple(top + (math.cos(k * 1.3) * .014, math.sin(k * 1.3) * .014, .038))) for k in range(5)], .0014, 3)); return merge(parts)


class Field:
    def __init__(w, size=11.0, step=(.085, .055), hills=True, samples=20, exposure=0.0, sun=(-.72, -.34, .36), free=None, fogk=210.0, ground=None, haze=HAZE, corn_at=(0, 0)):
        w.sc, w.C = sc, C = setup("EEVEE", int(os.environ.get("SPP", samples)), "AgX - Medium High Contrast", exposure, size=(1080, 1920)); sc.eevee.use_raytracing = False; sc.eevee.shadow_pool_size = "1024"
        w.T, w.A, w.fogc, w.fogk, w.gz = Clock(), Clock(), lin(haze), fogk, ground or (lambda x, y: 0 * x); w.at = corn_at
        t = NT(sc.world.node_tree); d = t.n("ShaderNodeTexCoord").outputs["Generated"]; z = t.n("ShaderNodeSeparateXYZ", {0: d}).outputs[2]
        rp = t.n("ShaderNodeValToRGB", {0: t.math("MAXIMUM", z, 0.0)}); e = rp.color_ramp.elements; e.new(.5); e.new(.6)
        for q, (p, c) in zip(e, [(0, "#FFD9A0"), (.09, "#F3CFA8"), (.30, "#7FB4D2"), (1, "#2566A8")]): q.position, q.color = p, (*lin(c), 1)
        cl = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": d, "Scale": (1.5, 1.5, 7)}).outputs[0], "Scale": 1.9, "Detail": 7, "Roughness": .58}).outputs[0]
        seen = t.n("ShaderNodeBackground", {"Color": mixc(t, t.math("MULTIPLY", rng(t, cl, .52, .74), .6), rp.outputs[0], "#FFF0DC"), "Strength": 1.0}).outputs[0]; amb = t.n("ShaderNodeBackground", {"Color": (*lin("#8DB0D4"), 1), "Strength": .55}).outputs[0]
        lp = t.n("ShaderNodeLightPath"); t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: lp.outputs["Is Camera Ray"], 1: amb, 2: seen}).outputs[0]})
        ld = bpy.data.lights.new("sun", "SUN"); ld.energy, ld.color, ld.angle = 4.6, lin("#FFD29A"), .015; w.sun = link(bpy.data.objects.new("sun", ld), C); w.sun.rotation_euler = Vector(sun).to_track_quat("Z", "Y").to_euler()
        w._ground(size)
        r = np.random.RandomState(4); gx, gy = np.meshgrid(np.arange(-size, size, step[0]), np.arange(-size, size, step[1])); x, y = gx.ravel(), gy.ravel(); x = x + r.normal(0, .007, len(x)); y = y + r.uniform(-.02, .02, len(y)); ok = (np.maximum(np.abs(x), np.abs(y)) < size) & (r.rand(len(x)) < .93)
        if free is not None: ok &= ~free(x, y)
        x, y = x[ok] + corn_at[0], y[ok] + corn_at[1]; w.cx, w.cy = x, y; w.k = r.randint(0, 3, len(x)); w.cs = r.uniform(.78, 1.18, len(x)); w.rot = np.column_stack([r.normal(0, .07, len(x)), r.normal(0, .07, len(x)), r.uniform(0, TAU, len(x))])
        m, t = new_mat("corn"); rnd = t.n("ShaderNodeObjectInfo").outputs["Random"]; zz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Object"]}).outputs[2]
        col = mixc(t, rng(t, zz, 0, .2), mixc(t, rnd, "#6B4A22", "#8A6A30"), mixc(t, rnd, "#D9A94E", "#EBCB7E")); b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .75, "Specular IOR Level": .2}).outputs[0]
        tr = t.n("ShaderNodeBsdfTranslucent", {0: col}).outputs[0]; t.n("ShaderNodeOutputMaterial", {0: fog(t, t.n("ShaderNodeMixShader", {0: .3, 1: b, 2: tr}).outputs[0], w.fogc, w.fogk)})
        w.corn = [(i, Inst(f"corn{q}", np.column_stack([x[i], y[i], w.gz(x[i], y[i])]), mesh_obj(f"stalk{q}", *corn(q + 2), C, m, smooth=False), C)) for q in range(3) for i in [np.flatnonzero(w.k == q)]]
        w.stalks(lambda x, y: np.zeros(len(x)), lambda x, y: np.ones(len(x)))
        w.cam = camera(sc, (0, -30, 5), (0, 0, 2), fov=46); w.cam.data.clip_start, w.cam.data.clip_end = .02, 2500; bloom(sc, 1.1, 6); w.T.set(0); w.A.set(0)

    def _ground(w, size):
        m, t = new_mat("ground"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; ns = lambda s, d=6: t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": s, "Detail": d, "Roughness": .6}).outputs[0]
        a, b, c = ns(.05, 5), ns(1.3), ns(14.0, 4); sp = t.n("ShaderNodeSeparateXYZ", {0: P}).outputs
        cell = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeMapping", {"Vector": P, "Rotation": (0, 0, .35), "Scale": (.036, .06, 0)}).outputs[0], "Scale": 1.0, "Randomness": .75}).outputs["Color"]; cv = t.n("ShaderNodeSeparateXYZ", {0: cell}).outputs[0]
        far = mixc(t, rng(t, cv, .25, .4), mixc(t, b, "#86824A", "#AE9C5C"), mixc(t, rng(t, cv, .55, .7), "#C9A35A", mixc(t, b, "#6C7040", "#565F38"))); far = mixc(t, t.math("MULTIPLY", rng(t, a, .52, .60), .85), far, "#3E4F2F")
        soil = mixc(t, rng(t, t.math("ADD", t.math("MULTIPLY", b, .5), t.math("MULTIPLY", c, .5)), .38, .62), "#38261B", "#7B5D42"); dx, dy = t.math("SUBTRACT", sp[0], w.at[0]), t.math("SUBTRACT", sp[1], w.at[1]); r8 = t.math("MAXIMUM", t.math("ABSOLUTE", dx), t.math("ABSOLUTE", dy))
        vd = t.n("ShaderNodeCameraData").outputs["View Distance"]; soil = mixc(t, t.math("MULTIPLY", rng(t, vd, 26, 48), .9), soil, mixc(t, c, "#93713A", "#C9A152")); col = mixc(t, rng(t, r8, size + .7, size + .1), far, soil); r = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: P, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]}, operation="LENGTH").outputs["Value"]
        k = t.math("DIVIDE", t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", b, .5), t.math("MULTIPLY", w.A.of(t), .7))), t.math("MAXIMUM", w.A.of(t), .01)); col = mixc(t, t.math("MULTIPLY", rng(t, k, 1.25, .7), .96), col, mixc(t, c, "#171517", "#37322F"))
        row = t.math("SINE", t.math("MULTIPLY", dx, TAU / .085)); hgt = t.math("ADD", t.math("MULTIPLY", c, .5), t.math("MULTIPLY", t.math("MULTIPLY", row, .5), rng(t, r8, size + .3, size)))
        s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .95, "Specular IOR Level": .1, "Normal": t.n("ShaderNodeBump", {"Height": hgt, "Strength": .7, "Distance": .03}).outputs[0]}).outputs[0]; t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)})
        n = 700; g = np.sign(np.linspace(-1, 1, n)) * np.abs(np.linspace(-1, 1, n)) ** 2.0 * 900; gx, gy = np.meshgrid(g, g); w.ground = fast_mesh("ground", np.column_stack([gx.ravel(), gy.ravel(), w.gz(gx, gy).ravel()]), n, n, w.C, m)

    def stalks(w, lift, grow):
        """lift(x, y): height of the ground under each stalk, grow(x, y): 0..1 size"""
        for i, o in w.corn: x, y = w.cx[i], w.cy[i]; k = np.clip(grow(x, y), 0, 1) * w.cs[i]; o.set(w.rot[i], np.repeat(k[:, None], 3, 1), np.column_stack([x, y, w.gz(x, y) + lift(x, y)]))


def hills(x, y, far=(120, 420), top=75):
    d = np.hypot(x, y); return top * sst(*far, d) * fbm(x * .006 + 30, y * .006 + 30, 8, 5) ** 1.6 + 1.2 * sst(56, 120, d) * (fbm(x * .03 + 9, y * .03 + 9, 3, 4) - .5)


def cinder(w, HEAT, name="cinder", old=False):
    m, t = new_mat(name); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; at = lambda n: t.n("ShaderNodeAttribute", attribute_name=n).outputs["Fac"]; q = t.n("ShaderNodeTexCoord").outputs["Object"]
    a, b, c = (t.n("ShaderNodeTexNoise", {"Vector": q, "Scale": s, "Detail": 7, "Roughness": .62}).outputs[0] for s in (2.5, 11.0, 60.0)); mixn = t.math("ADD", t.math("MULTIPLY", b, .55), t.math("MULTIPLY", c, .45))
    col = mixc(t, rng(t, mixn, .36, .66), "#1B181A", "#5A4C45"); col = mixc(t, t.math("MULTIPLY", rng(t, a, .52, .70), .55), col, "#6E3E2A")
    hot = t.math("MULTIPLY", t.math("ADD", at("glow"), t.math("MULTIPLY", t.math("MULTIPLY", rng(t, c, .60, .68), at("up")), .9)), HEAT.of(t)); em = mixc(t, t.math("MINIMUM", hot, 1.0), (1.0, .05, .003, 1), (1.0, .30, .02, 1))
    s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .95, "Specular IOR Level": .12, "Emission Color": em, "Emission Strength": t.math("MULTIPLY", hot, 5.0), "Normal": t.n("ShaderNodeBump", {"Height": mixn, "Strength": .8, "Distance": .025}).outputs[0]}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: fog(t, s, w.fogc, w.fogk)}); return m


class Cone:
    """unit cinder cone (height 1, foot radius 2.05: slopes of about 32 degrees), scaled to its height"""
    FOOT = 2.05

    def __init__(s, w, mat, nr=150, na=300, seed=3, name="cone"):
        u = np.linspace(0, 1, nr) ** .85 * 2.35; a = np.linspace(0, TAU, na, endpoint=False); U, A = np.meshgrid(u, a, indexing="ij"); x, y = U * np.cos(A), U * np.sin(A); rim = .36 * (1 + .10 * np.sin(A * 2 + 1) + .05 * np.sin(A * 5))
        z = np.where(U > rim, 1 - (U - rim) / (s.FOOT - .36) * 1.0, 1 - .34 * (1 - (U / rim) ** 2)); z = np.where(U > 1.55, z + .055 * ((U - 1.55) / .5) ** 2, z); z = z - .04 * np.exp(-((U - rim) / .05) ** 2)
        z = z + .035 * (fbm(x * 2.2 + 20, y * 2.2 + 20, seed, 5) - .5) * sst(.2, .6, U) - .028 * np.abs(np.sin(A * 17 + 3 * fbm(x + 9, y + 9, seed + 2, 3))) * sst(.45, 1.1, U) * sst(2.1, 1.5, U); z = z - .30 * sst(1.95, 2.35, U)
        V = np.column_stack([x.ravel(), y.ravel(), z.ravel()]); i = np.arange(nr * na).reshape(nr, na); j = np.roll(i, -1, 1); F = np.stack([i[:-1], i[1:], j[1:], j[:-1]], -1).reshape(-1, 4)
        s.ob = mesh_obj(name, V, F.tolist(), w.C, mat); me = s.ob.data; s.V = V
        for n, v in (("glow", np.exp(-(U / (rim * .62)) ** 4) * 1.0), ("up", sst(.15, .95, z) * sst(1.5, .3, U))): me.attributes.new(n, "FLOAT", "POINT").data.foreach_set("value", v.astype(np.float32).ravel())

    def set(s, h, squash=1.0): s.ob.hide_render = h < .02; s.ob.scale = (h * squash, h * squash, h)


class Plume:
    """leaning ash column from (0, 0, z): set(sec, z, size, height, strength, cam)"""
    def __init__(s, w, n=230, dark="#2E2A2E", light="#CDB9A8", seed=2, name="plume"):
        r = np.random.RandomState(seed); s.p = Puffs(name, n, w.C, dark=dark, light=light, light2d=(-.8, .35), gain=.92, fogc=w.fogc, fogk=w.fogk * 1.6); s.u, s.a, s.q, s.s, s.sp = r.rand(n), r.uniform(0, TAU, n), np.sqrt(r.rand(n)), r.uniform(.7, 1.35, n), r.uniform(0, TAU, n)

    def set(s, sec, z, size, tall, k, cam, rate=.055, lean=.32, at=(0, 0)):
        u = (s.u + sec * rate) % 1.0; h = u ** .85; w = size * (.45 + 2.6 * h ** 1.15); a = s.a + sec * .15
        pos = np.column_stack([at[0] + np.cos(a) * s.q * w * .8 + lean * tall * h ** 1.7, at[1] + np.sin(a) * s.q * w * .8, z + tall * h]); s.p.set(pos, size * s.s * (.55 + 1.9 * h), k * sst(0, .05, u) * sst(1, .72, u), .34 + .30 * h, s.sp + sec * .1, sec * .25, cam)


class Sparks:
    """glowing rocks on ballistic arcs with a tail, unit size: scaled by `size`"""
    def __init__(s, w, n=150, seed=5, name="spark"):
        r = np.random.RandomState(seed); s.n = n; a, e = r.uniform(0, TAU, n), np.radians(r.uniform(56, 88, n)); s.v = np.column_stack([np.cos(a) * np.cos(e), np.sin(a) * np.cos(e), np.sin(e)]) * r.uniform(1.0, 2.1, n)[:, None]; s.t, s.w = r.rand(n), r.uniform(.012, .042, n)
        m, t = new_mat(name); g = t.n("ShaderNodeAttribute", attribute_name="age").outputs["Fac"]; em = mixc(t, g, (1.0, .42, .06, 1), (1.0, .05, .003, 1)); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": em, "Strength": t.math("MULTIPLY", t.math("SUBTRACT", 1.15, g), 5.0)}).outputs[0]})
        S = 5; F = [(i * S * 3 + j * 3 + q, i * S * 3 + j * 3 + (q + 1) % 3, i * S * 3 + (j + 1) * 3 + (q + 1) % 3, i * S * 3 + (j + 1) * 3 + q) for i in range(n) for j in range(S - 1) for q in range(3)]; s.ob = mesh_obj(name, np.zeros((n * S * 3, 3)), F, w.C, m); s.ob.visible_shadow = False; s.ob.data.attributes.new("age", "FLOAT", "POINT")

    def set(s, sec, z, size, k=1.0, at=(0, 0), life=2.6):
        a = (s.t + sec / life) % 1.0; q = np.clip(a[:, None] * 2.0 - np.linspace(0, .11, 5)[None], 0, None); c = s.v[:, None] * q[..., None]; c[..., 2] -= 1.25 * q ** 2; c = c * size + np.array((*at, z)); d = c[:, 0] - c[:, -1]; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-6
        e1 = np.cross(d, (.13, 1, .2)); e1 /= np.linalg.norm(e1, axis=1)[:, None] + 1e-6; e2 = np.cross(d, e1); w = (s.w * size * (s.t < k))[:, None] * np.array([.35, 1, .75, .45, .05]); g = np.arange(3) * TAU / 3
        s.ob.data.vertices.foreach_set("co", (c[:, :, None] + w[..., None, None] * (np.cos(g)[None, None, :, None] * e1[:, None, None] + np.sin(g)[None, None, :, None] * e2[:, None, None])).astype(np.float32).ravel()); s.ob.data.attributes["age"].data.foreach_set("value", np.repeat(a, 15).astype(np.float32)); s.ob.data.update()


class Farmer(Explorer):
    """white cotton shirt and trousers, red sash, straw hat"""
    def __init__(s, w, scale=.1):
        from cavelib import capsule
        s.cap, s.k = capsule, scale; mats = []
        for nm, c in (("shirt", "#F2EBDD"), ("trousers", "#E4DAC6"), ("hat", "#E0B25A"), ("sash", "#B8392B"), ("skin", "#A8704C")):
            m, t = new_mat("fa" + nm); t.n("ShaderNodeOutputMaterial", {0: fog(t, t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin(c), 1), "Roughness": .85}).outputs[0], w.fogc, w.fogk)}); mats.append(m)
        V, F, mi = s.build(0, 1); s.ob = mesh_obj("farmer", V, F, w.C, None); [s.ob.data.materials.append(m) for m in mats]; s.ob.data.polygons.foreach_set("material_index", mi)

    def build(s, ph, still=0.0):
        P, mi, k = [], [], 1 - still
        def add(m, a, b, ra, rb): v, f = s.cap(np.array(a, float), np.array(b, float), ra, rb); P.append((v, f)); mi.extend([m] * len(f))
        hip = np.array((0, 0, .90 + .02 * abs(math.sin(ph)) * k))
        for q in (-1, 1):
            p = ph + (0 if q > 0 else math.pi); a = .5 * math.sin(p) * k; kn = max(0, math.cos(p)) * .9 * k + .04; h = hip + (q * .1, 0, 0); kp = h + .43 * np.array((0, math.sin(a), -math.cos(a))); ft = kp + .42 * np.array((0, math.sin(a - kn), -math.cos(a - kn)))
            add(1, h, kp, .105, .085); add(1, kp, ft, .09, .075); add(4, ft, ft + (0, .14, 0), .055, .045)
        ch = hip + (0, .04 * k, .48); add(0, hip, ch, .165, .20); add(3, hip + (-.05, 0, .04), hip + (.05, 0, .04), .175, .175)
        for q in (-1, 1):
            p = ph + (0 if q > 0 else math.pi); a = -.5 * math.sin(p) * k + .12 * still; sh = ch + (q * .23, 0, .05); el = sh + .28 * np.array((q * .22, math.sin(a), -math.cos(a))); ha = el + .25 * np.array((0, math.sin(a + .5), -math.cos(a + .5))); add(0, sh, el, .075, .062); add(0, el, ha, .062, .05); add(4, ha, ha + (0, .01, -.05), .045, .04)
        hd = ch + (0, .02, .31); add(4, hd + (0, .01, -.05), hd + (0, .02, .02), .095, .098); add(2, hd + (0, 0, .07), hd + (0, 0, .17), .105, .075); add(2, hd + (0, 0, .055), hd + (0, 0, .062), .27, .27); V, F = merge(P); V = np.array(V)
        hat = np.zeros(len(V), bool); n = len(s.cap(np.zeros(3), np.array((0, 0, .1)), .1, .1)[0]); hat[-n:] = True; c = hd + (0, 0, .06); V[hat, 2] = c[2] + (V[hat, 2] - c[2]) * .09 + .035 * (np.hypot(V[hat, 0] - c[0], V[hat, 1] - c[1]) / .27) ** 3; return V, F, mi
