"""Particle-dotted animal models and sound waves.

Bat(coll, parent), Moth(coll, parent, tag=""): call update(frame, rate, amp, base, glow) each frame to flap, and
pose(loc, rot, scale) to place. Bat.update(assemble=0..1) builds it out of loose particles.
Waves(coll, parent, shells, n): expanding wavefronts; set([dict(o, d, r, a, c, p, w, ringed, size)]) each frame.
Their pale dots suit mid to dark backdrops; on light ones pass darker colours through p_col.
"""
from core import *


def bez(a, b, pull, t):
    """Quadratic curve from a to b whose middle is dragged to `pull`."""
    t = t[:, None]
    return (1 - t) ** 2 * a + 2 * t * (1 - t) * pull + t ** 2 * b


def poly(pts, t):
    pts = np.array(pts, float)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    return np.stack([np.interp(t * L[-1], L, pts[:, k]) for k in range(2)], 1)


def smooth_loop(pts, t):
    """Closed Catmull-Rom curve through pts."""
    p = np.array(pts, float)
    n = len(p)
    s = (t % 1) * n
    i, u = s.astype(int) % n, (s % 1)[:, None]
    a, b, c, d = p[(i - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]
    return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)


def grid_faces(nu, nv, base=0):
    return [(base + i * nv + j, base + i * nv + j + 1, base + (i + 1) * nv + j + 1, base + (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv - 1)]


def blob(c, r, rot=(0, 0, 0), sub=3):
    from mathutils import Euler
    v, f = ico(sub)
    return (v * r) @ np.array(Euler(rot).to_matrix()).T + np.array(c), f


def join(parts):
    V, Fc, n = [], [], 0
    for v, f in parts:
        V.append(v)
        Fc += [tuple(i + n for i in q) for q in f]
        n += len(v)
    return np.concatenate(V), Fc


class Critter:
    """Wing meshes and particles share one `bend`, so both follow every flap."""

    def rig_up(self, name, coll, parent):
        self.rig = link(bpy.data.objects.new(name, None), coll)
        self.rig.parent = parent
        self.coll = coll

    def pose(self, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
        self.rig.location, self.rig.rotation_euler, self.rig.scale = loc, rot, (scale,) * 3

    def flap(self, a):
        v = self.bend(self.wing_rest, a)
        self.wing.data.vertices.foreach_set("co", v.astype(np.float32).ravel())
        self.wing.data.update()

    def dots(self, a, glow=1.0, assemble=None):
        p = self.p_rest.copy()
        p[self.on_wing] = self.bend(self.p_rest[self.on_wing], a)
        col = self.p_col * glow
        size = self.p_size
        if assemble is not None:
            t = clamp01(assemble * 1.6 - 0.6 * self.p_rnd[:, 3])
            t = (1 - (1 - t) ** 3)[:, None]
            p = p * t + (self.p_rnd[:, :3] * 2 - 1) * (3.4, 3.6, 3.0) * (1 - t)
            col = AMBER * 0.7 * (1 - t) + col * t
        self.ps.set(p, size, col)


class Bat(Critter):
    S, E, WR = (0.10, 0.12), (0.62, 0.50), (1.02, 0.86)
    F3, F4, F5, L = (2.35, 0.66), (1.98, -0.40), (1.16, -0.66), (0.13, -0.60)

    def __init__(self, coll, parent, seed=5):
        self.rig_up("bat", coll, parent)
        S, E, WR, F3, F4, F5, L = (np.array(q) for q in (self.S, self.E, self.WR, self.F3, self.F4, self.F5, self.L))
        arcs = [lambda t: bez(F3, F4, (F3 + F4) / 2 * 0.62 + WR * 0.38, t), lambda t: bez(F4, F5, (F4 + F5) / 2 * 0.55 + WR * 0.45, t),
                lambda t: bez(F5, L, (F5 + L) / 2 + np.array((0, 0.52)), t)]
        top = lambda t: poly([WR, E, S], t)

        def patch(k, u, v):
            v = v[:, None]
            return WR + v * (arcs[k](u) - WR) if k < 2 else top(u) * (1 - v) + arcs[2](u) * v

        nu, nv = 22, 14
        U, V = (q.ravel() for q in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing="ij"))
        half = np.concatenate([patch(k, U, V) for k in range(3)])
        belly = np.concatenate([np.sin(V * math.pi) * 0.10 for _ in range(3)])
        rest = np.column_stack([half, belly])
        rest = np.concatenate([rest, rest * (-1, 1, 1)])
        faces = [q for m in range(6) for q in grid_faces(nu, nv, m * nu * nv)]
        skin = surface_mat("bat-skin", (0.040, 0.022, 0.014), rough=0.5, rim=(1.0, 0.42, 0.08), rim_power=0.10, bump=0.25, bump_scale=(14, 14, 14))
        self.wing_rest = rest
        self.wing = mesh_obj("bat-wings", rest, faces, coll, skin, parent=self.rig)
        fur = surface_mat("bat-fur", (0.075, 0.042, 0.024), rough=0.62, rim=(1.0, 0.45, 0.10), rim_power=0.55, bump=0.7, bump_scale=(40, 18, 40))

        def ear(s):  # broad at the base, pointed at the tip, cupped toward the viewer
            from mathutils import Euler
            v, f = ico(4)
            w = np.sqrt(np.clip((1 - v[:, 1]) / 2, 0, 1)) * 1.25
            q = np.column_stack([v[:, 0] * 0.118 * w, v[:, 1] * 0.175, v[:, 2] * 0.022 * w + 0.055 * (np.abs(v[:, 0]) * w) ** 2])
            return q @ np.array(Euler((0.10, -0.25 * s, -0.42 * s)).to_matrix()).T + np.array((0.165 * s, 0.525, 0.06)), f

        body, bf = join([blob((0, -0.16, 0), (0.17, 0.35, 0.16), sub=4), blob((0, 0.06, 0.02), (0.225, 0.20, 0.17), sub=4), blob((0, 0.33, 0.10), (0.185, 0.150, 0.16), sub=4),
                         blob((0, 0.275, 0.24), (0.085, 0.060, 0.080)), blob((0, 0.305, 0.315), (0.034, 0.024, 0.02)),
                         blob((0.09, -0.52, 0.02), (0.035, 0.12, 0.035)), blob((-0.09, -0.52, 0.02), (0.035, 0.12, 0.035))])
        mesh_obj("bat-body", body, bf, coll, fur, parent=self.rig)
        ev, ef = join([ear(1), ear(-1)])
        mesh_obj("bat-ears", ev, ef, coll, surface_mat("bat-ear", (0.10, 0.048, 0.026), rough=0.5, rim=(1.0, 0.5, 0.12), rim_power=0.9), parent=self.rig)
        eyes, xf = join([blob((s * 0.098, 0.372, 0.225), (0.021,) * 3, sub=2) for s in (1, -1)])
        mesh_obj("bat-eyes", eyes, xf, coll, surface_mat("bat-eye", (0.01, 0.006, 0.004), rough=0.08, emission=(0.55, 0.22, 0.04)), parent=self.rig)

        # Finger bones are strings of bright beads; the membrane is a haze of finer specks.
        r = np.random.RandomState(seed)
        nb, nm = 150, 1300
        t = np.linspace(0, 1, nb)
        bones = [poly([S, E, WR], t), bez(WR, F3, (WR + F3) / 2 + (0.05, 0.13), t), bez(WR, F4, (WR + F4) / 2 + (0.12, 0.04), t), bez(WR, F5, (WR + F5) / 2 + (0.06, 0.0), t)]
        edges = [a(t) for a in arcs]
        b = np.concatenate(bones)
        e = np.concatenate(edges)
        k = r.randint(0, 3, nm)
        u, v = r.rand(nm), np.sqrt(r.rand(nm))
        m = np.zeros((nm, 2))
        for q in range(3):
            m[k == q] = patch(q, u[k == q], v[k == q])
        pts = np.concatenate([b, e, m])
        arch = np.sin(t * math.pi) * 0.10 + 0.035
        z = np.concatenate([np.full(nb, 0.035), arch, arch, arch, np.full(len(e), 0.035), np.sin(v * math.pi) * 0.10 + 0.02])
        w = np.column_stack([pts, z])
        w = np.concatenate([w, w * (-1, 1, 1)])
        size = np.concatenate([np.full(len(b), 0.0085), np.full(len(e), 0.0055), 0.003 + 0.0045 * r.rand(nm)])
        col = np.concatenate([np.repeat([AMBER * 0.95], len(b), 0), np.repeat([AMBER * 0.42], len(e), 0), BONE * (0.06 + 0.26 * r.rand(nm)[:, None] ** 2)])
        nf = 700
        pick = r.randint(0, len(body), nf)
        fp = body[pick] * 1.015 + r.normal(0, 0.006, (nf, 3))
        self.p_rest = np.concatenate([w, fp])
        self.on_wing = np.arange(len(self.p_rest)) < len(w)
        self.p_size = np.concatenate([size, size, 0.002 + 0.003 * r.rand(nf)])
        self.p_col = np.concatenate([col, col, BONE * (0.05 + 0.18 * r.rand(nf)[:, None])])
        self.p_rnd = r.rand(len(self.p_rest), 4)
        self.ps = Particles("bat-dots", len(self.p_rest), coll, parent=self.rig)

    @staticmethod
    def bend(p, a):
        s = np.abs(p[:, 0])
        k = np.clip(s / 2.35, 0, 1)
        ang = a * (0.30 + 0.70 * k)
        return np.column_stack([p[:, 0] * np.cos(ang), p[:, 1] + s * np.sin(ang), p[:, 2] - 0.10 * s - 0.35 * np.sin(a) * k ** 2])

    def update(self, f, rate=0.30, amp=0.34, base=0.08, glow=1.0, assemble=None):
        a = base + amp * math.sin(f * rate)
        if assemble is None or assemble > 0:
            self.flap(a)
        self.dots(a, glow, assemble)


class Moth(Critter):
    FORE = [(0.04, 0.10), (0.42, 0.42), (0.98, 0.66), (1.02, 0.42), (0.86, 0.06), (0.40, -0.06), (0.05, -0.02)]
    HIND = [(0.04, 0.00), (0.36, -0.02), (0.74, -0.10), (0.70, -0.44), (0.42, -0.62), (0.14, -0.38)]

    def __init__(self, coll, parent, seed=9, tag=""):
        self.rig_up("moth" + tag, coll, parent)
        r = np.random.RandomState(seed)
        nu, nv = 48, 9
        U, V = (q.ravel() for q in np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing="ij"))
        cen = [np.array((0.40, 0.18)), np.array((0.36, -0.22))]

        def patch(k, u, v):
            return cen[k] + v[:, None] * (smooth_loop([self.FORE, self.HIND][k], u) - cen[k])

        half = np.concatenate([np.column_stack([patch(k, U, V), np.full(len(U), 0.012 - 0.03 * k)]) for k in range(2)])
        self.wing_rest = np.concatenate([half, half * (-1, 1, 1)])
        faces = [q for m in range(4) for q in grid_faces(nu, nv, m * nu * nv)]
        self.wing = mesh_obj("moth-wings", self.wing_rest, faces, coll, surface_mat("moth-wing" + tag, (0.20, 0.14, 0.085), rough=0.7, rim=(1.0, 0.6, 0.25), rim_power=0.25, bump=0.5, bump_scale=(24, 24, 24)), parent=self.rig)
        body, bf = join([blob((0, -0.12, 0.02), (0.075, 0.30, 0.075)), blob((0, 0.16, 0.03), (0.10, 0.13, 0.095)), blob((0, 0.31, 0.03), (0.065, 0.06, 0.06))])
        mesh_obj("moth-body", body, bf, coll, surface_mat("moth-fur" + tag, (0.32, 0.23, 0.15), rough=0.75, rim=(1.0, 0.7, 0.35), rim_power=0.5, bump=0.8, bump_scale=(50, 30, 50)), parent=self.rig)

        n = 1500
        k = r.randint(0, 2, n)
        u, v = r.rand(n), r.rand(n) ** 0.5
        # Scales sit in bands, with a bright outline and an eyespot on each forewing.
        v = np.where(r.rand(n) < 0.45, np.round(v * 4) / 4 + r.normal(0, 0.012, n), v)
        out = np.arange(n) < 420
        v[out] = 1.0
        p = np.zeros((n, 2))
        for q in range(2):
            p[k == q] = patch(q, u[k == q], v[k == q])
        eye = np.arange(n) >= n - 130
        a = r.rand(n) * TAU
        rad = np.where(r.rand(n) < 0.6, 0.085, 0.035)
        p[eye] = np.column_stack([0.58 + rad * np.cos(a), 0.28 + rad * np.sin(a)])[eye]
        w = np.column_stack([p, np.full(n, 0.035)])
        ant = []
        for s in np.linspace(0, 1, 46):
            c = np.array((0.04 + 0.30 * s, 0.34 + 0.36 * s - 0.10 * s * s, 0.05))
            ant += [c, c + (0.05 * (1 - s) + 0.01, -0.035, 0), c + (-0.03 * (1 - s), 0.04, 0)]
        w = np.concatenate([w, np.array(ant)])
        size = np.concatenate([np.where(out | eye, 0.0062, 0.0035 + 0.004 * r.rand(n)), np.full(len(ant), 0.0045)])
        col = np.where((out | eye)[:, None], AMBER * 0.8, BONE * (0.12 + 0.45 * r.rand(n)[:, None] ** 2))
        col = np.concatenate([col, np.repeat([BONE * 0.5], len(ant), 0)])
        self.p_rest = np.concatenate([w, w * (-1, 1, 1)])
        self.on_wing = np.abs(self.p_rest[:, 0]) > 0
        self.p_size, self.p_col = np.r_[size, size], np.concatenate([col, col])
        self.p_rnd = r.rand(len(self.p_rest), 4)
        self.ps = Particles("moth-dots" + tag, len(self.p_rest), coll, parent=self.rig)

    @staticmethod
    def bend(p, a):
        s = np.abs(p[:, 0])
        return np.column_stack([p[:, 0] * math.cos(a), p[:, 1], p[:, 2] + s * math.sin(a)])

    def update(self, f, rate=1.15, amp=0.55, base=0.30, glow=1.0):
        a = base + amp * math.sin(f * rate)
        self.flap(a)
        self.dots(a, glow)


class Waves:
    """Sound as expanding wavefronts. Each is a spherical cap of particles, dense along the plane facing the viewer."""

    def __init__(self, coll, parent, shells=6, n=620, seed=2, name="waves"):
        self.k, self.n = shells, n
        r = np.random.RandomState(seed)
        self.th = np.sqrt(r.rand(shells * n)).reshape(shells, n)
        self.ph = (r.rand(shells * n) * TAU).reshape(shells, n)
        flat = r.rand(shells, n) < 0.5
        self.th = np.where(flat, r.rand(shells, n), self.th)
        self.ph = np.where(flat, np.where(r.rand(shells, n) < 0.5, 0, math.pi), self.ph)
        self.ring = np.round(self.th * 5) / 5
        self.jit = r.normal(0, 1, (shells, n))
        self.s = r.rand(shells, n)
        self.ps = Particles(name, shells * n, coll, parent=parent)

    def set(self, waves):
        """waves: dicts of o (origin), d (direction), r (radius), a (half angle), c (colour), p (power), w (thickness), ringed."""
        P, S, C = np.zeros((self.k, self.n, 3)), np.zeros((self.k, self.n)), np.zeros((self.k, self.n, 3))
        for i, w in enumerate(waves[: self.k]):
            d = np.array(w["d"], float)
            d /= np.linalg.norm(d)
            if abs(d[2]) > 0.9:
                u, v = np.array((1.0, 0, 0)), np.array((0, 1.0, 0))
            else:
                u = np.cross((0, 0, 1.0), d)
                u /= np.linalg.norm(u)
                v = np.cross(d, u)
            th = (self.ring[i] if w.get("ringed") else self.th[i]) * w.get("a", 0.6)
            ph = np.where(self.s[i] > -1, self.ph[i], 0) if not w.get("ringed") else self.s[i] * 97.0 * TAU
            q = np.cos(th)[:, None] * d + np.sin(th)[:, None] * (np.cos(ph)[:, None] * u + np.sin(ph)[:, None] * v)
            rad = w["r"] + self.jit[i] * w.get("w", 0.02)
            P[i] = np.array(w["o"]) + q * rad[:, None]
            edge = clamp01((1.02 - th / w.get("a", 0.6)) * 3)
            S[i] = (0.005 + 0.008 * self.s[i] ** 2) * w.get("size", 1.0) * edge * (w["p"] > 0.01)
            C[i] = np.array(w["c"]) * w["p"] * (0.35 + 0.9 * self.s[i][:, None])
        self.ps.set(P.reshape(-1, 3), S.ravel(), C.reshape(-1, 3))
