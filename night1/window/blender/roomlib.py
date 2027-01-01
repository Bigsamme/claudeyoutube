"""One room with one window over a snowy city, in metres. The window wall is y = 0, the room lies at y < 0, the street 14 m below. Used by hook.py, land.py and payoff.py."""
import json, math, os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
os.chdir(R)
from kit import *
from extras import box, merge, bloom
from sealib import Set, ball, cyl
from rig import Act, Hold

V3 = lambda *p: np.array(p, float)
FAR, SW, SH, SZ = 600.0, 620.0, 460.0, 130.0  # the sky: distance, width, height, middle height
A, B = (-230.0, 226.0), (190.0, 74.0)         # the way of the fireball on it
WX, Z0, Z1 = 1.12, .78, 3.12                  # half width, sill and top of the window


def cue(scene, phrase):
    t = json.load(open("night1/window/src/timing.json", encoding="utf8")); c = t["cuts"][scene]; q = phrase.lower().split(); n = lambda s: "".join(k for k in s.lower() if k.isalnum() or k in "'-")
    W = [n(w["t"]) for w in t["words"]]
    return next(t["words"][i]["s"] - c for i in range(len(W)) if t["words"][i]["s"] >= c - 2 and W[i:i + len(q)] == q)


class Room:
    def __init__(s, person=True, glass=True, exposure=.1, spp=48):
        w = s.w = Set("#9FB0CC", 900, "#5F7FB5", exposure, spp); s.sc, s.c = w.sc, w.c; m = w.mat; s.rs = np.random.RandomState(7)
        s.cam = camera(s.sc, (0, -4, 1.6), (0, 0, 1.6), 50)
        nt = s.sc.world.node_tree
        for n in nt.nodes:
            if n.type == "BACKGROUND": n.inputs[1].default_value = .16
        s.sky(); s.city()
        wall, trim, wood = m("wall", "#4C6A70", .85, noise=.12, col2="#43606A", scale=3), m("trim", "#D9D6CC", .45), m("floor", "#5F3C25", .35, noise=.1, col2="#4A2D1C", scale=2)
        o = lambda name, parts, mat, smooth=False: mesh_obj(name, *merge(parts), s.c, mat, smooth)
        o("wall", [box((-2.55, .15, 1.7), (2.86, .3, 3.8)), box((2.55, .15, 1.7), (2.86, .3, 3.8)), box((0, .15, Z0 / 2 - .05), (2.24, .3, Z0 + .1 - .02)), box((0, .15, 3.37), (2.24, .3, .5))], wall)
        o("sides", [box((-2.6, -3, 1.5), (.1, 6.4, 3.8)), box((2.6, -3, 1.5), (.1, 6.4, 3.8))], wall); o("ceil", [box((0, -3, 3.55), (5.4, 6.8, .1))], m("ceil", "#B9BDBE", .9))
        o("floor", [box((x, -3.2, -.03), (.164, 7, .06)) for x in np.arange(-2.6, 2.7, .16)], wood)
        F = [box((x, .1, (Z0 + Z1) / 2), (.09, .12, Z1 - Z0)) for x in (-WX, WX)] + [box((0, .1, z), (2 * WX, .12, .09)) for z in (Z0, Z1)]; o("frame", F + [box((.0, .1, (Z0 + Z1) / 2), (.085, .11, Z1 - Z0)), box((0, .1, 2.5), (2 * WX, .1, .06))], trim)
        o("sill", [box((0, -.1, Z0 - .05), (2.6, .36, .06))], trim); o("rad", [box((x, -.12, .4), (.085, .13, .5)) for x in np.arange(-.75, .8, .115)], trim, False)
        rug = m("rug", "#8E3B33", .95, noise=.1, col2="#6E2A2A", scale=9); o("rug", [box((0, -2.3, .01), (2.6, 1.9, .02))], rug)
        # a pot on the sill, a table with a cup, a chair
        green, clay = m("leaf", "#3E6B3A", .6, col2="#2C5230", noise=.05), m("clay", "#A4532F", .7); o("pot", [loft([circ(.075, .73 + .02, (.86, -.12)), circ(.1, .93, (.86, -.12))])], clay, True)
        leaves = []
        for i in range(26):
            a, u = s.rs.rand() * math.tau, s.rs.rand() * .9 + .25; q = V3(.86, -.12, .9); d = V3(math.cos(a) * math.cos(u), math.sin(a) * math.cos(u) * .6, math.sin(u)); L = .16 + .16 * s.rs.rand(); e = np.cross(d, (0, 0, 1)); e /= np.linalg.norm(e)
            p = [q, q + d * L * .5 + e * .035, q + d * L + V3(0, 0, -.04), q + d * L * .5 - e * .035]; leaves.append((np.array(p), [(0, 1, 2, 3)]))
        o("leaves", leaves, green)
        s.curt = [s.curtain(-1), s.curtain(1)]; s.pose_curtains(0, -1)
        s.sun = w.light((0, 0, 0), 1, "#FFF0D2", kind="SUN"); s.sun.data.angle = .02
        s.fill = softbox(s.sc, (0, .5, 1.9), (0, -4, 1.0), 2.1, 46, "#9FB9E8"); s.warm = softbox(s.sc, (1.6, -5.5, 2.7), (-.4, -1, .8), 1.6, 95, "#FFB878")
        rod = m("rod", "#2A2421", .4, .6); o("rod", [cyl((-1.75, -.26, 3.3), (1.75, -.26, 3.3), .018, 12)], rod)
        if person: s.person()
        if glass: s.panes()

    # ------------------------------------------------------------ sky with the trail
    def sky(s):
        W_, H_ = 1240, 920; x = np.linspace(-SW / 2, SW / 2, W_)[None, :]; z = np.linspace(SZ - SH / 2, SZ + SH / 2, H_)[:, None]
        st = [(-100, "#F6C9A0"), (0, "#F4BE98"), (40, "#E7A7A0"), (95, "#9C9CC4"), (190, "#4F77B4"), (360, "#1E4481")]; q = np.array([lin(c) for _, c in st]); zz = np.repeat(z, W_, 1)
        rgb = np.stack([np.interp(zz, [a for a, _ in st], q[:, i]) for i in range(3)], -1)
        for i in range(26):  # thin flat clouds near the horizon
            cx, cz, rx, rz = s.rs.uniform(-300, 300), s.rs.uniform(8, 70), s.rs.uniform(40, 110), s.rs.uniform(1.2, 4); g = np.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)) * .4; rgb += (np.array(lin("#FFE2C4")) - rgb) * g[..., None]
        L = math.hypot(B[0] - A[0], B[1] - A[1]); ux, uz = (B[0] - A[0]) / L, (B[1] - A[1]) / L; u = ((x - A[0]) * ux + (z - A[1]) * uz) / L; d = -(x - A[0]) * uz + (z - A[1]) * ux
        t = np.linspace(0, 1, 260); wob = np.cumsum(s.rs.randn(2, 260), 1); k = np.exp(-(((np.arange(31) - 15) / 5) ** 2) / 2); wob = np.stack([np.convolve(w - np.linspace(w[0], w[-1], 260), k / k.sum(), "same") for w in wob]); wid = 1 + .35 * np.interp(u, t, wob[0] / (abs(wob[0]).max() + 1e-6))
        puff = 1 + .10 * np.sin(u * 88 + 2.2 * np.sin(u * 31) + d * .25) * np.sin(u * 41 + 1 - d * .2); r = (1.6 + 4.6 * np.clip(u * 1.5, 0, 1)) * wid * puff; two = np.exp(-((abs(d - 1.0 * np.interp(u, t, wob[1] / (abs(wob[1]).max() + 1e-6))) - r * .95) / (r * .7)) ** 2)
        smoke = np.clip(two * 1.15, 0, 1) * (u > -.02); core = np.exp(-(d / (r * .75)) ** 2)
        im = lambda name, a: (lambda i: (i.pixels.foreach_set(np.concatenate([a, np.ones((*a.shape[:2], 1))], -1).astype(np.float32).ravel()), i.pack(), i)[-1])(bpy.data.images.new(name, W_, H_, float_buffer=True, is_data=True))
        i1, i2 = im("sky", rgb), im("trail", np.stack([smoke, core, np.clip(u, 0, 1)], -1))
        m, n = new_mat("sky"); a = n.n("ShaderNodeTexImage"); a.image = i1; b = n.n("ShaderNodeTexImage"); b.image = i2; sp = n.n("ShaderNodeSeparateColor", {0: b.outputs[0]}); s.head, s.fire, s.dim = [n.n("ShaderNodeValue") for _ in range(3)]
        H, Fv, D = (v.outputs[0] for v in (s.head, s.fire, s.dim)); gap = n.math("SUBTRACT", H, sp.outputs[2]); on = n.math("MULTIPLY", n.math("GREATER_THAN", gap, 0.0), n.math("GREATER_THAN", sp.outputs[2], .001))
        hot = n.math("MULTIPLY", n.math("EXPONENT", n.math("MULTIPLY", gap, -7.0)), Fv); sm = n.math("MULTIPLY", sp.outputs[0], on)
        base = n.n("ShaderNodeEmission", {0: a.outputs[0], 1: D}); pale = n.n("ShaderNodeEmission", {0: (*lin("#FFF1E2"), 1), 1: 1.15}); mx = n.n("ShaderNodeMixShader", {0: sm, 1: base.outputs[0], 2: pale.outputs[0]})
        glow = n.n("ShaderNodeEmission", {0: (*lin("#FFC873"), 1), 1: n.math("MULTIPLY", n.math("MULTIPLY", n.math("ADD", sp.outputs[1], n.math("MULTIPLY", sp.outputs[0], .4)), on), n.math("MULTIPLY", hot, 9.0))})
        n.n("ShaderNodeOutputMaterial", {0: n.n("ShaderNodeAddShader", {0: mx.outputs[0], 1: glow.outputs[0]}).outputs[0]})
        me = mesh_obj("sky", [(-SW / 2, FAR, SZ - SH / 2), (SW / 2, FAR, SZ - SH / 2), (SW / 2, FAR, SZ + SH / 2), (-SW / 2, FAR, SZ + SH / 2)], [(0, 1, 2, 3)], s.c, m, False); uv = me.data.uv_layers.new(name="u"); uv.data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1]); me.visible_shadow = False
        # the ball itself and its halo
        def shine(name, col, k, power):  # an additive disc that faces the window
            m, n = new_mat(name, True); q = n.n("ShaderNodeVectorMath", {0: n.n("ShaderNodeTexCoord").outputs["Object"]}, operation="LENGTH").outputs["Value"]; fc = n.math("MULTIPLY", n.math("POWER", n.math("SUBTRACT", 1.0, q, clamp=True), power), k)
            n.n("ShaderNodeOutputMaterial", {0: n.n("ShaderNodeAddShader", {0: n.n("ShaderNodeEmission", {0: (*lin(col), 1), 1: fc}).outputs[0], 1: n.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]}); o = mesh_obj(name, [(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [(0, 1, 2, 3)], s.c, m, False); o.visible_shadow = False; return o
        s.ball, s.halo = shine("ball", "#FFF6E0", 60, 2.5), shine("halo", "#FFC470", 1.7, 2.2)

    def meteor(s, h, fire, sun=None, dim=1.0):
        """h 0..1 how far the fireball is along its way, fire 0 (only smoke) .. 1, dim: how bright the sky is"""
        s.head.outputs[0].default_value, s.fire.outputs[0].default_value, s.dim.outputs[0].default_value = h, fire, dim
        x, z = A[0] + (B[0] - A[0]) * h, A[1] + (B[1] - A[1]) * h; k = max(fire, 1e-3)
        s.ball.location, s.halo.location = (x * .95, FAR * .95, 1.8 + (z - 1.8) * .95), (x * .8, FAR * .8, 1.8 + (z - 1.8) * .8); s.ball.scale = (17 * k,) * 3; s.halo.scale = (120 * k,) * 3; s.halo.hide_render = s.ball.hide_render = fire < .02
        s.sun.rotation_euler = (V3(0, -1.6, .1) - V3(x * .012, FAR * .012, z * .0125 + 1.6)).view(np.ndarray).tolist() and (Vector((0, -1.8, 0)) - Vector((x * .012, 7.2, z * .012 + 1.9))).to_track_quat("-Z", "Y").to_euler()
        s.sun.data.energy = (sun if sun is not None else 9.0) * fire

    # ------------------------------------------------------------ the city
    def city(s):
        m = s.w.mat; snow = m("snow", "#C9D8F0", .9, emit=.42); walls = [m(f"b{i}", c, .9, emit=.16) for i, c in enumerate(("#8D7F7C", "#7E8794", "#A08C7C", "#6F7887"))]; dark, lit = m("wd", "#26344A", .25), m("wl", "#FFC670", .5, emit=2.4); G = -14.0; W = [[] for _ in walls]; D, L, S = [], [], []
        def block(x, y, w, h, i, turn=0):
            W[i].append(box((x, y + 6, G + h / 2), (w, 12, h))); S.append(box((x, y + 6, G + h + .25), (w + .5, 12.5, .5)))
            nx, nz = int(w / 3.1), int(h / 2.9)
            for a in range(nx):
                for b in range(nz):
                    X, Z = x - w / 2 + (a + .5) * w / nx, G + (b + .55) * h / nz; (L if s.rs.rand() < .3 else D).append((np.array([(X - .72, y - .05, Z - .7), (X + .72, y - .05, Z - .7), (X + .72, y - .05, Z + .7), (X - .72, y - .05, Z + .7)]), [(0, 1, 2, 3)]))
        for x, y, w, h, i in ((-34, 52, 34, 11.5, 0), (15, 66, 38, 11.5, 2), (-52, 105, 44, 26, 1), (4, 118, 26, 27, 3), (48, 120, 40, 15, 0), (-14, 172, 56, 20, 2), (58, 180, 30, 28, 1), (-84, 190, 50, 28, 3), (-34, 250, 60, 27, 0), (30, 262, 44, 16, 2), (92, 256, 44, 27, 3), (-120, 280, 60, 16, 1), (-70, 350, 80, 27, 2), (20, 360, 66, 28, 1), (110, 360, 60, 28, 0)): block(x, y, w, h, i)
        for i, p in enumerate(W): mesh_obj(f"blk{i}", *merge(p), s.c, walls[i], False)
        mesh_obj("snow", *merge(S + [box((0, 260, G - .5), (900, 700, 1))]), s.c, snow, False); mesh_obj("wd", *merge(D), s.c, dark, False); mesh_obj("wl", *merge(L), s.c, lit, False)
        ch = m("chim", "#A5746A", .9); mesh_obj("chim", *merge([cyl((-60, 420, G), (-60, 420, 48), 4.2, 20), cyl((-44, 430, G), (-44, 430, 40), 3.8, 20), cyl((86, 430, G), (86, 430, 52), 4.4, 20)]), s.c, ch)
        tr = m("tree", "#3A3440", .9); T = []
        for i in range(34):
            x, y = s.rs.uniform(-60, 60), s.rs.uniform(24, 44); h = s.rs.uniform(4, 7); T.append(cyl((x, y, G), (x, y, G + h), .12, 6))
            for j in range(9): a = s.rs.rand() * math.tau; z = G + h * (.4 + .06 * j); T.append(cyl((x, y, z), (x + math.cos(a) * 1.5, y + math.sin(a), z + 1.5), .05, 5))
        mesh_obj("trees", *merge(T), s.c, tr)

    # ------------------------------------------------------------ curtains, glass, the person
    def curtain(s, side):
        n, k = 90, 26; m = s.w.mat("curtain" + str(side), "#B98A4E", .9, noise=.05, col2="#A5763F", scale=5); F = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(k - 1) for j in range(n - 1)]
        return side, n, k, mesh_obj(f"curt{side}", np.zeros((n * k, 3)), F, s.c, m, True)
    def pose_curtains(s, f, t):
        """t: seconds since the blast, below 0 = hanging still"""
        for side, n, k, o in s.curt:
            u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, k)); x = side * (1.62 - .46 * u); y = -.26 + .045 * np.sin(u * 50) * (.6 + .4 * v); z = 3.3 - 3.1 * v; q = v ** 1.3
            y += .012 * math.sin(f / 19) * v
            if t > 0: g = (1 - math.exp(-t * 7)) * math.exp(-t * .5); y = y - g * q * (1.55 + .3 * np.sin(u * 9 + t * 8)); z = z + g * q ** 2 * (1.15 + .25 * np.sin(u * 7 + t * 6)); x = x + side * .1 * g * q * np.sin(u * 5 + 5 * t)
            o.data.vertices.foreach_set("co", np.stack([x, y, z], -1).reshape(-1)); o.data.update()
    def glassmat(s):
        m, t = new_mat("glass", True); f = t.math("POWER", t.n("ShaderNodeLayerWeight", {0: .4}).outputs["Facing"], 2.0); g = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#DCEBF5"), 1), "Roughness": .05, "Emission Color": (*lin("#BFD9EE"), 1), "Emission Strength": .5}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: t.math("ADD", t.math("MULTIPLY", f, .8), .1, clamp=True), 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: g}).outputs[0]}); return m
    def panes(s): pass
    def shards(s, n=130):
        rs = np.random.RandomState(12); P = []; poly = []
        for x0, x1, z0, z1, c in ((-WX + .05, -.04, Z0 + .05, 2.47, n), (.04, WX - .05, Z0 + .05, 2.47, n), (-WX + .05, -.04, 2.53, Z1 - .05, n // 3), (.04, WX - .05, 2.53, Z1 - .05, n // 3)):
            hub = (x0 + x1) / 2 + rs.uniform(-.1, .1), (z0 + z1) / 2; q = np.column_stack([np.clip(hub[0] + rs.randn(c) * .3, x0 + .01, x1 - .01), np.clip(hub[1] + rs.randn(c) * .42, z0 + .01, z1 - .01)])
            for i in range(c):
                g = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
                for j in range(c):
                    if i == j or not g: continue
                    nx, nz = q[j] - q[i]; mid = (q[j] + q[i]) / 2; k = nx * mid[0] + nz * mid[1]; out = []
                    for a in range(len(g)):
                        p, r = g[a], g[(a + 1) % len(g)]; dp, dr = nx * p[0] + nz * p[1] - k, nx * r[0] + nz * r[1] - k
                        if dp <= 0: out.append(p)
                        if dp * dr < 0: w = dp / (dp - dr); out.append((p[0] + (r[0] - p[0]) * w, p[1] + (r[1] - p[1]) * w))
                    g = out
                if len(g) > 2: poly.append(np.array(g))
        V, F, s.own, s.mid, sides = [], [], [], [], []; b = 0
        for i, g in enumerate(poly):
            m = g.mean(0); k = len(g); V += [(x, .098, z) for x, z in g] + [(x, .104, z) for x, z in g]; F += [tuple(range(b, b + k)), tuple(range(b + 2 * k - 1, b + k - 1, -1))]; sides += [0, 0]
            for a in range(k): F.append((b + a, b + (a + 1) % k, b + k + (a + 1) % k, b + k + a)); sides.append(1)
            s.own += [i] * (2 * k); s.mid.append((m[0], .1, m[1])); b += 2 * k
        s.V0, s.own, s.mid = np.array(V), np.array(s.own), np.array(s.mid); N = len(s.mid)
        o = s.sh = mesh_obj("shards", s.V0, F, s.c, s.glassmat(), False); e, t = new_mat("edge"); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {0: (*lin("#DDF1FF"), 1), 1: 1.5}).outputs[0]}); o.data.materials.append(e); o.data.polygons.foreach_set("material_index", sides); o.visible_shadow = False
        r = rs.rand(N, 4); s.vel = np.column_stack([s.mid[:, 0] * 1.5 + rs.randn(N) * .7, -(2.6 + 5.5 * r[:, 0] ** 1.4), (s.mid[:, 2] - 1.6) * 1.1 + .9 + rs.randn(N) * .8]); ax = rs.randn(N, 3); s.ax = ax / np.linalg.norm(ax, axis=1)[:, None]; s.spin = rs.uniform(2, 11, N); s.delay = .02 * np.hypot(s.mid[:, 0], s.mid[:, 2] - 1.6)
        v, f = ico(1); M = 900; s.bitv = np.column_stack([rs.randn(M) * 1.3, -(1.5 + 7.5 * rs.rand(M)), rs.randn(M) * 1.2 + .6]); s.bit0 = np.column_stack([rs.uniform(-WX, WX, M), np.full(M, .09), rs.uniform(Z0, Z1, M)]); sz = .003 + .011 * rs.rand(M) ** 3; s.bshape = (v[None] * sz[:, None, None] * rs.uniform(.4, 1.6, (M, 1, 3))); s.bits = mesh_obj("bits", (s.bshape + s.bit0[:, None]).reshape(-1, 3), [tuple(np.array(q) + i * len(v)) for i in range(M) for q in f], s.c, e, False); s.bits.visible_shadow = False
    def blast(s, t, slow=.3):
        """t: seconds since the window gave way; the shards fly in slow motion"""
        g = lambda T: T * slow
        T = np.maximum(0, g(t) - s.delay * slow * 1.5); C = s.mid + s.vel * T[:, None] * .97; C[:, 2] -= 4.9 * T ** 2; low = C[:, 2] < .03; C[low, 2] = .03
        a = s.spin * T; a[low] = 0; K = s.ax[s.own]; P = s.V0 - s.mid[s.own]; ca, sa = np.cos(a)[s.own][:, None], np.sin(a)[s.own][:, None]; Q = P * ca + np.cross(K, P) * sa + K * (K * P).sum(1)[:, None] * (1 - ca)
        bulge = -.05 * max(0, 1 + t / .1) * np.exp(-((s.V0[:, 0] / .9) ** 2 + ((s.V0[:, 2] - 1.6) / .8) ** 2)) if -.1 < t <= 0 else 0; X = C[s.own] + Q; X[:, 1] += bulge
        s.sh.data.vertices.foreach_set("co", X.reshape(-1)); s.sh.data.update(); s.bits.hide_render = t <= 0; s.sh.hide_render = t < -.08  # whole panes are invisible; the cracks show for two frames
        if t > 0: T = g(t); q = s.bit0 + s.bitv * T; q[:, 2] = np.maximum(.01, q[:, 2] - 4.9 * T * T); s.bits.data.vertices.foreach_set("co", (s.bshape + q[:, None]).reshape(-1)); s.bits.data.update()
    def person(s, x=-.27, y=-.52):
        def chain(pts, rads):
            out = []
            for i, (p, r) in enumerate(zip(pts, rads)):
                p = np.array(p, float); out.append(ball(p, r, 3))
                if i: q, k = np.array(pts[i - 1], float), rads[i - 1]; out += [ball(q + (p - q) * t, k + (r - k) * t, 3) for t in np.linspace(0, 1, 10)[1:-1]]
            return out
        s.man = link(bpy.data.objects.new("person", None), s.c); s.man.location = (x, y, 0)
        def skin(name, parts, mat, vox=.013, sm=6):
            o = mesh_obj(name, *merge(parts), s.c, mat, True, s.man); r = o.modifiers.new("r", "REMESH"); r.mode, r.voxel_size, r.use_smooth_shade = "VOXEL", vox, True; q = o.modifiers.new("s", "SMOOTH"); q.factor, q.iterations = .5, sm
        wool, jeans, hair, flesh = s.w.mat("wool", "#B5472C", .95, noise=.2, col2="#94361F", scale=14), s.w.mat("jeans", "#27344E", .9, noise=.1, col2="#1E2A40", scale=9), s.w.mat("hair", "#2B1B13", .55, noise=.3, col2="#3B261A", scale=20), s.w.mat("flesh", "#C98F6E", .6)
        torso = [ball((dx, 0, z), r, 3) for z, w_, r in ((.96, .075, .115), (1.04, .07, .115), (1.12, .07, .118), (1.20, .078, .122), (1.28, .088, .124), (1.35, .095, .115), (1.41, .09, .09)) for dx in np.linspace(-w_, w_, 5)]
        neck = chain([(0, .0, 1.44), (0, .01, 1.53)], [.062, .056]); arm, rest = [chain([(q * .185, 0, 1.40), (q * .30, -.02, 1.14), (q * .335, .24, .93)], [.068, .056, .043]) for q in (1, -1)]
        skin("sweater", torso + arm + rest + chain([(-.09, 0, 1.45), (.09, 0, 1.45)], [.062, .062]), wool)
        skin("legs", chain([(-.085, 0, .93), (-.095, .01, .5), (-.1, -.01, .08)], [.108, .076, .055]) + chain([(.085, 0, .93), (.095, .02, .5), (.105, .0, .08)], [.108, .076, .055]) + [ball((0, 0, .96), .115, 3)], jeans)
        skin("skin", neck + chain([(.335, .24, .93), (.34, .34, .85)], [.036, .034]) + chain([(-.335, .24, .93), (-.34, .34, .85)], [.036, .034]) + [ball((0, .02, 1.63), .092, 3), ball((-.093, .02, 1.62), .02, 2), ball((.093, .02, 1.62), .02, 2)], flesh, .009, 4)
        skin("hair", [ball((0, .0, 1.665), .104, 4), ball((0, -.018, 1.63), .1, 4), ball((0, -.03, 1.585), .082, 3)], hair, .008, 3)


def circ(r, z, c=(0, 0), n=40): a = np.arange(n) * math.tau / n; return np.column_stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a), np.full(n, z)])


NEAR = Hold((-.03, -.25, 2.0), 3.7, az=3, up=-3, fov=50)  # window_person: right behind the person, the first and the last picture of the film
H0 = .50  # where the fireball is in that picture
