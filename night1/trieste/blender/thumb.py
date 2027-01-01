"""Stills for the thumbnail: the cracked window head-on (win_teal, win_amber) and the whole ship with its small ball (ship). OUT = folder."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from triestelib import *
w = Deep(spp=64); t = Trieste(w); m = Marine(w, 500); m.pose(3); t.crack(1); sc = w.sc; out = os.environ["OUT"]


def emit(mat, col, e):
    b = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Emission Color"].default_value = (*lin(col), 1); b.inputs["Base Color"].default_value = (*lin(col), 1); b.inputs["Emission Strength"].default_value = e


def shot(name, loc, look, fov):
    old = w.cam; w.cam = camera(sc, loc, look, fov); sc.camera = w.cam; sc.render.image_settings.file_format = "PNG"; sc.render.filepath = os.path.join(out, name + ".png"); bpy.ops.render.render(write_still=True)


t.lamps(1, 1, 3)
shot("ship", (-15, -17, -5.5), (-1.5, 0, 1.3), 48)
shot("ship2", (-8.5, -11, -3.2), (-.6, 0, 1.0), 50)
for cu, o, _ in t.cr: cu.bevel_depth *= 1.5
for o in bpy.data.objects:
    if o.name.split(".")[0] in ("hopper", "coil", "glass", "beam"): o.hide_render = True  # they stand in front of the window from here
emit(t.cm, "#FFFFFF", 2.2); t.lamps(.12, 1, 1.2)
key = w.area((5, 4, 3), AFT, 1.2, 160, "#FFD9A0"); rim = w.area((3, -3, -1), AFT, 1.2, 160, "#4FB8E8")
for name, col, e in (("win_teal", "#0C5F78", .5), ("win_amber", "#E07A08", .8)):
    emit(t.glow, col, e); shot(name, tuple(AFT + [1.75, .42, .08]), tuple(AFT + [0, -.27, 0]), 36)
