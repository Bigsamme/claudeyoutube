"""The same block of ocean: Everest stands on the floor of the trench. On the last word time runs back and it shoots out of the sea, into the first frame of the film."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from everlib import *
act = Act("night1/everest", "payoff", HOLDS); w = World(); N = act.total; A, B = N - 27, N - 1


def update(f):
    u = float(np.clip((f - A) / (B - A), 0, 1)); b = DEEP + (HANG - DEEP) * (1 - (1 - u) ** 2.2 if u < 1 else 1); wet = b < 0 and u > 0
    w.pose(b, (f - B) % 9000 if u >= 1 else f - B, .4 if wet and b > -TOP else None, None, None)


act.animate(w.cam, update)
