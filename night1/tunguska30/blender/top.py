"""The star of fallen trees from above. The front is already 22 units out in frame 0 and leaves the picture after about 70 frames; then everything lies still and the camera keeps turning slowly."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from taiga import *
w = Taiga(R=84, step=.92, fat=2.7, fogk=6000, exposure=.12, look="AgX - High Contrast"); w.dust(n=820, bits=2600)
V0, R0 = 17.5, 22.0
mid = w.d < w.core + 2; w.size[mid] *= 1.25

def update(f):
    t = f / 30; w.T.set(t); a = math.radians(-6 + 11 * (1 - math.exp(-t / 2.2)) + 1.0 * t); D = 104 - 9 * (1 - math.exp(-t / 1.6)) - 1.1 * t; e = math.radians(61)
    pose(w.cam, (D * math.cos(e) * math.sin(a), -D * math.cos(e) * math.cos(a), D * math.sin(e)), (0, 2.0, 0), 46)
    w.blast(t, R0, V0); w.flash(.30 * math.exp(-t / .9), sun=.95 + .35 * float(sst(.2, 2.0, t))); w.front(t, R0, V0, w.cam, thick=7, high=1.6, alpha=.62 * float(sst(3.6, 2.6, t)), size=.95)

animate(update, TOTAL(184))
