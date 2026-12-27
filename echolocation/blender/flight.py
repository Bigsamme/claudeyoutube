"""Echolocation backdrop: one unbroken flight through all eight sets, with no cuts.

The camera leaves each set as its sentence ends and lands in the next as the new one begins.
Also writes track.json, the on-screen positions Remotion uses to lock its overlays to the 3D.

blender -b -P flight.py -- --out DIR --track FILE [--frames ...] [--part 0/4] [--track-only]
"""
import argparse
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from bpy_extras.object_utils import world_to_camera_view
from core import *
import core
import sets

ap = argparse.ArgumentParser()
ap.add_argument("--out", default="")
ap.add_argument("--track")
ap.add_argument("--track-only", action="store_true")
ap.add_argument("--frames", default="")
ap.add_argument("--part", default="0/1")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
T = sets.T
if not a.frames:
    a.frames = f"0-{T['total'] - 1}"
if "-" in a.frames:
    lo, hi = map(int, a.frames.split("-"))
    frames = list(range(lo, hi + 1))
else:
    frames = [int(x) for x in a.frames.split(",")]
k, n = map(int, a.part.split("/"))
frames = frames[k * len(frames) // n:(k + 1) * len(frames) // n]

# The light flares with each call the bat makes, instead of on a fixed beat.
EVENTS = np.array(sorted(c for v in T["calls"].values() for c in v))


def call_pulse(frame):
    past = frame - EVENTS[EVENTS <= frame]
    return math.exp(-past.min() / 5) if len(past) else 0.0


core.beat = call_pulse

# Where each set stands.
STOPS = [(0, 0, 0), (10, 2, -18), (1, 8, -37), (-9, 3, -56), (0, -5, -75), (9, 0, -94), (1, 7, -114), (-8, 0, -134)]
O = [Vector(p) for p in STOPS]
HOP = 14  # frames in flight before each downbeat


def along(s):
    """Point on the route; s counts sets (0..7)."""
    s = np.clip(s, 0, 7)
    i = np.minimum(s.astype(int), 6)
    t = (s - i)[:, None]
    t = t * t * (3 - 2 * t)
    P = np.array(STOPS, float)
    return P[i] * (1 - t) + P[i + 1] * t


def corridor(z):
    """Centre of the open lane at depth z. It holds still from the camera to each set, then bends
    behind it, so no fibre ever crosses in front of a subject."""
    P = np.array(STOPS, float)
    out = np.repeat(P[:1, :2], len(z), 0)
    for a_, b_ in zip(P, P[1:]):
        lo_, hi_ = b_[2] + 11.5, a_[2] - 1.0
        t = np.clip((hi_ - z) / (hi_ - lo_), 0, 1)
        out += (b_ - a_)[:2] * (t * t * (3 - 2 * t))[:, None]
    return out


rng = np.random.RandomState(3)
stage = Stage()
nd = 9000
s = rng.uniform(-0.25, 7.4, nd)
stage.dust_p = along(s) + rng.uniform(-1, 1, (nd, 3)) * (5.5, 6.5, 6)
stage.dust_p[:, 2] -= np.maximum(s - 7, 0) * 20
stage.dust_s = 0.004 + 0.011 * rng.rand(nd) ** 2
stage.dust_c = np.where(rng.rand(nd)[:, None] > 0.65, AMBER, BONE) * rng.uniform(0.12, 0.6, nd)[:, None]
bpy.data.objects.remove(stage.dust.ob)
stage.dust = Particles("dust", nd, stage.base)

# Nerve fibres that run the whole route, carrying a pulse on every beat.
m, t = new_mat("fibre")
z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
clock = t.n("ShaderNodeValue")
ph = t.n("ShaderNodeObjectInfo").outputs["Random"]
w = t.math("FRACT", t.math("ADD", t.math("ADD", t.math("MULTIPLY", z, 0.11), clock.outputs[0]), ph))
w = t.math("SUBTRACT", w, 0.5)
pulse = t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", w, w), -160.0))
dist = t.math("DIVIDE", t.n("ShaderNodeCameraData").outputs["View Distance"], 17.0)
fog = t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", dist, dist), -1.0))
b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.022, 0.015, 0.012, 1), "Roughness": 0.35, "Coat Weight": 0.4, "Emission Color": (1.0, 0.33, 0.025, 1), "Emission Strength": t.math("MULTIPLY", fog, t.math("ADD", 0.006, t.math("MULTIPLY", pulse, 0.42)))})
t.n("ShaderNodeOutputMaterial", {"Surface": b.outputs[0]})
for i in range(28):
    z_ = np.linspace(-2.5, -162, 170)
    ang = rng.uniform(0, TAU) + np.cumsum(rng.normal(0, 0.055, 170))
    rad = rng.uniform(5.6, 11) + 0.8 * np.sin(z_ * rng.uniform(0.15, 0.4) + rng.uniform(0, TAU))
    p = np.column_stack([corridor(z_) + np.column_stack([np.cos(ang), np.sin(ang)]) * rad[:, None], z_])
    c = bpy.data.curves.new("fibre", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution = "3D", rng.uniform(0.012, 0.05), 2
    sp = c.splines.new("NURBS")
    sp.points.add(len(p) - 1)
    sp.points.foreach_set("co", np.column_stack([p, np.ones(len(p))]).astype(np.float32).ravel())
    sp.order_u, sp.use_endpoint_u, sp.resolution_u = 4, True, 3
    c.materials.append(m)
    link(bpy.data.objects.new("fibre", c), stage.base)

world = [c(stage, STOPS[i], T["scenes"][i]) for i, c in enumerate(sets.ALL)]
stage.sc.node_tree.links.new(next(q for q in stage.sc.node_tree.nodes if q.type == "GLARE").outputs[0], next(q for q in stage.sc.node_tree.nodes if q.type == "COMPOSITE").inputs[0])
stage.raw.mute = True  # Remotion adds the grain last, over everything


def blend(p, q, t):
    lp = {"hero": 60, "key": 220, "rim": 260, "fill": 50}
    L0, L1 = {**lp, **p.get("lights", {})}, {**lp, **q.get("lights", {})}
    h = lambda i: mix(p["hero"][i], q["hero"][i], t)
    return dict(camz=mix(p["camz"], q["camz"], t), roll=mix(p.get("roll", 0), q.get("roll", 0), t),
                hero=(tuple(mix(np.array(p["hero"][0]), np.array(q["hero"][0]), t)), h(1), max(h(2), 0.75 * math.sin(t * math.pi))),
                lights={k: mix(L0[k], L1[k], t) for k in lp}, dust=mix(p.get("dust", 1), q.get("dust", 1), t),
                fstop=0 if 0 < t < 1 else p.get("fstop", 0), rings=[])


def screen(p):
    v = world_to_camera_view(stage.sc, stage.cam, Vector(p))
    return [round(v.x * W, 1), round((1 - v.y) * H, 1)]


if a.out:
    os.makedirs(a.out, exist_ok=True)
stage.sc.render.image_settings.file_format = "PNG"
stage.sc.render.image_settings.compression = 5
track = []
t0 = time.time()
for frame in frames:
    i = max(j for j, q in enumerate(world) if q.start <= frame)
    cur = world[i]
    st = cur.update(frame)
    t = float(ramp(frame, cur.start + cur.length - HOP, cur.start + cur.length)) if i < len(world) - 1 else 0.0
    C, focus = O[i].copy(), O[i] + Vector(st["focus"])
    if t > 0:
        nx = world[i + 1].update(frame)
        C = O[i].lerp(O[i + 1], t)
        focus = focus.lerp(O[i + 1] + Vector(nx["focus"]), t)
        left = O[i] - C
        rings = [(at, tuple(Vector(p_) + left), *rest) for at, p_, *rest in st.get("rings", [])]  # rings stay with the set being left
        st = blend(st, nx, t)
        st["rings"] = rings
        st["roll"] += 0.20 * math.sin(t * math.pi) * (1 if O[i + 1].x > O[i].x else -1)
    rot = (0.026 * math.sin(frame * 0.021), 0.050 * math.sin(frame * 0.017 + 0.4), 0)  # slow drift keeps the camera alive
    for j, q in enumerate(world):
        q.show(j == i or (j == i + 1 and t > 0))
    stage.place(frame, frame, st, origin=C, rot=rot)
    clock.outputs[0].default_value = frame / 15
    stage.sc.frame_set(frame)
    bpy.context.view_layer.update()
    lens = stage.cam.matrix_world.translation
    for q in (cur, *(world[i + 1:i + 2] if t > 0 else ())):
        for ps in vars(q).values():
            if isinstance(ps, (Particles, sets.Waves)):
                (ps if isinstance(ps, Particles) else ps.ps).clear_lens(lens, 0.8, 2.6)
    stage.dust.clear_lens(lens, 2.0, 5.0)
    rec = dict(frame=frame, hero=screen(C + Vector(st["hero"][0])), focus=screen(focus), marks={k_: screen(O[i] + Vector(v)) for k_, v in cur.marks.items()})
    track.append(rec)
    if a.out and not a.track_only:
        stage.sc.render.filepath = os.path.join(a.out, f"f{frame:04d}.png")
        bpy.ops.render.render(write_still=True)
        print(f"FRAME {frame} {time.time() - t0:.1f}s", flush=True)
if a.track:
    json.dump(track, open(a.track, "w"), separators=(",", ":"))
