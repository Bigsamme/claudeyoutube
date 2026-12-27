"""The eight sets of the echolocation film. All cues come from src/timing.json, in film frames.

Amber wavefronts are the bat's calls; pale ones are echoes. update(g) takes the global frame.
"""
import json

from core import *
from critters import Bat as BatModel, Moth, Waves

T = json.load(open(os.path.join(HERE, "..", "src", "timing.json")))
Q = T["cue"]
CALLS = T["calls"]
PALE = np.array((0.80, 0.86, 1.0)) * 0.9


def lerp3(a, b, t):
    return np.array(a, float) * (1 - t) + np.array(b, float) * t


class Set:
    def __init__(self, stage, origin, info):
        self.stage, self.start, self.length, self.name = stage, info["start"], info["length"], info["name"]
        self.coll = bpy.data.collections.new(self.name)
        stage.sc.collection.children.link(self.coll)
        self.root = link(bpy.data.objects.new(self.name, None), self.coll)
        self.root.location = origin
        self.marks = {}
        self.build()

    def show(self, on):
        self.coll.hide_render = not on

    def ps(self, name, n, **k):
        return Particles(name, n, self.coll, parent=self.root, **k)


def rings_at(times, pos, radius=2.2, power=0.9, life=26):
    return [(t, pos, radius, power, life) for t in times]


class Bat(Set):
    """A bat out of the dark, then a push in to the mouth as it calls."""
    MOUTH = np.array((0, 0.27, 0.40))

    def build(self):
        self.bat = BatModel(self.coll, self.root)
        self.w = Waves(self.coll, self.root, 6, 900)

    def update(self, g):
        push = spring(g, Q["so"], 18, 60)
        bob = 0.05 * math.sin(g * 0.30 + 1.2)
        glow = 0.75 + 0.45 * float(ramp(g, 0, 70)) + 0.5 * max([hit(g, c, 7) for c in CALLS["Bat"]])
        self.bat.update(g, glow=glow, amp=mix(0.34, 0.22, push))
        self.bat.pose((0, bob - 0.1, 0), (0.10 + 0.05 * math.sin(g * 0.02), 0.18 * math.sin(g * 0.019 + 0.5) * (1 - 0.6 * push), 0.03 * math.sin(g * 0.05)))
        m = self.MOUTH + (0, bob - 0.1, 0)
        waves = []
        for c in CALLS["Bat"]:
            k = (g - c) / 44
            if 0 <= k < 1:
                waves.append(dict(o=m, d=(0, 0, 1), r=0.12 + 4.0 * k, a=1.15, c=AMBER, p=1.1 * (1 - k) ** 1.2, w=0.012, ringed=True, size=0.55 + 0.5 * k))
        self.w.set(waves)
        on = float(ramp(g, Q["screams"] - 6, Q["screams"]))
        return dict(camz=mix(12.6 - 0.012 * g, 8.3, push), hero=(tuple(m), 0.22 + 0.16 * on, 0.35 + 0.55 * on),
                    rings=rings_at(CALLS["Bat"], tuple(m), 2.5, 0.8, 34), lights=dict(hero=14 + 34 * on, key=260 + 160 * push, rim=640, fill=70), focus=tuple(m))


class Echo(Set):
    """The camera rides behind the call to a moth, and the echo comes back past it."""

    def build(self):
        self.moth = Moth(self.coll, self.root)
        self.w = Waves(self.coll, self.root, 9, 700)

    def update(self, g):
        a, b = CALLS["Echo"]
        hit1, hit2 = Q["hits"] + 4, Q["echo"]
        self.moth.update(g, glow=0.55 + 1.3 * hit(g, hit1, 16) + 1.0 * hit(g, hit2, 14))
        mp = np.array((0.10 * math.sin(g * 0.06), 0.10 + 0.10 * math.sin(g * 0.09), 0))
        self.moth.pose(tuple(mp), (0.25, 0.25 * math.sin(g * 0.045), 0.16 * math.sin(g * 0.05)), 1.15)
        src = np.array((0, 0, 8.2))
        waves = []
        for call, land in ((a, hit1), (b, hit2)):
            t = (g - call) / (land - call)
            if 0 <= t < 1:
                for j in range(3):  # each call is a short train of three wavefronts
                    r = 8.0 * t - 0.45 * j
                    if r > 0.3:
                        waves.append(dict(o=src, d=(0, -0.02, -1), r=r, a=0.24, c=AMBER, p=0.95 - 0.25 * j, w=0.02, ringed=True, size=0.9))
        for land, life in ((hit1, 46), (hit2, 30)):
            for j in range(2):
                k = (g - land - 5 * j) / life
                if 0 <= k < 1:
                    waves.append(dict(o=mp, d=(0, 0, 1), r=0.35 + 6.4 * k, a=0.95, c=PALE, p=0.75 * (1 - k) ** 1.1, w=0.02, ringed=True, size=0.7 + 0.3 * k))
        self.w.set(waves)
        # The light is the sound itself: out along the lane, then home again.
        t1, t2 = float(ramp(g, a, hit1, in_quad)), float(ramp(g, Q["bounces"], Q["bounces"] + 26, in_quad))
        z = mix(5.2, 0.4, t1)
        power = 0.85 + 0.6 * hit(g, hit1, 8) + 0.5 * hit(g, hit2, 8)
        home = 1 - 0.45 * t2 * (1 - float(ramp(g, b, hit2)))
        return dict(camz=9.6 - 0.7 * spring(g, hit1, 16, 80), hero=((float(mp[0]) * t1, mix(-0.5, float(mp[1]) + 0.02, t1), z if g < hit1 else -0.35), mix(0.42, 0.8, t1), power * home),
                    rings=rings_at([hit1, hit2], (0, 0.1, 0.1), 3.0, 1.1, 30), lights=dict(hero=70, key=230, rim=330, fill=55), focus=tuple(mp), hold=True)


class Distance(Set):
    """Side view: one call, timed out and back across a known gap."""
    A, B = np.array((-1.02, -0.62, 0)), np.array((0.98, 1.75, 0))

    def build(self):
        self.bat, self.moth = BatModel(self.coll, self.root), Moth(self.coll, self.root, tag="d")
        self.w = Waves(self.coll, self.root, 8, 620)

    def update(self, g):
        A = self.A + (0, 0.03 * math.sin(g * 0.3), 0)
        B = self.B + (0.02 * math.sin(g * 0.11), 0.03 * math.sin(g * 0.13), 0)
        d = (B - A) / np.linalg.norm(B - A)
        L = float(np.linalg.norm(B - A))
        waves, trip, hits = [], None, []
        for c, leg in zip(CALLS["Distance"], (20, 26)):
            t = (g - c) / leg
            hits.append(c + leg)
            for j in range(2):
                if 0 <= t - 0.1 * j < 1:
                    waves.append(dict(o=A + d * 0.2, d=d, r=0.1 + (L - 0.45) * (t - 0.1 * j), a=0.42, c=AMBER, p=1.15 - 0.4 * j, w=0.014))
                if 0 <= t - 1 - 0.1 * j < 1:
                    waves.append(dict(o=B, d=-d, r=0.35 + (L - 0.6) * (t - 1 - 0.1 * j), a=0.42, c=PALE, p=0.95 - 0.35 * j, w=0.014))
            if 0 <= t <= 2:
                trip = 1 - abs(t - 1)
        self.w.set(waves)
        lit = max(hit(g, h, 10) for h in hits)
        self.bat.update(g, glow=1.0, amp=0.42)
        self.bat.pose(tuple(A + (-0.10, -0.12, -0.1)), (-0.25, 0.75, -0.42), 0.52)
        self.moth.update(g, glow=0.7 + 1.2 * lit)
        self.moth.pose(tuple(B), (0.35, -0.55, 0.5), 0.62)
        at = A + d * (0.25 + (L - 0.45) * (trip if trip is not None else 0))
        self.marks = dict(bat=tuple(A), moth=tuple(B))
        return dict(camz=10.4 - 0.5 * spring(g, Q["ten"], 18, 60), hero=((float(at[0]), float(at[1]), 0.18), 0.42, 0.85 + 0.4 * lit),
                    rings=rings_at(hits, tuple(B), 0.9, 0.8, 22) + rings_at([CALLS["Distance"][1] + 52], tuple(A), 0.9, 0.8, 22),
                    lights=dict(hero=26, key=300, rim=380, fill=60), focus=(float(at[0]), float(at[1]), 0.18))


class Size(Set):
    """One call, two targets: the larger one throws back the stronger echo."""
    SRC, SM, LG = np.array((0, -1.30, 0.3)), np.array((-1.12, 1.25, 0)), np.array((0.72, 1.15, 0))

    def build(self):
        self.a, self.b = Moth(self.coll, self.root, seed=9, tag="s"), Moth(self.coll, self.root, seed=21, tag="l")
        self.w = Waves(self.coll, self.root, 9, 700)

    def update(self, g):
        waves, lands = [], []
        for c, leg in zip(CALLS["Size"], (22, 20)):
            lands.append(c + leg)
            t = (g - c) / leg
            if 0 <= t < 1.12:
                waves.append(dict(o=self.SRC, d=(0, 1, 0), r=0.1 + 2.35 * t, a=0.75, c=AMBER, p=1.15 * (1 - max(0, t - 1) * 8), w=0.014))
            for tgt, r0, p, w, half in ((self.SM, 0.26, 0.38, 0.008, 0.30), (self.LG, 0.72, 1.35, 0.028, 0.62)):
                for j in range(1 if tgt is self.SM else 3):
                    k = (g - c - leg - 4 * j) / 26
                    if 0 <= k < 1:
                        waves.append(dict(o=tgt, d=self.SRC - tgt, r=r0 + (2.2 - r0) * k, a=half, c=PALE, p=p * (1 - 0.6 * k), w=w, size=0.6 if tgt is self.SM else 1.25))
        self.w.set(waves)
        lit = max(hit(g, h, 12) for h in lands)
        big = spring(g, Q["bigger"], 14, 90)
        self.a.update(g, glow=0.55 + 0.4 * lit)
        self.a.pose(tuple(self.SM + (0, 0.04 * math.sin(g * 0.1), 0)), (0.25, 0.3, 0.12), 0.34)
        self.b.update(g + 9, rate=0.8, glow=0.7 + 1.1 * lit)
        self.b.pose(tuple(self.LG + (0, 0.05 * math.sin(g * 0.08 + 1), 0)), (0.25, -0.2, -0.08), 1.02 + 0.10 * big)
        self.marks = dict(small=tuple(self.SM), large=tuple(self.LG))
        return dict(camz=10.2, hero=(tuple(self.SRC), 0.5, 0.95), rings=rings_at(CALLS["Size"], tuple(self.SRC), 1.0, 0.7, 20) + rings_at(lands, tuple(self.LG), 1.5, 0.7, 24),
                    lights=dict(hero=42, key=330, rim=380, fill=70), focus=tuple(self.SRC))


class Pitch(Set):
    """The moth closes in while its echoes bunch up ahead of it."""
    SRC = np.array((-1.0, -1.05, 0.2))

    def build(self):
        self.moth = Moth(self.coll, self.root, tag="p")
        self.w = Waves(self.coll, self.root, 12, 460)

    def at(self, g):
        t = float(ramp(g, Q["pitch"] - 6, Q["closer"] + 16, lambda t: t * t * (3 - 2 * t)))
        return lerp3((1.12, 1.85, -1.2), (0.05, 0.22, 0.5), t) + (0.04 * math.sin(g * 0.21), 0.04 * math.sin(g * 0.17), 0)

    def update(self, g):
        p = self.at(g)
        waves = []
        for c in CALLS["Pitch"]:
            k = (g - c) / 40
            if 0 <= k < 1:
                o = self.at(c)
                waves.append(dict(o=o, d=self.SRC - o, r=0.2 + 2.9 * k, a=0.55, c=PALE, p=1.0 * (1 - k) ** 0.7, w=0.012))
        self.w.set(waves)
        near = float(ramp(g, Q["higher"], Q["closer"] + 10))
        self.moth.update(g, glow=0.8 + 0.6 * near)
        self.moth.pose(tuple(p), (0.45, -0.35, 0.75), 0.62 + 0.30 * near)
        self.marks = dict(moth=tuple(p))
        return dict(camz=10.0 - 0.5 * near, hero=(tuple(self.SRC), 0.45 + 0.1 * near, 0.95), rings=rings_at([Q["closer"]], tuple(self.SRC), 1.6, 0.9, 24),
                    lights=dict(hero=46, key=320, rim=400, fill=70), focus=tuple(p))


class Rate(Set):
    """The feeding buzz: calls stack up until they are almost continuous."""

    def build(self):
        self.moth = Moth(self.coll, self.root, tag="r")
        self.w = Waves(self.coll, self.root, 26, 420)

    def update(self, g):
        live = [c for c in CALLS["Rate"] if 0 <= g - c < 30]
        waves = []
        for c in live[-26:]:
            k = (g - c) / 30
            waves.append(dict(o=(0, 0, -4.5), d=(0, 0, 1), r=0.6 + 11.5 * k * (0.5 + 0.5 * k), a=0.62, c=AMBER, p=1.7 * min(1, k * 6) * (1 - k), w=0.016, ringed=True, size=1.5))
        self.w.set(waves)
        rush = float(ramp(g, Q["calls"], Q["second"], linear))
        amp = 0.10 + 0.24 * rush
        p = np.array((amp * math.sin(g * 0.17), 0.25 + amp * math.sin(g * 0.23), 0.6 + 1.6 * rush))
        self.moth.update(g, rate=1.4, glow=0.8 + 0.8 * rush)
        self.moth.pose(tuple(p), (0.3, 0.5 * math.sin(g * 0.13), 0.35 * math.sin(g * 0.17)), 0.80)
        self.marks = dict(moth=tuple(p))
        return dict(camz=10.4 - 1.3 * rush, hero=((0, 0, -4.2), 0.9 + 0.5 * rush, 0.8 + 0.45 * rush), rings=rings_at([Q["faster"], Q["andFaster"], Q["hundred"]], (0, 0, -1.5), 3.4, 1.0, 26),
                    lights=dict(hero=170 + 120 * rush, key=260, rim=300, fill=50), focus=tuple(p), roll=0.10 * math.sin(g * 0.05) * rush)


class Picture(Set):
    """One last wavefront sweeps a cave and leaves every surface it touches as a point."""

    def build(self):
        r = np.random.RandomState(31)
        n = 24000
        z = -13 + 20 * r.rand(n)
        a = r.rand(n) * TAU
        q = np.column_stack([np.cos(a) * 2, np.sin(a) * 2, z * 0.55])
        rad = np.array(3.15 + 0.62 * smooth_noise(q, 41, 1.3) + 0.22 * smooth_noise(q, 42, 4.2))
        rad = np.maximum(rad, 2.0)
        wall = np.column_stack([np.cos(a) * rad * 0.66, np.sin(a) * rad * 0.98 + 0.3, z])
        spikes = []
        for i in range(26):  # stalactites and stalagmites
            x, zz, up = r.uniform(-1.9, 1.9), r.uniform(-9, 1), r.rand() < 0.6
            h, w, m = r.uniform(0.9, 2.1), r.uniform(0.12, 0.3), 230
            t = np.sqrt(r.rand(m))
            b = r.rand(m) * TAU
            y = 3.3 - h * (1 - t) if up else -2.7 + h * (1 - t)
            spikes.append(np.column_stack([x + np.cos(b) * w * t, y, zz + np.sin(b) * w * t]))
        self.p = np.concatenate([wall, *spikes])
        self.u = r.rand(len(self.p))
        self.pts = self.ps("cave", len(self.p))
        self.moth = Moth(self.coll, self.root, tag="c")
        self.w = Waves(self.coll, self.root, 3, 1400)

    def update(self, g):
        c = CALLS["Picture"][0]
        src = np.array((0, 0, 7.5))
        front = 21.0 * float(ramp(g, c - 4, Q["picture"], linear)) + (0.01 if g > c - 4 else 0)
        d = np.linalg.norm(self.p - src, axis=1)
        age = front - d
        fresh = np.exp(-np.maximum(age, 0) / 1.6)
        seen = clamp01(age / 0.25)
        depth = clamp01((self.p[:, 2] + 13) / 17)
        col = (PALE * 0.42 * (1 - depth[:, None]) + AMBER * 0.55 * depth[:, None]) * (0.25 + 0.75 * self.u[:, None]) + AMBER * 1.3 * fresh[:, None]
        self.pts.set(self.p, (0.008 + 0.014 * self.u ** 2) * seen * (1 + 0.8 * fresh), col)
        waves = [dict(o=src, d=(0, 0, -1), r=max(front - 0.25 * j, 0.01), a=0.5, c=AMBER, p=0.5 * (0.6 < front < 19), w=0.02, ringed=True) for j in range(2)]
        self.w.set(waves)
        mlit = clamp01((front - 7.0) / 1.5)
        self.moth.update(g, glow=float(0.05 + 1.1 * mlit + 0.9 * hit(g, Q["picture"], 14)))
        mp = (0.08 * math.sin(g * 0.08), 0.15 + 0.06 * math.sin(g * 0.11), 0)
        self.moth.pose(mp, (0.3, 0.3 * math.sin(g * 0.05), 0.12), 0.95)
        self.marks = dict(moth=mp)
        return dict(camz=9.6 - 0.02 * (g - self.start), hero=((0, 0.1, -0.5), 0.62, 0.35 + 0.75 * float(mlit)), rings=rings_at([Q["picture"]], (0, 0.1, 0), 3.0, 1.0, 26),
                    lights=dict(hero=30 + 70 * float(mlit), key=60 + 200 * float(mlit), rim=300 * float(mlit) + 20, fill=30), focus=mp)


class Close(Set):
    """Loose sound gathers into the bat."""

    def build(self):
        self.bat = BatModel(self.coll, self.root)
        self.w = Waves(self.coll, self.root, 6, 900)

    def update(self, g):
        t = float(ramp(g, self.start - 10, Q["name"] + 16, linear))
        solid = t > 0.86
        for o in self.coll.objects:
            if o.type == "MESH" and o.name.startswith("bat") and "dots" not in o.name:
                o.hide_render = not solid
        calls = CALLS["Close"]
        out = 1 - 0.55 * float(ramp(g, T["total"] - 16, T["total"] + 4))
        self.bat.update(g, rate=0.24, amp=0.30, base=0.14, glow=(1.15 + 0.6 * max(hit(g, c, 10) for c in calls)) * out, assemble=min(1.0, t))
        bob = 0.05 * math.sin(g * 0.24 + 1.2)
        self.bat.pose((0, bob + 0.05, 0), (0.08, 0.14 * math.sin(g * 0.03), 0.02 * math.sin(g * 0.05)))
        m = np.array((0, 0.27 + bob + 0.05, 0.40))
        waves = []
        for c in calls[1:]:
            k = (g - c) / 60
            if 0 <= k < 1:
                waves.append(dict(o=m, d=(0, 0, 1), r=0.12 + 4.6 * k, a=1.2, c=AMBER, p=0.95 * (1 - k) ** 1.2, w=0.012, ringed=True, size=0.6 + 0.5 * k))
        self.w.set(waves)
        return dict(camz=12.4 - 0.55 * spring(g, Q["withSound"], 20, 40), hero=(tuple(m), 0.40, (0.65 + 0.4 * hit(g, calls[2], 12)) * out),
                    rings=rings_at(calls, tuple(m), 3.4, 1.1, 36), lights=dict(hero=30 * out, key=400 * out, rim=620 * out, fill=60), focus=tuple(m))


ALL = [Bat, Echo, Distance, Size, Pitch, Rate, Picture, Close]
