"""The nine sets. Each has build() once and update(f) per local frame.

`free` is True for the continuous flight (Version 2): sets are already standing when the camera
arrives and stay standing when it leaves, instead of assembling from and collapsing to the particle.
"""
import bpy
from mathutils import Euler, Matrix, Vector

from core import *


class Set:
    start = 0
    length = 60

    def __init__(self, stage, origin=(0, 0, 0), free=False):
        self.stage, self.free = stage, free
        self.coll = bpy.data.collections.new(type(self).__name__)
        stage.sc.collection.children.link(self.coll)
        self.root = link(bpy.data.objects.new(type(self).__name__, None), self.coll)
        self.root.location = origin
        self.origin = Vector(origin)
        self.build()

    def show(self, on):
        self.coll.hide_render = not on

    def ps(self, name, n, **k):
        return Particles(name, n, self.coll, parent=self.root, **k)

    def mesh(self, name, v, f, mat, **k):
        return mesh_obj(name, v, f, self.coll, mat, parent=self.root, **k)


# ---------- 1 ----------
def keyhole_outline(r=0.62, gap=0.42, drop=0.95, base=0.92, grow=0.0, n=72):
    pts = []
    rr = r + grow
    for i in range(n + 1):
        a = -math.pi / 2 + gap + (TAU - 2 * gap) * i / n
        pts.append((math.cos(a) * rr, math.sin(a) * rr))
    y = -math.cos(gap) * r - drop - grow
    pts += [(-base / 2 - grow, y), (base / 2 + grow, y)]
    return pts


class Hook(Set):
    start, length = 0, 60

    def plate(self, name, outer, inner, depth, z, bevel, mat):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions = "2D"
        cu.fill_mode = "BOTH"
        cu.extrude, cu.bevel_depth, cu.bevel_resolution = depth / 2, bevel, 5
        for pts in (outer, inner):
            s = cu.splines.new("POLY")
            s.points.add(len(pts) - 1)
            for p, (x, y) in zip(s.points, pts):
                p.co = (x, y, 0, 1)
            s.use_cyclic_u = True
        cu.materials.append(mat)
        o = link(bpy.data.objects.new(name, cu), self.coll)
        o.parent = self.root
        o.location.z = z
        return o

    def build(self):
        steel = surface_mat("steel", (0.045, 0.040, 0.036), rough=0.34, metal=1.0, bump=0.22, bump_scale=(1.2, 90, 1))
        brass = surface_mat("brass", (0.55, 0.27, 0.07), rough=0.2, metal=1.0, bump=0.05, bump_scale=(40, 40, 40))
        big = [(-9, -10), (9, -10), (9, 10), (-9, 10)]
        self.plate("plate", big, keyhole_outline(grow=0.06), 0.5, -0.45, 0.02, steel)
        self.plate("escutcheon", keyhole_outline(grow=0.24), keyhole_outline(), 0.16, -0.13, 0.035, brass)
        for i, rad in enumerate((1.45, 1.56, 2.3)):
            c = bpy.data.curves.new(f"groove{i}", "CURVE")
            c.dimensions = "3D"
            c.bevel_depth = 0.012 if i else 0.02
            s = c.splines.new("POLY")
            s.points.add(159)
            for k, p in enumerate(s.points):
                p.co = (math.cos(k * TAU / 160) * rad, math.sin(k * TAU / 160) * rad, 0, 1)
            s.use_cyclic_u = True
            c.materials.append(brass)
            o = link(bpy.data.objects.new(f"groove{i}", c), self.coll)
            o.parent = self.root
            o.location.z = -0.2
        r = np.random.RandomState(11)
        self.r = r.rand(1500, 4)
        self.sparks = self.ps("motes", 1500)

    def update(self, f):
        zoom = spring(f, 30, 13, 90)
        a = self.r[:, 0] * TAU
        z = -4 + 5.5 * ((self.r[:, 1] + f * 0.006) % 1)
        rad = (0.5 + 0.28 * np.maximum(z, 0)) * np.sqrt(self.r[:, 2])
        x, y = np.cos(a) * rad, np.sin(a) * rad
        self.sparks.set(np.stack([x, y, z], 1), 0.003 + 0.005 * self.r[:, 3], AMBER * (0.15 + 0.8 * self.r[:, 3:4]) * clamp01((z[:, None] + 4) / 2))
        return dict(camz=12.4 - 0.012 * f - 2.5 * zoom, hero=((0, 0, -0.25), 1.05 + 0.2 * float(ramp(f, 30, 45)), 0.75),
                    rings=[(30, (0, 0, 0.05), 2.6, 1.3, 24)], fstop=0.35,
                    lights=dict(hero=85 + 150 * hit(f, 30, 9), key=520, rim=0, fill=120))


# ---------- 2 ----------
ATOMS = [
    ("C4a", 0.866, -0.5, 0), ("C10b", 0.866, 0.5, 0), ("C10a", 0, 1, 0.1), ("C6a", -0.866, 0.5, -0.25), ("C6", -0.866, -0.5, 0.25), ("O5", 0, -1, -0.15),
    ("C1", 1.732, 1, 0), ("C2", 2.598, 0.5, 0), ("C3", 2.598, -0.5, 0), ("C4", 1.732, -1, 0), ("OH", 1.732, 2, 0),
    ("P1", 3.464, -1, 0.1), ("P2", 4.33, -0.5, 0.35), ("P3", 5.196, -1, 0.2), ("P4", 6.062, -0.5, 0.45), ("P5", 6.928, -1, 0.3),
    ("C7", -1.732, 1, 0.2), ("C8", -1.732, 2, -0.25), ("C9", -0.866, 2.5, 0), ("C10", 0, 2, 0.1), ("C11", -0.866, 3.5, 0.05),
    ("M1", -1.732, -0.95, -0.35), ("M2", -0.75, -1.35, 0.85)]
BONDS = [
    ("C4a", "C10b", 0, 2), ("C10b", "C10a", 0, 1), ("C10a", "C6a", 0, 1), ("C6a", "C6", 0, 1), ("C6", "O5", 0, 1), ("O5", "C4a", 0, 1),
    ("C10b", "C1", 0, 1), ("C1", "C2", 0, 2), ("C2", "C3", 0, 1), ("C3", "C4", 0, 2), ("C4", "C4a", 0, 1),
    ("C6a", "C7", 1, 1), ("C7", "C8", 1, 1), ("C8", "C9", 1, 1), ("C9", "C10", 1, 2), ("C10", "C10a", 1, 1), ("C9", "C11", 1, 1),
    ("C6", "M1", 1, 1), ("C6", "M2", 1, 1), ("C1", "OH", 1, 1),
    ("C3", "P1", 2, 1), ("P1", "P2", 2, 1), ("P2", "P3", 2, 1), ("P3", "P4", 2, 1), ("P4", "P5", 2, 1)]


class Molecule(Set):
    start, length = 60, 60

    def build(self):
        glass = surface_mat("atom", (0.012, 0.010, 0.010), rough=0.06, rim=(1.0, 0.36, 0.05), rim_power=0.75, coat=1.0, objcol=1.0)
        oxy = surface_mat("oxygen", (0.9, 0.3, 0.03), rough=0.12, emission=(1.0, 0.32, 0.02), coat=1.0, objcol=1.0)
        rod = surface_mat("bond", (0.62, 0.36, 0.13), rough=0.22, metal=1.0, objcol=0.6)
        c = Vector((2.1, 0.55, 0.05))
        self.pos = {a: Vector((x, y, z)) - c for a, x, y, z in ATOMS}
        v, fc = ico(4)
        self.spin = link(bpy.data.objects.new("spin", None), self.coll)
        self.spin.parent = self.root
        self.atoms, self.bonds = [], []
        meshes = {}
        for a, *_ in ATOMS:
            o = a[0] == "O"
            if o not in meshes:
                ob = mesh_obj("atom", v, fc, self.coll, oxy if o else glass, parent=self.spin)
                meshes[o] = ob.data
            else:
                ob = link(bpy.data.objects.new("atom", meshes[o]), self.coll)
                ob.parent = self.spin
            self.atoms.append((ob, self.pos[a], 0.36 if o else 0.28))
        cv, cf = cylinder()
        base = None
        for a, b, g, order in BONDS:
            d = self.pos[b] - self.pos[a]
            side = Vector((-d.y, d.x, 0)).normalized() * 0.09
            for s in ((-1, 1) if order == 2 else (0,)):
                if base is None:
                    ob = mesh_obj("bond", cv, cf, self.coll, rod, parent=self.spin)
                    base = ob.data
                else:
                    ob = link(bpy.data.objects.new("bond", base), self.coll)
                    ob.parent = self.spin
                self.bonds.append((ob, self.pos[a], d, side * s, g, 0.05 if order == 2 else 0.08, d.to_track_quat("Y", "Z").to_matrix().to_4x4()))
        self.r = np.random.RandomState(21).normal(size=(900, 4))
        self.sparks = self.ps("sparks", 900)

    def update(self, f):
        out = spring(f, 0, 13, 120)
        back = float(ramp(f, 51, 59, in_cubic))
        if self.free:
            out, back = 1.0, 0.0
        op = max(out * (1 - back), 1e-3)
        snap = [spring(f, k * 15, 12, 170) if not (self.free and k == 0) else 1.0 for k in range(3)]
        glow = max(hit(f, 0), hit(f, 15), hit(f, 30))
        self.spin.rotation_euler = (0.25 + f * 0.004, -0.75 + f * 0.021, -1.0)
        self.spin.scale = (0.43,) * 3
        for o, p, r in self.atoms:
            o.location, o.scale = p * op, (r * op,) * 3
            o.color = (0.25 * glow, 0.09 * glow, 0.012 * glow, 1)
        for o, a, d, side, g, r, q in self.bonds:
            t = snap[g]
            o.hide_render = t < 0.01 or op < 0.02
            o.matrix_local = Matrix.Translation((a + d * t / 2 + side) * op) @ q @ Matrix.Diagonal((r * op, max(d.length * t * op, 1e-4), r * op, 1))
            o.color = (glow, 0.4 * glow, 0.06 * glow, 1)
        d = self.r[:, :3] / np.linalg.norm(self.r[:, :3], axis=1)[:, None]
        far = (0.4 + 2.2 * np.abs(self.r[:, 3])) * (1 - math.exp(-max(f, 0) / 9)) * (1 - back)
        self.sparks.set(d * far[:, None], 0.010, AMBER * (1.6 * math.exp(-max(f, 0) / 18) + 0.12) * (f >= 0))
        return dict(camz=12.5 - 2.6 * spring(f, 0, 18, 80) - 0.7 * spring(f, 30, 16, 90),
                    hero=((0, 0, 0), 1.25 - 0.55 * out + 0.55 * back, max(0.18, 1 - out * 0.85 + back)),
                    rings=[(0, (0, 0, 0), 3, 0.9, 24)], fstop=0.22,
                    lights=dict(hero=40, key=420, rim=520, fill=90))


# ---------- 3 ----------
class Lock(Set):
    start, length = 120, 120

    def build(self):
        m, t = new_mat("helix")
        y = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Object"]}).outputs[1]
        self.wave = t.n("ShaderNodeValue")
        d = t.math("SUBTRACT", self.wave.outputs[0], t.math("ABSOLUTE", y))
        lit = t.math("MULTIPLY", d, 4.0, clamp=True)
        front = t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", d, d), -30.0))
        s = t.math("ADD", t.math("MULTIPLY", lit, 0.42), t.math("MULTIPLY", front, t.math("MULTIPLY", lit, 2.2)))
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.50, 0.46, 0.39, 1), "Roughness": 0.24, "Coat Weight": 0.6, "Emission Color": (1.0, 0.33, 0.025, 1), "Emission Strength": s})
        t.n("ShaderNodeOutputMaterial", {"Surface": b.outputs[0]})
        self.spin = link(bpy.data.objects.new("spin", None), self.coll)
        self.spin.parent = self.root
        self.helices = []
        for h in range(7):
            c = bpy.data.curves.new(f"helix{h}", "CURVE")
            c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", 0.058, 5, True
            sp = c.splines.new("NURBS")
            n = 130
            sp.points.add(n - 1)
            sp.order_u, sp.use_endpoint_u = 4, True
            for i, p in enumerate(sp.points):
                k = i / (n - 1)
                a = h / 7 * TAU + 0.25
                co = k * TAU * 6 + h
                R = 0.86 + 0.1 * math.sin(k * 3 + h)
                p.co = (math.cos(a) * R + math.cos(co) * 0.17, 0.95 + 0.14 * math.sin(h * 2.3) - k * 1.95, math.sin(a) * R + math.sin(co) * 0.17, 1)
            c.materials.append(m)
            o = link(bpy.data.objects.new(f"helix{h}", c), self.coll)
            o.parent = self.spin
            self.helices.append(o)
        r = np.random.RandomState(31)
        n = self.nl = 1500
        x, z = r.uniform(-4.6, 4.6, n), r.uniform(-4.2, 0.9, n)
        d = np.hypot(x, z)
        k = np.where(d < 1.45, (1.45 + 0.6 * r.rand(n)) / np.maximum(d, 0.05), 1)
        top = np.arange(n) % 2 == 0
        self.lip = np.stack([x * k, np.where(top, 0.42, -0.85), z * k], 1)
        self.scatter = r.uniform(-1, 1, (n, 3)) * (4, 5, 3)
        self.delay = r.rand(n) * 14
        self.heads = self.ps("lipid-heads", n, lit=True)
        j = np.repeat(np.arange(n), 5)
        self.tail_i = j
        self.tail_o = np.tile(np.linspace(0.1, 0.46, 5), n) * np.where(top[j], -1, 1)
        self.tails = self.ps("lipid-tails", len(j))

    def update(self, f):
        lift = float(ramp(f, 8, 34))
        drop = float(ramp(f, 48, 60, in_cubic))
        if self.free:
            lift = float(ramp(f, 0, 30))
        yh = 1.95 * lift * (1 - drop)
        self.spin.rotation_euler = (0, -0.5 + f * 0.008, 0)
        jolt = 1 + 0.10 * hit(f, 60, 7)
        self.spin.scale = (jolt, 1, jolt)
        for i, o in enumerate(self.helices):
            g = 1.0 if self.free else float(ramp(f, i * 1.6, 20 + i * 1.6, out_cubic))
            o.data.bevel_factor_end = max(g, 0.001)
            o.hide_render = g < 0.01
        self.wave.outputs[0].default_value = max(0, f - 60) * 0.07 if f >= 60 else -1
        t = clamp01((f - self.delay) / 26)
        t = np.ones(self.nl) if self.free else 1 - (1 - t) ** 3
        q = self.lip.copy()
        q[:, 1] += 0.035 * np.sin(f * 0.09 + q[:, 0] * 2.5 + q[:, 2])
        q[:, 1] -= 0.12 * hit(f, 60, 9) * np.exp(-((np.hypot(q[:, 0], q[:, 2]) - (f - 60) * 0.12) ** 2) * 2)
        p = self.scatter + (q - self.scatter) * t[:, None]
        b = (0.25 + 0.75 * t)[:, None]
        cz = 11.6 - 1.5 * spring(f, 0, 18, 80) - 1.5 * spring(f, 60, 13, 100)
        keep = 1.0 if self.free else clear_of_type(p, cz, 1230, 1320)
        self.heads.set(p, 0.055 * keep, BONE * 0.12 * b)
        tp = p[self.tail_i].copy()
        tp[:, 1] += self.tail_o * t[self.tail_i]
        self.tails.set(tp, 0.012 * (1.0 if self.free else keep[self.tail_i]), BONE * 0.07 * b[self.tail_i])
        return dict(camz=cz,
                    hero=((0, yh, 0), 1.15 + 0.7 * hit(f, 60, 8), 1.0),
                    rings=[(60, (0, 0, 0), 3.6, 1.6, 24), (66, (0, 0, 0), 2.4, 0.8, 24)], fstop=0.25,
                    lights=dict(hero=60 + 220 * hit(f, 60, 10), key=330, rim=420, fill=70))


# ---------- 4 ----------
REGIONS = [((-0.1, -0.25), 30, 0.34), ((-0.98, -0.78), 60, 0.5), ((0.42, -0.36), 90, 0.28), ((0.72, -0.05), 120, 0.3)]


def folds(p, k, bands, seed):
    s = np.abs(np.sin(math.pi * bands * smooth_noise(p, seed, k)))
    return np.exp(-(s / 0.36) ** 2)  # 1 in the grooves, 0 on the ridges


class Brain(Set):
    start, length = 240, 180

    def build(self):
        d, fc = ico(8)
        q = d * (1.3, 1.1, 1.0)
        q = q + 0.16 * np.stack([smooth_noise(d, 50 + i, 5.0) for i in range(3)], 1)  # bend the folds
        groove = folds(q, 7.5, 0.72, 12)
        fissure = 0.17 * np.exp(-(d[:, 2] / 0.10) ** 2) * (d[:, 1] > -0.25)
        lateral = np.exp(-((d[:, 1] + 0.22 - 0.35 * (d[:, 0] - 0.3)) / 0.05) ** 2) * (d[:, 0] > -0.35) * (np.abs(d[:, 2]) > 0.25)
        temporal = 0.14 * np.exp(-(((d[:, 0] - 0.3) / 0.45) ** 2 + ((d[:, 1] + 0.55) / 0.26) ** 2))
        groove = np.maximum(groove, lateral)
        r = 1 - 0.085 * groove - fissure + temporal
        y = d[:, 1]
        v = np.stack([d[:, 0] * 1.55 * r, y * np.where(y > 0, 1.12, 0.74) * r + 0.12 + 0.08 * d[:, 0], d[:, 2] * 1.12 * r], 1)
        ce, cf = ico(7)
        cg = np.exp(-(np.sin(ce[:, 1] * 26 + 1.6 * np.cos(2 * np.arctan2(ce[:, 2], ce[:, 0]))) / 0.55) ** 2)
        cv = ce * (0.58, 0.40, 0.80) * (1 - 0.05 * cg)[:, None] + (-1.0, -0.80, 0)
        n = 48
        sv, sf = [], []
        for i in range(25):
            t = i / 24
            for a in range(n):
                q = a * TAU / n
                rr = mix(0.27, 0.15, t)
                sv.append((-0.40 - 0.22 * t + math.cos(q) * rr, -0.55 - 1.0 * t, math.sin(q) * rr))
        for i in range(24):
            for a in range(n):
                sf.append((i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a))
        m, t = new_mat("cortex")
        gr = t.n("ShaderNodeAttribute", attribute_name="groove").outputs["Fac"]
        near = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeAttribute", attribute_name="near").outputs["Vector"]})
        n3 = t.n("ShaderNodeAttribute", attribute_name="near3").outputs["Fac"]
        self.levels = [t.n("ShaderNodeValue") for _ in range(4)]
        tot = None
        for lv, nr in zip(self.levels, [*near.outputs, n3]):
            x = t.math("MULTIPLY", lv.outputs[0], nr)
            tot = x if tot is None else t.math("ADD", tot, x)
        col = t.n("ShaderNodeMix", {"Factor": gr, 6: (0.20, 0.155, 0.125, 1), 7: (0.012, 0.007, 0.005, 1)}, data_type="RGBA").outputs[2]
        em = t.math("MULTIPLY", tot, t.math("SUBTRACT", 1.15, gr))
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": 0.36, "Coat Weight": 0.55, "Coat Roughness": 0.16, "Emission Color": (1.0, 0.33, 0.025, 1), "Emission Strength": em})
        t.n("ShaderNodeOutputMaterial", {"Surface": b.outputs[0]})
        self.spin = link(bpy.data.objects.new("spin", None), self.coll)
        self.spin.parent = self.root
        for name, vv, ff, g in (("cortex", v, fc, groove), ("cerebellum", cv, cf, cg), ("stem", np.array(sv), sf, np.zeros(len(sv)))):
            o = mesh_obj(name, vv, ff, self.coll, m, parent=self.spin)
            nr = np.stack([np.exp(-1.7 * (np.hypot(vv[:, 0] - p[0], vv[:, 1] - p[1]) / rad) ** 2) for p, _, rad in REGIONS], 1)
            if name != "cerebellum":
                nr[:, 1] *= 0.15
            if name == "stem":
                nr *= 0.2
            for an, kind, key, data in (("groove", "FLOAT", "value", g), ("near", "FLOAT_VECTOR", "vector", nr[:, :3]), ("near3", "FLOAT", "value", nr[:, 3])):
                o.data.attributes.new(an, kind, "POINT").data.foreach_set(key, np.asarray(data, np.float32).ravel())
        self.spots = []
        allv = np.concatenate([v, cv])
        for p, _, _ in REGIONS:
            c = allv[np.hypot(allv[:, 0] - p[0], allv[:, 1] - p[1]) < 0.07]
            self.spots.append(Vector((p[0], p[1], c[:, 2].max() + 0.06)))
        self.marks = self.ps("region-marks", 4)

    def update(self, f):
        yaw = 0.42 - 0.0042 * f
        back = spring(f, 150, 18, 70)
        cz = 11.2 - 1.1 * spring(f, 0, 18, 80) - 0.5 * spring(f, 30, 16, 90) - 0.4 * spring(f, 90, 16, 90) + (1.4 if self.free else 3.4) * back
        self.spin.rotation_euler = (0, yaw, 0)
        rot = Matrix.Rotation(yaw, 3, "Y")
        spots = [rot @ s for s in self.spots]
        front = Vector((0, 0, 1.5))
        stops = [(18, front)] + [(REGIONS[i][1], spots[i]) for i in range(4)] + [(165, front)]
        hero = front
        for (_, a), (at, b) in zip(stops, stops[1:]):
            k = float(ramp(f, at - 11, at, in_quad))
            if k > 0:
                hero = a.lerp(b, k) + Vector((0, 0.25, 0.35)) * math.sin(k * math.pi)
        dim = 1.0 if self.free else float(ramp(f, 0, 22)) * (1 - float(ramp(f, 158, 176)))
        for lv, (_, at, _) in zip(self.levels, REGIONS):
            lv.outputs[0].default_value = (0.55 + 1.5 * hit(f, at, 8)) * dim if f >= at else 0
        on = np.array([[1.0 if f >= at else 0.0] for _, at, _ in REGIONS])
        self.marks.set(np.array([s[:] for s in spots]), 0.035 * on[:, 0] * max(dim, 0.01), np.array([[2.6, 1.7, 0.7]]) * on)
        self.spots_now, self.camz = spots, cz
        return dict(camz=cz, hero=(tuple(hero), 0.95, 1.0), rings=[(at, tuple(s), 1.2, 1.1, 18) for (_, at, _), s in zip(REGIONS, spots)],
                    lights=dict(hero=55, key=560 * dim, rim=430 * dim, fill=60 * dim), dust=0.7, fstop=0)


# ---------- 5 ----------
class Time(Set):
    start, length = 420, 120

    def build(self):
        m = surface_mat("tick", (0.62, 0.40, 0.18), rough=0.25, metal=1.0, objcol=1.0)
        import bmesh
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.12, segments=2, affect="EDGES")
        me = bpy.data.meshes.new("tick")
        bm.to_mesh(me)
        bm.free()
        me.materials.append(m)
        self.ticks = []
        for i in range(60):
            o = link(bpy.data.objects.new(f"tick{i}", me), self.coll)
            o.parent = self.root
            self.ticks.append(o)

    @staticmethod
    def tick(i, s):
        u = i / 60
        a = math.pi / 2 - mix(u * TAU, u ** 1.2 * TAU * 2.1, s)
        r = mix(1.5, 0.75 + 1.05 * u, s)
        return Vector((math.cos(a) * r, math.sin(a) * r, mix(0, -9 + 9.2 * u, s))), a

    def update(self, f):
        s = float(ramp(f, 30, 88))
        hand = float(ramp(f, 6, 30, linear)) * 30 if f < 30 else 30 + 28 * float(ramp(f, 30, 104, out_quad))
        enter = 1.0 if self.free else spring(f, 0, 14, 120)
        leave = float(ramp(f, 0, 6)) * (1 - float(ramp(f, 106, 118)))
        for i, o in enumerate(self.ticks):
            p, a = self.tick(i, s)
            major = i % 5 == 0
            done = float(clamp01(hand - i + 1)) if f >= 0 else 0
            now = done * math.exp(-max(0, hand - i) / 5)
            o.location = (p.x * enter, p.y * enter, p.z)
            o.rotation_euler = (0, 0, a)
            o.scale = ((0.34 if major else 0.19) * (1 + 0.5 * now + 0.5 * s), 0.05 if major else 0.032, 0.09)
            fog = float(clamp01(1 + p.z / 13))
            o.color = (done * fog * (0.75 + 1.8 * now), done * fog * (0.27 + 0.9 * now), done * fog * (0.02 + 0.25 * now), 1)
        h = self.tick(hand, s)[0] * leave
        h.z += 0.12
        return dict(camz=12 - 1.8 * spring(f, 0, 18, 80) - spring(f, 60, 20, 50), roll=0.12 * s,
                    hero=(tuple(h), 1.1 - 0.35 * leave, 1.0), rings=[(k * 15, (0, 0, 0), 1.25, 0.7, 15) for k in range(8)],
                    fstop=0.3, lights=dict(hero=40, key=420, rim=300, fill=160))


# ---------- 6 ----------
MEMORY = [("What was", 1160, 15), ("I just", 1370, 30), ("saying?", 1580, 45)]


class Memory(Set):
    """The words are cut into cubes that fall into the particle."""
    start, length = 540, 60

    def build(self):
        if self.free:  # type belongs to Remotion there; the set is a field of drifting blank tiles
            r = np.random.RandomState(61)
            self.r = r.rand(9000, 6)
            self.tiles = self.ps("tiles", 9000, lit=True, shape="cube")
            return
        serif = self.stage.serif
        pts, self.lines = [], []
        for li, (body, base, at) in enumerate(MEMORY):
            ty = Type(self.coll, serif, body, 236, 84, 0, "#F2EBDD")
            ty.baseline = lambda b=base: b
            self.lines.append((ty, at))
            dg = bpy.context.evaluated_depsgraph_get()
            me = ty.ob.evaluated_get(dg).to_mesh()
            me.calc_loop_triangles()
            v = np.array([q.co[:2] for q in me.vertices])
            tri = v[np.array([q.vertices[:] for q in me.loop_triangles])]
            lo, hi = v.min(0), v.max(0)
            step = 5.0
            gx, gy = np.meshgrid(np.arange(lo[0], hi[0], step), np.arange(lo[1], hi[1], step))
            g = np.stack([gx.ravel(), gy.ravel()], 1)
            inside = np.zeros(len(g), bool)
            for a, b, c in tri:
                box = np.all((g >= np.minimum(np.minimum(a, b), c)) & (g <= np.maximum(np.maximum(a, b), c)), 1)
                q = g[box]
                cr = lambda p, s: (s[0] - p[0]) * (q[:, 1] - p[1]) - (s[1] - p[1]) * (q[:, 0] - p[0])
                e = np.stack([cr(a, b), cr(b, c), cr(c, a)])
                inside[np.flatnonzero(box)[np.all(e >= 0, 0) | np.all(e <= 0, 0)]] = True
            g = g[inside]
            pts.append(np.column_stack([g[:, 0] + 84, g[:, 1] - base, np.full(len(g), at), (g[:, 0] - lo[0]) / (hi[0] - lo[0]) * 7]))
        self.p = np.concatenate(pts)
        r = np.random.RandomState(62)
        self.r = r.uniform(-1, 1, (len(self.p), 3))
        self.p[:, 3] += np.abs(self.r[:, 2]) * 3
        self.cubes = Particles("word-cubes", len(self.p), self.coll, shape="cube")  # unlit, so letters match the solid type they replace

    def update(self, f):
        cz = 11.4 - 1.6 * spring(f, 0, 18, 80) + 0.6 * spring(f, 45, 18, 80)
        fed = 0.3 * float(ramp(f, 24, 34) + ramp(f, 39, 49) + ramp(f, 52, 59, linear))
        if self.free:
            t = clamp01((f - 15 * (1 + np.floor(self.r[:, 5] * 3)) - 10 * self.r[:, 4]) / 17)[:, None]
            a = self.r[:, 0] * TAU
            q = np.stack([np.cos(a) * (1.2 + 3.2 * self.r[:, 1]), np.sin(a) * (1.2 + 4.4 * self.r[:, 1]), -5 + 5.5 * self.r[:, 2]], 1)
            q[:, 1] += 0.05 * np.sin(f * 0.07 + a * 5)
            p = q * (1 - t ** 3)
            col = BONE * (0.05 + 0.22 * self.r[:, 3:4]) * (t <= 0) + AMBER * 0.9 * (t > 0)
            self.tiles.set(p, (0.012 + 0.018 * self.r[:, 3]) * (t[:, 0] < 1), col)
        else:
            plane = screen_plane(Matrix.Translation(self.origin + Vector((0, 0, cz))), cz)
            for ty, at in self.lines:
                ty.update(f, plane)
                ty.ob.hide_render = f >= at
            t = np.maximum(0, f - self.p[:, 2] - self.p[:, 3]) / 17
            live = (f >= self.p[:, 2]) & (t < 1)
            pull = (t ** 3)[:, None]
            loose = np.sin(np.minimum(1, t * 1.4) * math.pi / 2)[:, None]
            q = np.column_stack([self.p[:, 0], self.p[:, 1], np.zeros(len(t))]) + loose * (self.r * (80, 80, 160) + (24, 34, 60))
            q = q + (np.array([540, -ANCHOR_Y, 0]) - q) * pull
            col = np.where((t > 0.12)[:, None], AMBER, BONE)
            self.cubes.ob.matrix_world = plane
            self.cubes.set(q, np.where(live, 2.6 - 1.0 * np.minimum(1, t * 1.6), 0), col)
        return dict(camz=cz, hero=((0, 0, 0), 1.0 + fed, 1 + 0.4 * hit(f, 45, 10)),
                    rings=[(15, (0, 0, 0), 1.6, 0.8, 24), (30, (0, 0, 0), 2, 0.9, 24), (45, (0, 0, 0), 2.6, 1.2, 24)],
                    lights=dict(hero=90, key=160, rim=200, fill=60), fstop=0)


# ---------- 7 ----------
BEATS = [0, 24, 43, 60, 75, 90, 105]


class Body(Set):
    start, length = 600, 120

    def build(self):
        d, fc = ico(8)
        lo, hi = np.zeros(len(d)), np.full(len(d), 2.0)

        def inside(r):
            x, y, z = (d * r[:, None]).T
            return (x * x + 2.25 * z * z + y * y - 1) ** 3 - x * x * y ** 3 - 9 / 80 * z * z * y ** 3 < 0
        for i in np.linspace(0.02, 1.6, 80):  # find the outermost shell first, then refine
            lo = np.where(inside(np.full(len(d), i)), i, lo)
        hi = lo + 0.03
        for _ in range(24):
            m_ = (lo + hi) / 2
            k = inside(m_)
            lo, hi = np.where(k, m_, lo), np.where(k, hi, m_)
        r = (lo + hi) / 2
        v = d * r[:, None] * 1.28
        # Vessels: the borders between random cells, bent by noise so they branch and wander.
        q = v + 0.13 * np.stack([smooth_noise(v, 71 + i, 4.5) for i in range(3)], 1)

        def vessels(cells, seed, width):
            c = q[np.random.RandomState(seed).choice(len(q), cells, replace=False)]
            near = np.sort(np.stack([np.linalg.norm(q - p, axis=1) for p in c], 1), 1)[:, :2]
            return np.exp(-((near[:, 1] - near[:, 0]) / width) ** 2)
        ve = np.maximum(vessels(26, 74, 0.030), 0.5 * vessels(110, 75, 0.020))
        v = v * (1 + 0.018 * ve)[:, None]
        m, t = new_mat("heart")
        a = t.n("ShaderNodeAttribute", attribute_name="vein").outputs["Fac"]
        rr = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexCoord").outputs["Object"]}, operation="LENGTH").outputs["Value"]
        self.flow = t.n("ShaderNodeValue")
        x = t.math("SUBTRACT", rr, self.flow.outputs[0])
        w = t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", x, x), -14.0))
        fres = t.math("POWER", t.n("ShaderNodeLayerWeight", {"Blend": 0.3}).outputs["Facing"], 2.6)
        em = t.math("ADD", t.math("MULTIPLY", a, t.math("ADD", 0.35, t.math("MULTIPLY", w, 3.0))), t.math("ADD", t.math("MULTIPLY", w, 0.05), t.math("MULTIPLY", fres, 0.35)))
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.030, 0.008, 0.005, 1), "Roughness": 0.3, "Coat Weight": 0.5, "Coat Roughness": 0.1, "Emission Color": (1.0, 0.31, 0.02, 1), "Emission Strength": em})
        t.n("ShaderNodeOutputMaterial", {"Surface": b.outputs[0]})
        self.heart = self.mesh("heart", v, fc, m)
        self.heart.data.attributes.new("vein", "FLOAT", "POINT").data.foreach_set("value", ve.astype(np.float32))

    def update(self, f):
        last = max([b for b in BEATS if b <= f], default=0)
        age = max(f - last, 0)
        pulse = math.exp(-age / 3.2) + (0.45 * math.exp(-(age - 4) / 3) if age >= 4 else 0)
        grow = 1.0 if self.free else spring(f, 0, 15, 130)
        gone = 0.0 if self.free else float(ramp(f, 109, 119, in_cubic))
        self.heart.rotation_euler = (0.06, 0.5 * math.sin(f * 0.035 - 0.6), 0)
        self.heart.scale = (max(grow * (1 + 0.10 * pulse) * (1 - gone), 1e-3),) * 3
        self.flow.outputs[0].default_value = age * 0.13
        return dict(camz=12.2 - 1.7 * spring(f, 0, 18, 80) - 0.9 * spring(f, 60, 13, 100) - 0.12 * pulse,
                    hero=((0, 0, 1.25), 0.72 + 0.3 * pulse, 0.85), rings=[(b, (0, 0, -0.6), 3, 0.6, 18) for b in BEATS],
                    lights=dict(hero=14, key=520, rim=330, fill=60), fstop=0)


# ---------- 8 ----------
def curve_in(u):
    return np.where(u < 0.25, np.sin(np.clip(u / 0.25, 0, 1) * math.pi / 2) ** 1.6, np.exp(-(np.maximum(u - 0.25, 0) / 0.3) ** 1.5))


def curve_ed(u):
    return np.where(u < 0.75, np.sin(np.clip(u / 0.75, 0, 1) * math.pi / 2) ** 5, np.exp(-((u - 0.75) / 0.55) ** 2))


LANES = [(curve_in, 0.34, 1.0, 30), (curve_ed, -2.7, 1.05, 90)]


class Onset(Set):
    start, length = 720, 120
    PER = 5200

    def build(self):
        r = np.random.RandomState(81)
        n = self.PER * 2
        self.u = r.rand(n)
        self.v = np.where(np.arange(n) % 3 == 0, 1 - r.rand(n) ** 3 * 0.12, r.rand(n))
        self.z, self.w = r.uniform(-0.45, 0.45, n), r.uniform(-1, 1, n)
        self.beads = self.ps("beads", n, lit=True)
        glow = new_mat("runner")
        glow[1].n("ShaderNodeOutputMaterial", {"Surface": glow[1].n("ShaderNodeEmission", {"Color": (1, 0.72, 0.32, 1), "Strength": 3.0}).outputs[0]})
        v, fc = ico(3)
        self.runners = [self.mesh("runner", v, fc, glow[0]) for _ in LANES]
        self.lamps = []
        for _ in LANES:
            ld = bpy.data.lights.new("lamp", "POINT")
            ld.color, ld.shadow_soft_size = (1, 0.5, 0.12), 0.08
            o = link(bpy.data.objects.new("lamp", ld), self.coll)
            o.parent = self.root
            self.lamps.append(o)

    def update(self, f):
        u = f / 120
        split = float(ramp(f, 0, 9, out_cubic))
        join = float(ramp(f, 109, 119))
        age = f - self.u * 120
        settle = 1 - np.exp(-np.maximum(age, 0) / 5)
        first = np.arange(len(self.u)) < self.PER
        h = np.where(first, LANES[0][0](self.u) * LANES[0][2], LANES[1][0](self.u) * LANES[1][2])
        base = np.where(first, LANES[0][1], LANES[1][1])
        pop = np.where(first, hit(f, 30, 9), hit(f, 90, 9))
        fresh = np.exp(-np.maximum(age, 0) / 6)
        p = np.stack([mix(-1.7, 1.7, self.u) + self.w * 0.02, base + h * mix(1, self.v, settle) + 0.018 * np.sin(f * 0.08 + self.u * 14 + self.w * 3), self.z * settle], 1)
        a = np.where(self.v > 0.88, 0.7, 0.10 + 0.30 * self.v) + 0.9 * fresh + 0.7 * pop * self.v
        k = np.maximum(fresh, self.v * h)[:, None]
        fade = 1.0 if self.free else 1 - join
        self.beads.set(p, np.where(age >= 0, 0.013 + 0.010 * fresh, 0), (BONE * (1 - k) + AMBER * k) * a[:, None] * fade)
        rings = []
        for (c, b, ht, pk), o, l in zip(LANES, self.runners, self.lamps):
            at = split * (1 - join)
            y = b + float(c(np.array(min(max(u, 0), 1)))) * ht
            o.location = l.location = (mix(-1.7, 1.7, u) * at, y * at, 0.05)
            o.scale = (0.055 + 0.04 * hit(f, pk, 8),) * 3
            o.hide_render = at < 0.02
            l.data.energy = 16 + 60 * hit(f, pk, 8)
            rings.append((pk, (mix(-1.7, 1.7, pk / 120), b + ht, 0), 0.7, 1.2, 24))
        rest = max(1 - split, join)
        return dict(camz=11.4 - 1.2 * spring(f, 0, 18, 80), hero=((0, 0, 0), 1.0, max(rest, 0.0)), rings=rings, fstop=0.3,
                    lights=dict(hero=40, key=160, rim=200, fill=60), dust=0.6)


# ---------- 9 ----------
class Close(Set):
    start, length = 840, 60

    def build(self):
        r = np.random.RandomState(91)
        n = 9000
        self.uu = np.sqrt(r.rand(n))
        self.rad = 0.25 + self.uu * 3.2
        self.ang = (np.arange(n) % 3) * TAU / 3 + self.uu * 4.2 + r.uniform(-0.55, 0.55, n)
        self.y = r.uniform(-0.3, 0.3, n) * (1.3 - self.uu)
        self.late, self.sz = r.rand(n), r.rand(n) ** 3
        self.beads = self.ps("galaxy", n, lit=True)

    def update(self, f):
        t = in_cubic(clamp01((f - self.late * 8) / (30 - self.late * 8)))
        r = self.rad * (1 - t)
        a = self.ang + f * 0.03 + t * 3.4
        d = np.sin(a) * r
        p = np.stack([np.cos(a) * r, self.y * (1 - t) + d * 0.62, -d * 0.75], 1)
        k = np.maximum(t, 1 - self.uu)[:, None]
        cz = 9 + 1.6 * spring(f, 0, 18, 60) - 1.4 * spring(f, 30, 14, 80)
        keep = 1.0 if self.free else clear_of_type(p, cz, 1200, 1300)
        self.beads.set(p, (0.008 + 0.017 * self.sz) * (f < 30) * keep, (BONE * (1 - k) + AMBER * k) * (0.55 * (1.1 - self.uu * 0.6) * (1 - 0.4 * t))[:, None])
        return dict(camz=cz,
                    hero=((0, 0, 0), 0.8 + 0.5 * float(ramp(f, 20, 30)) + 1.1 * hit(f, 30, 7), 1.0), rings=[(30, (0, 0, 0), 3.4, 1.6, 28)],
                    fstop=0.16, dust=1 - 0.5 * float(ramp(f, 20, 34)), lights=dict(hero=120 + 300 * hit(f, 30, 9), key=160, rim=120, fill=20))


def clear_of_type(p, camz, y0, y1):
    """1 above screen row y0, fading to 0 by y1, so loose particles stay off the type."""
    y = ANCHOR_Y - p[:, 1] * F / np.maximum(camz - p[:, 2], 0.5)
    return clamp01((y1 - y) / (y1 - y0))


ALL = [Hook, Molecule, Lock, Brain, Time, Memory, Body, Onset, Close]
