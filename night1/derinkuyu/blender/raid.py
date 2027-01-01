"""Riders over the plain, everybody underground, the stone door"""
import os, sys; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from city import *
a = act("raid"); s = City(); c = cues("raid"); so, roll, ins, yours = c("so when"), c("a giant"), c("from the inside"), c("from your"); s.manr.hide_render = True
for o in s.manr.children_recursive: o.hide_render = True
def update(f):
    s.light(f, lambda k, x: 1); s.crowd(f); s.work(f); s.raid(f, t=max(0, f - 40) / 30, down=(f - so + 20) * .125)
    s.gate(f > c("and if you") - 6, f); k = ramp(f, roll + 6, roll + 62)
    if f > ins: k = 1 - .42 * ramp(f, ins + 6, ins + 26) + .42 * ramp(f, ins + 32, yours + 2)
    push = max(0.0, math.sin((f - yours) * .32)) if f > yours else 0; s.door(k, shake=.012 * push)
    for i, (p, o) in enumerate(s.sold): p(.66 + .05 * math.sin(f * .3 + i) + .12 * push); 
    for p, o in s.push: p(.66); o.location[1] = s.wheel.location[1] + (1.25 if o is s.push[0][1] else 1.75)
a.animate(s.cam, update)
