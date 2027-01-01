"""Hours earlier: the rig on calm water, the crew on the drill floor, pops from below, the tilt, the boat races away, the tower goes under."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lakelib import *

act = Act(FILM, "rig", {"whirlpool": Hold((0, 0, 20), 150, az=-24, up=9, fov=46), "drill_floor": Hold((0, -1, 12.2), 27, az=-20, up=13, fov=46), "rig_legs": Hold((-3, -4, 3.5), 62, az=-28, up=11, fov=50), "crew_boat": Hold((13, -34, 11), 88, az=-10, up=9, fov=52), "empty_water": Hold((-2, 0, 12), 112, az=-8, up=10, fov=46)})
w = world(fog="#C4D2DA", k=2600, sun=(-.55, .70, .22), top="#3F78AC", mid="#EAD9BE", glow="#FFD79A", power=5.0, ambient=1.1, exposure=.42); M = mats(w); lk = Lake(w, water="#6F6248", deep="#3E3C34"); sh = Shore(w, M, edge=330, bed=False); rg = DrillRig(w, M); bt, folk = boat(w, M)
c = lambda p: cue("rig", p); POP, TILT, RAN, SOON, GONE = c("loud"), c("rig began"), c("so they"), c("soon"), c("gone"); crew = []
for i, (x, y, a, k) in enumerate(((1.7, -.9, 2.7, "orange"), (-1.6, -1.6, .6, "blue"), (.6, -2.6, 1.6, "orange"), (-3.6, -3.4, .4, "orange"))): m = man(w, M, k, .5, rg.root); m.location = (x, y, 9.2); m.rotation_euler = (0, 0, a); crew.append((m, x, y, a))


def update(f):
    t = f / 30; pop = sum(math.exp(-(f - q) / 7) * (f >= q) for q in (POP, POP + 9, POP + 21)); tl = smooth(TILT - 4, RAN + 6, f); dn = max(0.0, (f - SOON + 4) / (GONE + 8 - SOON)); dn = dn ** 1.7
    lk.set(f, 3.0 * min(1, dn), 30, 0, 0, t * .2, .25 * min(1, dn), (0, 0, min(1.0, .9 * pop + .55 * tl + .6 * min(1, dn * 2))))
    sh_ = .010 * pop * math.sin(f * 2.6); rg.root.location = (-5 * dn, 0, -.9 * tl - 66 * dn); rg.root.rotation_euler = (.05 * tl + sh_, -.19 * tl - .22 * min(1, dn), .0)
    for i, (m, x, y, a) in enumerate(crew): g = smooth(POP + 4 + 3 * i, POP + 34, f); m.hide_render = False; m.location = (x - .8 * g, y - 1.6 * g, 9.2); m.rotation_euler = (0, .08 * math.sin(t * 5 + i), a + 1.0 * g); [setattr(o, "hide_render", f > RAN - 4) for o in m.children]
    g = (f - RAN) / 30; X, Y = 9 + 15 * g, -22 - 27 * g; lk.ride(bt, X, Y, math.atan2(-27, 15), 0, 3, (0, -.10 - .03 * math.sin(f * .9))); hide = f < RAN - 14
    for o in bt.children_recursive: o.hide_render = hide


act.animate(w.cam, update)
