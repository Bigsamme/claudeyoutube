"""Version 3: the shots Blender was chosen for. Scenes 1, 2, 3, 7 and 9 keep their Blender type;
scene 4 renders bare (--no-type) with --spots, so Remotion can pin the labels to the brain.

blender -b -P render.py -- --out DIR [--raw DIR] [--frames 0-899 | 5,40,200] [--part 0/2] [--no-type]
`--raw` also writes each frame before film grain.
"""
import argparse
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from core import *
import sets

ap = argparse.ArgumentParser()
ap.add_argument("--out", required=True)
ap.add_argument("--raw")
ap.add_argument("--frames", default="0-899")
ap.add_argument("--part", default="0/1")
ap.add_argument("--spots", help="write the brain regions' screen positions here")
ap.add_argument("--no-type", action="store_true")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
if "-" in a.frames:
    lo, hi = map(int, a.frames.split("-"))
    frames = list(range(lo, hi + 1))
else:
    frames = [int(x) for x in a.frames.split(",")]
k, n = map(int, a.part.split("/"))
frames = frames[k * len(frames) // n:(k + 1) * len(frames) // n]

stage = Stage()
stage.serif = serif = Font(os.path.join(FONTS, "InstrumentSerif-Regular.ttf"))
stage.mono = mono = Font(os.path.join(FONTS, "JetBrainsMono-Medium.ttf"))
need = [s for s in sets.ALL if any(s.start <= f < s.start + s.length for f in frames)]
built = {s.__name__: s(stage) for s in need}

BONE_, AMBER_, GREY = "#F2EBDD", "#FFA51F", "#B9B1A2"


def T(name, *args, **kw):
    return Type(built[name].coll, *args, **kw) if name in built else None


rise = lambda f0, f1, d, top, h: (f0, f1, d, top + h)
TYPE = {} if a.no_type else {
    "Hook": [T("Hook", serif, "Your brain already", 138, 90, 1370, BONE_, ls=-0.02, lh=1.0),
             T("Hook", serif, "has a lock for this.", 138, 90, 1508, BONE_, ls=-0.02, lh=1.0)],
    "Molecule": [T("Molecule", serif, "THC", 330, 90, 1330, BONE_, ls=-0.03, lh=0.9, rise=rise(0, 12, 310, 1330, 300)),
                 T("Molecule", mono, "C₂₁H₃₀O₂", 60, 98, 1650, AMBER_, lh=1.32, fade=(14, 20))],
    "Lock": [T("Lock", mono, "CB1 RECEPTOR", 48, 98, 1255, AMBER_, ls=0.04, lh=1.32, fade=(30, 36)),
             T("Lock", serif, "It mimics anandamide,", 122, 90, 1335, BONE_, ls=-0.02, lh=1.1, rise=rise(2, 14, 150, 1335, 150)),
             T("Lock", serif, "a molecule you make", 88, 94, 1495, GREY, ls=-0.01, lh=1.05, fade=(30, 40)),
             T("Lock", serif, "yourself.", 88, 94, 1587, GREY, ls=-0.01, lh=1.05, fade=(30, 40))],
    "Brain": [T("Brain", mono, "MEMORY", 66, 90, 330, BONE_, lh=1.32, fade=(30, 33)),
              T("Brain", mono, "COORDINATION", 66, 90, 1306, BONE_, lh=1.32, fade=(60, 63)),
              T("Brain", mono, "EMOTION", 66, 990, 330, BONE_, lh=1.32, align="RIGHT", fade=(90, 93)),
              T("Brain", mono, "REWARD", 66, 990, 1306, BONE_, lh=1.32, align="RIGHT", fade=(120, 123))],
    "Time": [T("Time", serif, "A minute can feel", 122, 90, 1400, BONE_, ls=-0.02, lh=1.1, rise=rise(2, 14, 145, 1400, 145)),
             T("Time", serif, "longer than a minute.", 122, 90, 1530, AMBER_, ls=-0.03, lh=1.1, rise=rise(15, 29, 150, 1530, 150), ls_anim=(30, 100, -0.03, 0.005))],
    "Body": [T("Body", serif, "+20–50 BPM", 190, 90, 1330, BONE_, ls=-0.03, lh=1.05, rise=rise(4, 16, 215, 1330, 215)),
             T("Body", mono, "DRY MOUTH", 58, 98, 1575, AMBER_, lh=1.32, fade=(75, 78)),
             T("Body", mono, "RED EYES", 58, 982, 1575, AMBER_, lh=1.32, align="RIGHT", fade=(90, 93))],
    "Onset": [T("Onset", serif, "Inhaled: minutes.", 124, 90, 215, BONE_, ls=-0.02, lh=1.1, rise=rise(0, 12, 150, 215, 150)),
              T("Onset", serif, "Edibles:", 124, 90, 930, BONE_, ls=-0.02, lh=1.1, rise=rise(15, 27, 140, 930, 135)),
              T("Onset", serif, "30 min–2 hrs.", 124, 90, 1050, BONE_, ls=-0.02, lh=1.1, rise=rise(18, 30, 150, 1050, 150))],
    "Close": [T("Close", serif, "Same lock.", 150, 90, 1290, BONE_, ls=-0.02, lh=1.05, rise=rise(0, 10, 165, 1290, 165)),
              T("Close", serif, "Different night.", 150, 90, 1435, AMBER_, ls=-0.02, lh=1.05, rise=rise(8, 18, 185, 1435, 185)),
              T("Close", mono, "DOSE · METHOD · PERSON", 50, 96, 1650, GREY, lh=1.32, fade=(15, 21))],
}

# Leader lines for the brain labels, drawn as curves on the screen plane.
LEADS = []
if "Brain" in built and not a.no_type:
    for i, (tx, ty, up) in enumerate([(130, 424, False), (130, 1296, False), (950, 424, True), (950, 1296, False)]):
        c = bpy.data.curves.new(f"lead{i}", "CURVE")
        c.dimensions, c.bevel_depth, c.bevel_factor_mapping_end = "3D", 1.6, "SPLINE"
        s = c.splines.new("POLY")
        s.points.add(2)
        m, t = new_mat(f"lead{i}", blended=True)
        inf = t.n("ShaderNodeObjectInfo")
        t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeMixShader", {0: inf.outputs["Alpha"], 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: t.n("ShaderNodeEmission", {"Color": inf.outputs["Color"]}).outputs[0]}).outputs[0]})
        c.materials.append(m)
        o = link(bpy.data.objects.new(f"lead{i}", c), built["Brain"].coll)
        o.visible_shadow = False
        LEADS.append((o, s, tx, ty, up))


def leads(f, plane, brain):
    for (o, s, tx, ty, up), spot, (_, at, _) in zip(LEADS, brain.spots_now, sets.REGIONS):
        x, y = project(spot, brain.camz)
        run = min(abs(tx - x), abs(ty - y))
        sx, sy = math.copysign(run, tx - x), math.copysign(run, ty - y)
        mid = (x, ty - sy) if up else (x + sx, y + sy)
        for p, (px, py) in zip(s.points, [(x, y), mid, (tx, ty)]):
            p.co = (px, -py, 0, 1)
        g = float(ramp(f, at, at + 7))
        o.data.bevel_factor_end = max(g, 0.001)
        o.hide_render = g <= 0
        o.matrix_world = plane
        o.color = (*lin(AMBER_), 0.9 * (1 - float(ramp(f, 150, 158))))


os.makedirs(a.out, exist_ok=True)
if a.raw:
    os.makedirs(a.raw, exist_ok=True)
    stage.raw.base_path = a.raw
else:
    stage.raw.mute = True
stage.sc.render.image_settings.file_format = "PNG"
stage.sc.render.image_settings.compression = 5
t0 = time.time()
spots = []
for i, frame in enumerate(frames):
    for s in need:
        built[s.__name__].show(s.start <= frame < s.start + s.length)
    cur = next(built[s.__name__] for s in need if s.start <= frame < s.start + s.length)
    f = frame - cur.start
    st = cur.update(f)
    cam = stage.place(frame, f, st)
    name = type(cur).__name__
    # Type sits on the focal plane, except over the brain, which bulges toward the camera.
    plane = screen_plane(cam, 3.0 if name == "Brain" else st["camz"])
    for ty in TYPE.get(name, []):
        ty.update(f, plane)
    if name == "Brain" and a.spots:
        spots.append([[round(v, 1) for v in project(p, cur.camz)] for p in cur.spots_now])
    if name == "Brain" and LEADS:
        leads(f, plane, cur)
    stage.grain(frame)
    stage.sc.frame_set(frame)
    if a.raw:
        stage.raw.file_slots[0].path = "f####"
    stage.sc.render.filepath = os.path.join(a.out, f"f{frame:04d}.png")
    bpy.ops.render.render(write_still=True)
    print(f"FRAME {frame} {time.time() - t0:.1f}s", flush=True)
if a.spots:
    import json
    json.dump(spots, open(a.spots, "w"), separators=(",", ":"))
