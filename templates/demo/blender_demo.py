"""Two-set flight showing the Blender templates. BG=#RRGGBB changes the backdrop.
blender -b --factory-startup -P templates/demo/blender_demo.py -- --out DIR --frames 30,60,95"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "blender"))
from core import *
from critters import Bat, Moth, Waves
from flight import Flight, Set


class A(Set):
    def build(self):
        self.bat, self.w = Bat(self.coll, self.root), Waves(self.coll, self.root, 3, 700)

    def update(self, f):
        self.bat.update(f)
        self.w.set([dict(o=(0, 0.2, 0.4), d=(0, 0, 1), r=0.2 + 0.08 * (f - 20), a=1.1, c=AMBER, p=float(clamp01(1 - (f - 20) / 45)) * (f > 20), w=0.012, ringed=True)])
        return dict(camz=11.5, hero=((0, 0.27, 0.4), 0.3, 0.8), focus=(0, 0.27, 0.4), rings=[(20, (0, 0.27, 0.4), 2.4, 0.8, 34)])


class B(Set):
    def build(self):
        self.moth = Moth(self.coll, self.root)

    def update(self, f):
        self.moth.update(f)
        self.marks = dict(moth=(0, 0, 0))
        return dict(camz=8, hero=((1.4, -1.6, 0.5), 0.3, 0.8), focus=(0, 0, 0))


bg = os.environ.get("BG", "#1B2430")
light = sum(lin(bg)) > 0.9
stage = Stage(bg=bg, env="#FFE3C0", env_power=3.0 if light else 1.0)
stops = [(0, 0, 0), (8, 3, -18)]
fl = Flight(stage, stops, [A(stage, stops[0], 0, 80, "A"), B(stage, stops[1], 80, 40, "B")], events=[20])
fl.dust(3000)
fl.fibres(16, base="#7A5A3A" if light else "#2A221E")
fl.main()
