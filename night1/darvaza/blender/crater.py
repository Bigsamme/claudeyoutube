"""Hook: race in over the rim of the burning pit, then tip down into it. Frame 0 is the cover picture. 230 frames."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pit import *
P = Pit(True)
def update(f):
    c = path({0: (-1.5, -8.3, 4.5), 60: (-.8, -7.0, 4.7), 130: (.2, -5.2, 5.0), 230: (1.5, -3.6, 5.6)}, f)
    g = path({0: (0, 1.1, -.75), 60: (0, .7, -1.1), 130: (0, .2, -1.8), 230: (0, 0, -2.2)}, f)
    pose(P.cam, c, g, path({0: 57, 130: 58, 230: 60}, f)); P.update(f / 30 + 3)
if __name__ == "__main__": animate(update, TOTAL(230))
