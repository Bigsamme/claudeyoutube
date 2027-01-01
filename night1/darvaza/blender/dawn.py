"""The fire fades: the same pit at dawn, flames go out one after another. 130 frames."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pit import *
P = Pit(False)
def update(f):
    c = path({0: (2.2, -8.4, 4.6), 130: (1.0, -9.2, 5.4)}, f)
    pose(P.cam, c, (0, .9, -.7), 57); P.update(f / 30 + 3, float(1 - .93 * ramp(f, 8, 85, linear)))
if __name__ == "__main__": animate(update, TOTAL(130))
