"""The Cave of Crystals, metres, x right, y into the cave, z up. EEVEE. Used by cave.py, glide.py and flood.py.
Cave(look) builds walls, giant selenite beams, small crystals and lights. look: "warm" (orange lamps), "white" (cold bright lamps), "wet" (warm above the water, turquoise below).
c.view(loc, target, fov, roll) poses the camera; c.level(z) moves the water; person(...) + Person.pose(...) = a tiny walking caver.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "templates", "blender"))
from kit import *
from extras import *

LOOKS = {
    "warm": dict(fog="#D98A2E", fs=.26, k=40, deep="#FF8412", mid="#F6E2C2", pale="#FFFDF8", rock="#2E150A", rock2="#8A4A1E", key="#F4F7FF", fill="#FF9A38", back="#FFB85A", exp=.2),
    "white": dict(fog="#A9D2EE", fs=.32, k=40, deep="#4F9BD6", mid="#CFE6F5", pale="#FFFFFF", rock="#1E1A20", rock2="#6E5A54", key="#FFFFFF", fill="#BFE0FF", back="#FFD9A0", exp=.2),
    "wet": dict(fog="#D98A2E", fs=.26, k=40, deep="#FF8412", mid="#F6E2C2", pale="#FFFDF8", rock="#2E150A", rock2="#8A4A1E", key="#F4F7FF", fill="#FF9A38", back="#FFB85A", exp=.2),
}
C4 = lambda h: (*lin(h), 1)


def mixc(t, k, a, b, **p):
    f = lambda c: c if isinstance(c, bpy.types.NodeSocket) else C4(c)
    return t.n("ShaderNodeMix", {"Factor": k, "A": f(a), "B": f(b)}, data_type="RGBA", **p).outputs["Result"]


def rng(t, x, a, b, c=0.0, d=1.0, smooth=True):
    return t.n("ShaderNodeMapRange", {0: x, 1: a, 2: b, 3: c, 4: d}, interpolation_type="SMOOTHSTEP" if smooth else "LINEAR").outputs[0]


def prism(base, tip, w, r, tw=None, roll=None):
    """One selenite beam: flattened six-sided section with chamfered edges and a slanted chisel tip. -> verts, faces, local coords"""
    a, b = np.array(base, float), np.array(tip, float)
    d = b - a; L = np.linalg.norm(d); d /= L
    e1 = np.cross(d, (0, 0, 1) if abs(d[2]) < .95 else (1, 0, 0)); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1)
    ro = r.uniform(-.35, .35) if roll is None else roll
    sec = np.array([(-.5, -.18), (-.2, -.5), (.32, -.46), (.5, .14), (.22, .5), (-.36, .44)]) * (1, .86)
    ch = []
    for i in range(6):
        p, q, s = sec[i - 1], sec[i], sec[(i + 1) % 6]
        ch += [q + (p - q) * .07, q + (s - q) * .07]
    ch = np.array(ch)
    c, s = math.cos(ro), math.sin(ro)
    ch = ch @ np.array([[c, s], [-s, c]])
    ring = lambda z, k, sx=0, sl=0: (a + d * z)[None] + (ch[:, :1] * k * w + sx) * e1 + ch[:, 1:] * k * w * e2 + (ch[:, :1] * sl * w) * d
    T = min(L * .3, w * 1.15)
    rs = [ring(0, 1.04), ring(L * .33, 1.0), ring(L * .66, .97), ring(L - T, .94, 0, .5), ring(L - T * .3, .5, w * .1, .5), ring(L, .1, w * .17, .1)]
    v, f = loft(rs)
    o = r.uniform(-50, 50, 3)
    rel = v - a
    loc = np.stack([rel @ e1, rel @ e2, rel @ d], 1) + o
    return v, f, loc


class Cave:
    def __init__(self, look="warm", samples=24, seed=4, extra=()):
        self.K = K = LOOKS[look]; self.wet = look == "wet"
        self.sc, self.C = sc, C = setup("EEVEE", samples=samples, look="AgX - High Contrast", exposure=K["exp"], size=(1080, 1920))
        sc.eevee.use_raytracing = True
        self.LEV, self.CZ, self.T, self.GL = Clock(), Clock(), Clock(), Clock()
        t = NT(sc.world.node_tree)
        t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": C4(K["fog"]), "Strength": .35}).outputs[0]})
        self.r = r = np.random.RandomState(seed)
        self.cm, self.rm = self.crystal(), self.rock()
        self.walls()
        self.beams(extra)
        self.lights()
        self.cam = camera(sc, (0, -6, 3), (0, 10, 4), fov=48, fstop=0)
        bloom(sc, threshold=1.0, size=8)
        self.GL.set(1.0); self.LEV.set(-50); self.T.set(0); self.CZ.set(3)

    # -- air: warm haze, or turquoise where the line of sight starts under water
    def air(self, t, shader):
        K = self.K
        d = t.n("ShaderNodeCameraData").outputs["View Distance"]
        fade = lambda k: t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("DIVIDE", t.math("MULTIPLY", d, -1.0), k)))
        inc = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Incoming"]})
        warm = t.n("ShaderNodeEmission", {"Color": C4(K["fog"]), "Strength": K.get("fs", .34)}).outputs[0]
        dry = t.n("ShaderNodeMixShader", {0: fade(K["k"]), 1: shader, 2: warm}).outputs[0]
        if not self.wet:
            return dry
        up = rng(t, t.math("MULTIPLY", inc.outputs[2], -1.0), -.35, .5)
        teal = t.n("ShaderNodeEmission", {"Color": mixc(t, up, "#003F52", "#17B3BC"), "Strength": .62}).outputs[0]
        wetc = t.n("ShaderNodeMixShader", {0: t.math("ADD", .06, t.math("MULTIPLY", fade(20), .94)), 1: shader, 2: teal}).outputs[0]
        # lens water line: height of the sight line 0.4 m in front of the camera
        wx = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Window"]}).outputs[0]
        z = t.math("SUBTRACT", self.CZ.of(t), t.math("MULTIPLY", inc.outputs[2], .4))
        wav = t.math("MULTIPLY", t.math("SINE", t.math("ADD", t.math("MULTIPLY", wx, 7.0), t.math("MULTIPLY", self.T.of(t), .16))), .007)
        diff = t.math("SUBTRACT", t.math("ADD", self.LEV.of(t), wav), z)
        out = t.n("ShaderNodeMixShader", {0: t.math("GREATER_THAN", diff, 0.0), 1: dry, 2: wetc}).outputs[0]
        edge = t.math("LESS_THAN", t.math("ABSOLUTE", t.math("SUBTRACT", diff, .001)), .0014)
        return t.n("ShaderNodeMixShader", {0: t.math("MULTIPLY", edge, .75), 1: out, 2: t.n("ShaderNodeEmission", {"Color": C4("#DFFFFA"), "Strength": 1.1}).outputs[0]}).outputs[0]

    def under(self, t):
        """1 where the surface point is under water"""
        z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
        return t.math("LESS_THAN", z, self.LEV.of(t))

    def caustic(self, t):
        p = t.n("ShaderNodeNewGeometry").outputs["Position"]
        v = t.n("ShaderNodeCombineXYZ", {0: t.n("ShaderNodeSeparateXYZ", {0: p}).outputs[0], 1: t.n("ShaderNodeSeparateXYZ", {0: p}).outputs[1], 2: t.math("MULTIPLY", self.T.of(t), .02)}).outputs[0]
        w = t.n("ShaderNodeTexNoise", {"Vector": v, "Scale": .9, "Detail": 1}).outputs[1]
        v2 = t.n("ShaderNodeVectorMath", {0: v, 1: w}, operation="ADD").outputs[0]
        e = t.n("ShaderNodeTexVoronoi", {"Vector": v2, "Scale": 1.1}, feature="SMOOTH_F1").outputs[0]
        nz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[2]
        return t.math("MULTIPLY", t.math("POWER", t.math("MULTIPLY", e, 1.25), 5.0), t.math("MULTIPLY", rng(t, nz, -.1, .7), self.under(t)))

    def crystal(self):
        K = self.K
        m, t = new_mat("selenite")
        lc = t.n("ShaderNodeAttribute", attribute_name="lc").outputs["Vector"]
        S = lambda sc: t.n("ShaderNodeVectorMath", {0: lc, 1: sc}, operation="MULTIPLY").outputs[0]
        veil = t.n("ShaderNodeTexNoise", {"Vector": S((1.3, 1.3, .4)), "Scale": 1.0, "Detail": 5, "Roughness": .62}).outputs[0]
        fine = t.n("ShaderNodeTexNoise", {"Vector": S((11, 11, .3)), "Scale": 1.0, "Detail": 2}).outputs[0]
        crack = t.n("ShaderNodeTexVoronoi", {"Vector": S((.8, .8, .45)), "Scale": 1.0}, feature="DISTANCE_TO_EDGE").outputs[0]
        lw = t.n("ShaderNodeLayerWeight", {"Blend": .35}).outputs["Facing"]
        v = t.math("ADD", rng(t, veil, .34, .66), t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .2))
        cr = rng(t, crack, 0.0, .02, 1, 0)
        # cleavage planes inside the stone: flat bright flakes that slide as the camera moves
        deepv = t.n("ShaderNodeVectorMath", {0: S((1.5, 1.5, .55)), 1: t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeNewGeometry").outputs["Incoming"], "Scale": -.9}, operation="SCALE").outputs[0]}, operation="ADD").outputs[0]
        cell = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexVoronoi", {"Vector": deepv, "Scale": 1.0}).outputs["Color"]}).outputs
        flake = t.math("MULTIPLY", rng(t, cell[0], .72, .8), t.math("ADD", .3, cell[1]))
        shade = rng(t, cell[2], 0, 1, .62, 1.1, smooth=False)
        body = t.n("ShaderNodeVectorMath", {0: mixc(t, v, K["mid"], K["pale"]), "Scale": shade}, operation="SCALE").outputs[0]
        # light inside the stone: glows near the lamps hidden behind the beams, deep colour far from them
        pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
        g = None
        for p, rad in (((2.5, 15.5, 1.0), 5.5), ((-5.5, 13, 7.5), 4.5), ((5.5, 9, .2), 3.6), ((0, 27, 6), 9.0), ((-4.5, 4.5, -.4), 3.2)):
            q = t.n("ShaderNodeVectorMath", {0: pos, 1: p}, operation="DISTANCE").outputs["Value"]
            q = t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", q, rad), 2.0), -1.0))
            g = q if g is None else t.math("ADD", g, q)
        inner = mixc(t, t.math("ADD", t.math("MULTIPLY", g, .75), t.math("MULTIPLY", t.math("SUBTRACT", veil, .5), 1.1), clamp=True), K["deep"], K["pale"])
        glow = t.math("MULTIPLY", t.math("ADD", .05, t.math("MULTIPLY", g, 1.5)), t.math("ADD", .55, t.math("MULTIPLY", v, .6)))
        glow = t.math("MULTIPLY", glow, t.math("SUBTRACT", 1.25, t.math("MULTIPLY", lw, .55)))
        glow = t.math("ADD", t.math("MULTIPLY", glow, self.GL.of(t)), t.math("ADD", t.math("MULTIPLY", cr, .05), t.math("MULTIPLY", flake, .3)))
        if self.wet:
            glow = t.math("ADD", glow, t.math("MULTIPLY", self.caustic(t), 3.2))
            u = self.under(t)
            inner, body = mixc(t, t.math("MULTIPLY", u, .85), inner, "#4FF0E2"), mixc(t, t.math("MULTIPLY", u, .8), body, "#7FEFE6")
        h = t.math("ADD", fine, t.math("MULTIPLY", veil, .8))
        bmp = t.n("ShaderNodeBump", {"Height": h, "Strength": .1, "Distance": .05}).outputs[0]
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": body, "Roughness": t.math("ADD", .04, t.math("MULTIPLY", veil, .24)), "IOR": 1.52, "Specular IOR Level": .6, "Coat Weight": .6, "Coat Roughness": .03, 
            "Emission Color": inner, "Emission Strength": glow, "Normal": bmp}).outputs[0]
        see = t.math("MULTIPLY", rng(t, lw, .75, .15), t.math("SUBTRACT", .42, t.math("MULTIPLY", v, .3)), clamp=True)
        b = t.n("ShaderNodeMixShader", {0: see, 1: b, 2: t.n("ShaderNodeBsdfTransparent", {"Color": C4(K["pale"])}).outputs[0]}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: self.air(t, b)})
        m.surface_render_method = "DITHERED"
        m.use_transparent_shadow = False
        return m

    def rock(self):
        K = self.K
        m, t = new_mat("rock")
        p = t.n("ShaderNodeNewGeometry").outputs["Position"]
        n = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": .55, "Detail": 7, "Roughness": .65}).outputs[0]
        n2 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 5.0, "Detail": 4}).outputs[0]
        c = mixc(t, rng(t, n, .35, .65), K["rock"], K["rock2"])
        c = mixc(t, t.math("MULTIPLY", rng(t, n2, .58, .7), .5), c, K["pale"])  # frost of tiny crystals
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .55, "Normal": t.n("ShaderNodeBump", {"Height": t.math("ADD", n, t.math("MULTIPLY", n2, .3)), "Strength": .8, "Distance": .5}).outputs[0]})
        if self.wet:
            b.inputs["Emission Color"].default_value = C4("#9CFFF0")
            t.t.links.new(t.math("MULTIPLY", self.caustic(t), 1.6), b.inputs["Emission Strength"])
        t.n("ShaderNodeOutputMaterial", {0: self.air(t, b.outputs[0])})
        return m

    @staticmethod
    def shell(y, a):
        """Point on the cave wall: y along the cave, a round it"""
        wide = 7.6 + 1.2 * np.sin(y * .33) - 1.8 * np.clip((y - 24) / 10, 0, 1) ** 2 * 3
        x = np.cos(a) * wide
        z = 6.2 + np.sin(a) * np.where(np.sin(a) < 0, 6.6, 9.5)
        return np.stack([x, y + 0 * a, z], -1)

    @staticmethod
    def rough(P):
        """Push wall points out and in so the rock is lumpy"""
        nrm = P - np.stack([0 * P[:, 0], P[:, 1], 6 + 0 * P[:, 0]], 1); nrm /= np.linalg.norm(nrm, axis=1)[:, None]
        return P + nrm * (.65 * smooth_noise(P, 1, .6) + .28 * smooth_noise(P, 2, 1.9) + .1 * smooth_noise(P, 3, 5))[:, None]

    def walls(self):
        ys, an = np.linspace(-14, 34, 110), np.arange(120) * TAU / 120
        Y, A = np.meshgrid(ys, an, indexing="ij")
        P = self.rough(self.shell(Y.ravel(), A.ravel()))
        n, m = len(ys), len(an)
        F_ = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)]
        F_.append(tuple(range((n - 1) * m, n * m)))
        mesh_obj("walls", P, F_, self.C, self.rm)
        from mathutils.bvhtree import BVHTree
        self.bvh = BVHTree.FromPolygons([tuple(v) for v in P], F_)

    def root(self, tip, base, deep=.6):
        """Where the line from tip through base meets the rock, plus a bit, so no crystal floats"""
        tip, base = np.array(tip, float), np.array(base, float)
        d = base - tip; d /= np.linalg.norm(d)
        h = self.bvh.ray_cast(Vector(tip), Vector(d), 40)[0]
        return base if h is None else np.array(h) + d * deep

    def beams(self, extra):
        r, par = self.r, []
        self.hero = (np.array((-6.8, 10.6, 2.5)), np.array((5.0, 12.4, 3.75)), 1.5)
        big = [(*self.hero, 0.0), ((5.2, 17.5, -.5), (-3.6, 15.2, 11.6), 1.55, None), ((-6.6, 21, -.5), (3.4, 18.5, 13.2), 1.35, None), ((-5.2, 5.6, -1), (-3.3, 7.2, 10.5), 1.0, None),
               ((5.6, 6.5, -1.2), (2.2, 8.4, 2.5), 1.15, None), ((3.4, 15, 15.5), (-.6, 12.8, 7.6), 1.15, None), ((-7, 15, 7.5), (1.8, 13.5, 6.0), .8, None), ((7, 21, 3), (-4.5, 22, 7.4), 1.2, None),
               ((-3.5, 8.6, -1), (-.4, 9.6, 2.0), .85, None), ((6.8, 11, 13), (3.6, 9.6, 5.8), .95, None), ((-2.2, 26, -1), (2.5, 25, 14), 1.5, None), ((1.0, 6.6, -1.2), (2.3, 7.4, 1.0), .7, None), *extra]
        for a, b, w, ro in big:
            a, b = np.array(a, float), np.array(b, float)
            par.append(prism(self.root(b, a, .8 + w), b, w, r, roll=ro))
        for k in range(1500):  # crust of smaller crystals pointing inwards
            y, a = r.uniform(-9, 31), r.uniform(0, TAU)
            p = self.rough(self.shell(np.array([y]), np.array([a])))[0]
            inn = np.array((0, y, 6.0)) - p; inn /= np.linalg.norm(inn)
            d = inn + r.normal(0, .42, 3); d /= np.linalg.norm(d)
            large = r.rand() < .10
            L = r.uniform(2.5, 6.0) if large else r.uniform(.4, 1.9)
            tip = p + d * L
            if y < 10.5 and abs(tip[0]) < 5.4 and 1.1 < tip[2] < 10:
                continue
            b0 = self.root(tip, p, .15 + .15 * L)
            if np.linalg.norm(b0 - tip) > L * 1.7 + 1:
                continue
            par.append(prism(b0, tip, L * r.uniform(.13, .24), r))
        V, Fc = merge([(v, f) for v, f, _ in par])
        lc = np.concatenate([l for _, _, l in par])
        ob = mesh_obj("crystals", V, Fc, self.C, self.cm, smooth=False)
        at = ob.data.attributes.new("lc", "FLOAT_VECTOR", "POINT")
        at.data.foreach_set("vector", lc.astype(np.float32).ravel())
        self.crystals = ob

    def lights(self):
        K, sc = self.K, self.sc
        self.key = softbox(sc, (-4.5, 2, 13), (1, 13, 2), 2.2, 2300, K["key"])
        softbox(sc, (5.5, 13.5, .4), (0, 12, 8), 2.5, 3000, K["fill"])
        softbox(sc, (0, 30, 8), (0, 12, 4), 7, 11000, K["back"])
        softbox(sc, (5.5, -5, 6), (1, 9, 2.5), 3, 260, K["key"])
        softbox(sc, (-6, 19, 9), (2, 14, 4), 2, 3600, K["back"])

    def view(self, loc, target, fov=None, roll=0):
        self.cam.location = loc
        aim(self.cam, target)
        self.cam.rotation_euler.rotate_axis("Z", math.radians(roll))
        if fov:
            self.cam.data.angle_y = math.radians(fov)
        self.CZ.set(loc[2])

    def on_hero(self, u):
        """Point on top of the walking beam, u = 0..1 along it"""
        a, b, w = self.hero
        p = a + (b - a) * u
        return p + np.array((0, 0, w * .43))


# ---- tiny people
def capsule(p, q, r0, r1, n=10):
    p, q = np.array(p, float), np.array(q, float)
    d = q - p; L = np.linalg.norm(d); d = d / L if L > 1e-6 else np.array((0, 0, 1.0))
    e1 = np.cross(d, (0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0)); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1)
    a = np.arange(n) * TAU / n
    circ = np.cos(a)[:, None] * e1 + np.sin(a)[:, None] * e2
    rs = []
    for th in (-1.45, -.95, -.45, 0):
        rs.append(p + d * r0 * math.sin(th) + circ * r0 * math.cos(th))
    for th in (0, .45, .95, 1.45):
        rs.append(q + d * r1 * math.sin(th) + circ * r1 * math.cos(th))
    return loft(rs)


class Caver:
    """1.8 m tall caver in an orange suit. pose(p, heading, ph): feet at p, heading = radians about z, ph = walk phase; stand=1 stops the legs, up=1 raises an arm."""

    def __init__(self, cave, name, suit="#FF5A10"):
        self.c, mats = cave, []
        for nm, col, ro, em in (("suit", suit, .55, 0), ("dark", "#1E2430", .6, 0), ("hat", "#FFFFFF", .3, 0), ("lamp", "#FFFFFF", .3, 30), ("stripe", "#F4FF9A", .4, .5)):
            m, t = new_mat(name + nm)
            t.n("ShaderNodeOutputMaterial", {0: cave.air(t, t.n("ShaderNodeBsdfPrincipled", {"Base Color": C4(col), "Roughness": ro, "Emission Color": C4(col), "Emission Strength": em}).outputs[0])})
            mats.append(m)
        V, Fc, mi = self.build(0, 0, 0)
        self.ob = mesh_obj(name, V, Fc, cave.C, None)
        for m in mats:
            self.ob.data.materials.append(m)
        self.ob.data.polygons.foreach_set("material_index", mi)
        ld = bpy.data.lights.new(name, "SPOT"); ld.energy, ld.spot_size, ld.spot_blend, ld.color, ld.shadow_soft_size = 450, 1.0, .7, lin("#FFF4DA"), .05
        self.li = link(bpy.data.objects.new(name + "l", ld), cave.C); self.li.parent = self.ob
        self.li.location = (0, .24, 1.72); self.li.rotation_euler = (math.radians(76), 0, 0)

    def build(self, ph, up, still):
        k = 1 - still
        parts, mi = [], []

        def add(m, *a, **q):
            v, f = capsule(*a, **q); parts.append((v, f)); mi.extend([m] * len(f))
        bob = .025 * abs(math.sin(ph)) * k
        hip = np.array((0, 0, .9 - .03 * k + bob))
        for s in (-1, 1):
            a = .52 * math.sin(ph + (0 if s > 0 else math.pi)) * k
            kn = max(0, math.cos(ph + (0 if s > 0 else math.pi))) * .95 * k + .06
            h = hip + (s * .1, 0, 0)
            kpos = h + .44 * np.array((0, math.sin(a), -math.cos(a)))
            f = kpos + .42 * np.array((0, math.sin(a - kn), -math.cos(a - kn)))
            add(0, h, kpos, .095, .08); add(0, kpos, f, .08, .07); add(1, f, f + (0, .13, -.01), .075, .06); add(4, f + (kpos - f) * .55, f + (kpos - f) * .68, .083, .085)
        ch = hip + (0, .04, .5)
        add(0, hip + (0, 0, .02), ch, .155, .19); add(4, hip + (0, .012, .2), hip + (0, .016, .26), .182, .186)
        add(1, hip + (0, -.2, .12), ch + (0, -.2, -.04), .14, .14)
        for s in (-1, 1):
            a = -.5 * math.sin(ph + (0 if s > 0 else math.pi)) * k
            sh = ch + (s * .23, 0, .06)
            if s > 0 and up > 0:
                a = mix(a, 2.5, up)
            el = sh + .3 * np.array((s * .16, math.sin(a), -math.cos(a)))
            ha = el + .28 * np.array((0, math.sin(a + .5), -math.cos(a + .5)))
            add(0, sh, el, .075, .065); add(0, el, ha, .062, .055); add(1, ha, ha + (0, .02, -.05), .058, .05)
        hd = ch + (0, .03, .33)
        add(1, hd + (0, .03, -.03), hd + (0, .035, .0), .1, .1); add(2, hd + (0, 0, .05), hd + (0, .01, .07), .135, .13); add(3, hd + (0, .13, .1), hd + (0, .15, .1), .036, .036)
        V, Fc = merge(parts)
        return V, Fc, mi

    def pose(self, p, heading, ph=0.0, up=0.0, still=0.0):
        V = self.build(ph, up, still)[0]
        self.ob.data.vertices.foreach_set("co", V.astype(np.float32).ravel()); self.ob.data.update()
        self.ob.location, self.ob.rotation_euler = p, (0, 0, heading)
