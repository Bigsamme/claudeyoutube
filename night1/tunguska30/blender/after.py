"""1927: flight over the dead forest to the middle. Every trunk points away from it."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from taiga import *
w = Taiga(cold=True, R=128, step=.92, fat=2.3, fogk=150, live=False, exposure=.05, look="AgX - High Contrast"); w.blast(99)

def cam(f, n=136):
    k = f / n; e = k * k * (3 - 2 * k) * .55 + k * .45
    return (7 * (1 - e), -66 + 41 * e, 15 - 1.0 * e), (0, -14 + 16 * e, .5), 50

def update(f):
    w.T.set(f / 30); pose(w.cam, *cam(f))

if __name__ == "__main__": animate(update, TOTAL(136))
