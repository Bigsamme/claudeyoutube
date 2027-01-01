"""The last picture is the first one: the ship comes down through black water, the window with its star of cracks, and she falls on out of sight."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from triestelib import *
act = Act("night1/trieste", "last", {
    "dinner_plate": Hold((-1.2, 0, 1.0), 15, az=6, up=4, fov=42),
    "whole_ship": Hold((-.4, 0, 2.4), 31, az=10, up=4, fov=42),
    "cracked_window": Hold(AFT, 1.9, az=60, up=6, fov=42),
    "falling_away": Hold((1, 0, -26), 34, az=22, up=38, fov=42)})
w = Deep(k=38); t = Trieste(w); m = Marine(w); far = Marine(w, 700, .06, (110, 70, 90), (0, 6, -20), 5); A, B = act.keys[1][0], act.keys[2][0]


def update(f):
    z = 6.5 * (1 - ease(f, -30, A)) if f < A else 0
    u = max(0, f - B + 6) / 30; z -= 1.1 * u ** 2.15 if u > 0 else 0
    t.root.location = (0, 0, z); t.root.rotation_euler = (0, 0, .02 * u); t.crack(.55 + .45 * ease(f, B - 92, B - 40)); t.lamps(1, 1, 1 + .5 * ease(f, B, B + 60)); m.pose(.03 * f + 0 * z); far.pose(.03 * f)


act.animate(w.cam, update)
