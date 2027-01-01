"""The climax first: the window cracks, the lamps flicker, then the steel ball under the ship, then how alone she is. One shot."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from triestelib import *
act = Act("night1/trieste", "hook", {
    "cracked_window": Hold(AFT, 1.45, az=64, up=7, fov=42),
    "steel_ball": Hold((-.1, 0, .1), 7.4, az=16, up=-7, fov=42),
    "whole_ship": Hold((-.5, 0, 1.6), 50, az=8, up=6, fov=42)})
act.points["patch"] = [-.35, -1.0, .2]
w = Deep(); t = Trieste(w); m = Marine(w); far = Marine(w, 700, .07, (110, 60, 60), (0, 6, 0), 5)


def update(f):
    j = math.exp(-f / 9) * (f < 60); t.root.location = (.03 * j * math.sin(f * 2.9), .02 * j * math.sin(f * 3.7), .035 * j * math.cos(f * 2.3)); t.root.rotation_euler = (0, .006 * j * math.sin(f * 1.9), 0)
    t.crack(.34 + .66 * ease(f, -2, 34)); fl = 1 - .75 * (math.sin(f * 1.7) * math.sin(f * .61) > .25) * (4 < f < 30); t.lamps(fl * (1 + .8 * ease(f, 430, 540)), .55 + .45 * fl, 1 + 2.2 * ease(f, 430, 540))
    m.pose(.03 * f); far.pose(.03 * f)


act.animate(w.cam, update)
