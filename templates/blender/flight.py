"""One unbroken camera flight through several 3D sets, with on-screen positions exported for Remotion overlays.

Subclass Set per scene: build() makes the objects, update(frame) poses them and returns the shot:
  dict(camz=distance, hero=(xyz, size, power), focus=xyz, lights=dict(hero,key,rim,fill), rings=[(at, xyz, radius, power, life)], roll=0, dust=1, fstop=0)
Then: Flight(stage, stops, sets, events=[...]).main()   Command line: --out DIR --frames 0-99|3,50 --part 0/4 --track FILE --track-only
  stops: xyz of each set, about 18 apart in z (they recede into -z).   hop: frames of flight before each scene starts.
  events: frames where the hero light flares.   See demo/blender_demo.py for a full example.
"""
import argparse
import json
import os
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view

import core
from core import *


class Set:
    def __init__(self, stage, origin, start, length, name):
        self.stage, self.start, self.length, self.name = stage, start, length, name
        self.coll = bpy.data.collections.new(name)
        stage.sc.collection.children.link(self.coll)
        self.root = link(bpy.data.objects.new(name, None), self.coll)
        self.root.location = origin
        self.marks = {}  # name -> xyz, exported per frame for labels
        self.build()

    def ps(self, name, n, **k):
        return Particles(name, n, self.coll, parent=self.root, **k)


def blend(p, q, t):
    lp = dict(hero=60, key=220, rim=260, fill=50)
    a, b = {**lp, **p.get("lights", {})}, {**lp, **q.get("lights", {})}
    h = lambda i: mix(p["hero"][i], q["hero"][i], t)
    return dict(camz=mix(p["camz"], q["camz"], t), roll=mix(p.get("roll", 0), q.get("roll", 0), t),
                hero=(tuple(mix(np.array(p["hero"][0]), np.array(q["hero"][0]), t)), h(1), h(2)),
                lights={k: mix(a[k], b[k], t) for k in lp}, dust=mix(p.get("dust", 1), q.get("dust", 1), t), fstop=0)


class Flight:
    def __init__(self, stage, stops, sets, hop=14, events=(), drift=1.0):
        self.stage, self.O, self.sets, self.hop, self.drift = stage, [Vector(p) for p in stops], sets, hop, drift
        self.P = np.array(stops, float)
        ev = np.array(sorted(events), float)
        core.beat = lambda f: math.exp(-(f - ev[ev <= f]).min() / 5) if (ev <= f).any() else 0.0

    def dust(self, n=9000, colors=(AMBER, BONE), seed=3):
        """Specks along the whole route."""
        r, P = np.random.RandomState(seed), self.P
        s = r.uniform(0, max(len(P) - 1, 1e-6), n)
        i = np.minimum(s.astype(int), max(len(P) - 2, 0))
        t = (s - i)[:, None]
        t = t * t * (3 - 2 * t)
        st = self.stage
        st.dust_p = P[i] * (1 - t) + P[np.minimum(i + 1, len(P) - 1)] * t + r.uniform(-1, 1, (n, 3)) * (5.5, 6.5, 6)
        st.dust_s = 0.004 + 0.011 * r.rand(n) ** 2
        st.dust_c = np.where(r.rand(n)[:, None] > 0.65, colors[0], colors[1]) * r.uniform(0.12, 0.6, n)[:, None]
        bpy.data.objects.remove(st.dust.ob)
        st.dust = Particles("dust", n, st.base)

    def lane(self, z):
        """Centre of the open lane at depth z: still in front of each set, bending behind it, so nothing crosses a subject."""
        out = np.repeat(self.P[:1, :2], len(z), 0)
        for a, b in zip(self.P, self.P[1:]):
            lo, hi = b[2] + 11.5, a[2] - 1.0
            t = np.clip((hi - z) / (hi - lo), 0, 1)
            out += (b - a)[:2] * (t * t * (3 - 2 * t))[:, None]
        return out

    def fibres(self, n=28, base="#2A221E", glow="#FFA51F", power=0.42, seed=4):
        """Filaments beside the whole route with pulses of light running along them. More than about 30 looks busy."""
        r = np.random.RandomState(seed)
        m, t = new_mat("fibre")
        z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
        self.clock = t.n("ShaderNodeValue")
        w = t.math("FRACT", t.math("ADD", t.math("ADD", t.math("MULTIPLY", z, 0.11), self.clock.outputs[0]), t.n("ShaderNodeObjectInfo").outputs["Random"]))
        w = t.math("SUBTRACT", w, 0.5)
        pulse = t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", w, w), -160.0))
        d = t.math("DIVIDE", t.n("ShaderNodeCameraData").outputs["View Distance"], 17.0)
        fog = t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", d, d), -1.0))
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin(base), 1), "Roughness": 0.35, "Coat Weight": 0.4, "Emission Color": (*lin(glow), 1), "Emission Strength": t.math("MULTIPLY", fog, t.math("ADD", 0.006, t.math("MULTIPLY", pulse, power)))})
        t.n("ShaderNodeOutputMaterial", {"Surface": b.outputs[0]})
        far = self.P[-1, 2] - 28
        k = max(8, int(-far * 1.05))  # about one bend per unit, so short routes stay as smooth as long ones
        for _ in range(n):
            zs = np.linspace(-2.5, far, k)
            ang = r.uniform(0, TAU) + np.cumsum(r.normal(0, 0.055, k))
            rad = r.uniform(5.6, 11) + 0.8 * np.sin(zs * r.uniform(0.15, 0.4) + r.uniform(0, TAU))
            p = np.column_stack([self.lane(zs) + np.column_stack([np.cos(ang), np.sin(ang)]) * rad[:, None], zs, np.ones(k)])
            c = bpy.data.curves.new("fibre", "CURVE")
            c.dimensions, c.bevel_depth, c.bevel_resolution = "3D", r.uniform(0.012, 0.05), 2
            sp = c.splines.new("NURBS")
            sp.points.add(k - 1)
            sp.points.foreach_set("co", p.astype(np.float32).ravel())
            sp.order_u, sp.use_endpoint_u, sp.resolution_u = 4, True, 3
            c.materials.append(m)
            link(bpy.data.objects.new("fibre", c), self.stage.base)

    def screen(self, p):
        v = world_to_camera_view(self.stage.sc, self.stage.cam, Vector(p))
        return [round(v.x * W, 1), round((1 - v.y) * H, 1)]

    def pose(self, frame):
        """Set everything up for one frame; returns the overlay record."""
        W_, O = self.sets, self.O
        i = max(j for j, q in enumerate(W_) if q.start <= frame)
        cur, C = W_[i], O[i].copy()
        st = cur.update(frame)
        end = cur.start + cur.length
        t = float(ramp(frame, end - self.hop, end)) if i < len(W_) - 1 else 0.0
        focus = O[i] + Vector(st["focus"])
        if t > 0:
            nx = W_[i + 1].update(frame)
            C = O[i].lerp(O[i + 1], t)
            focus = focus.lerp(O[i + 1] + Vector(nx["focus"]), t)
            rings = [(at, tuple(Vector(p) + O[i] - C), *rest) for at, p, *rest in st.get("rings", [])]  # rings stay with the set being left
            st = blend(st, nx, t)
            st["rings"] = rings
            st["roll"] += 0.20 * math.sin(t * math.pi) * (1 if O[i + 1].x > O[i].x else -1)
        for j, q in enumerate(W_):
            q.coll.hide_render = not (j == i or (j == i + 1 and t > 0))
        rot = (0.026 * math.sin(frame * 0.021) * self.drift, 0.050 * math.sin(frame * 0.017 + 0.4) * self.drift, 0)
        self.stage.place(frame, frame, st, origin=C, rot=rot)
        if hasattr(self, "clock"):
            self.clock.outputs[0].default_value = frame / 15
        self.stage.sc.frame_set(frame)
        bpy.context.view_layer.update()
        lens = self.stage.cam.matrix_world.translation
        for q in W_[i:i + 2] if t > 0 else [cur]:
            for v in vars(q).values():
                v = getattr(v, "ps", v)
                if isinstance(v, Particles):
                    v.clear_lens(lens, 0.8, 2.6)
        self.stage.dust.clear_lens(lens, 2.0, 5.0)
        return dict(frame=frame, hero=self.screen(C + Vector(st["hero"][0])), focus=self.screen(focus), marks={k: self.screen(O[i] + Vector(v)) for k, v in cur.marks.items()})

    def main(self, argv=None):
        ap = argparse.ArgumentParser()
        ap.add_argument("--out")
        ap.add_argument("--frames")
        ap.add_argument("--part", default="0/1")
        ap.add_argument("--track")
        ap.add_argument("--track-only", action="store_true")
        a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if argv is None else argv)
        total = self.sets[-1].start + self.sets[-1].length
        spec = a.frames or f"0-{total - 1}"
        lo_hi = [int(x) for x in spec.split("-")] if "-" in spec else None
        fr = list(range(lo_hi[0], lo_hi[1] + 1)) if lo_hi else [int(x) for x in spec.split(",")]
        k, n = map(int, a.part.split("/"))
        img = self.stage.sc.render.image_settings
        img.file_format, img.compression = "PNG", 5
        track = []
        for f in fr[k * len(fr) // n:(k + 1) * len(fr) // n]:
            track.append(self.pose(f))
            if a.out and not a.track_only:
                self.stage.sc.render.filepath = os.path.join(os.path.abspath(a.out), f"f{f:04d}.png")
                bpy.ops.render.render(write_still=True)
                print("FRAME", f, flush=True)
        if a.track:
            json.dump(track, open(a.track, "w"), separators=(",", ":"))
