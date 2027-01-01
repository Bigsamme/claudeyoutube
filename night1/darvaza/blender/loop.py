"""Last shot: ends exactly on the first frame of crater.py, so the Short loops. 93 frames."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pit import *
P = Pit(True)
N = TOTAL(93)
def update(f):
    k = float(ramp(f, 0, N, out_quad))
    pose(P.cam, (-1.5 - .9 * (1 - k), -8.3 - 1.3 * (1 - k), 4.5 + .5 * (1 - k)), (0, 1.1, -.75), 57); P.update((f - N) / 30 + 3)
if __name__ == "__main__": animate(update, N)
