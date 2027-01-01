"""The same sky, the engines turn again; the camera ends on the first picture of the film."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from skyset import *

act = Act("night1/gimli", "payoff", {k: HOLDS[k] for k in ("dead_engine", "whole_jet")}); s = SkySet(); T = int(os.environ.get("TOTAL", act.total))


def update(f):
    u = f / T; s.pose(f - T, f * 1.9, bank=-.30 * math.sin(math.pi * min(1, u * 1.15)) ** 2)


act.animate(s.w.cam, update)
