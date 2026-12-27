"""Last shot: the same lake, quiet, houses lit. Ends exactly on the hook's first camera, so the Short loops. 165 frames."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *

w = world(False)


def update(f):
    w.T.set(f / 30 * 0.6)
    w.stir.set(0.0); w.lit.set(0.10)
    pose(w.cam, path({0: (-2.2, -22.0, 7.0), 100: (-0.5, -20.9, 8.1), 160: HOOK_CAM[0], 200: HOOK_CAM[0]}, f), path({0: (0, 3, 4.4), 100: (0, 3, 3.6), 160: HOOK_CAM[1], 200: HOOK_CAM[1]}, f), HOOK_CAM[2])


if __name__ == "__main__":
    animate(update, TOTAL(165))
