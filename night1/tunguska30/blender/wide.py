"""Low over the living forest and its river. At BOOM white light floods in, then the front runs at the camera and lays the trees down."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from taiga import *
BOOM = 72
w = Taiga(R=108, step=.92, fat=1.7, fogk=330, tiers=13, exposure=.30, look="AgX - High Contrast", near=lambda x, y: ~((y < river(x)) & (y > river(x) - 9))); w.sun.rotation_euler = Vector((-.78, -.16, .36)).to_track_quat("Z", "Y").to_euler(); w.sun0 = 5.2; w.dust(n=900, bits=2600, span=(-math.pi * .80, -math.pi * .20))

def update(f):
    t = f / 30; b = (f - BOOM) / 30; w.T.set(t); k = f / 116
    pose(w.cam, (9 - 6 * k, -80 + 9 * k, path({0: 12.5, 60: 13.0, 116: 19}, f)), (path({0: 2, 116: 0}, f), path({0: -26, 66: -24, 116: -34}, f), path({0: 0, 116: -2.5}, f)), 50)
    w.blast(b if b > 0 else -99, 4, 60.0); w.flash(1.5 * math.exp(-max(b, 0) / .38) * (b >= 0) + (.30 * math.exp(-max(b, 0) / 1.4) if b >= 0 else 0), sun=1 if b < 0 else .55 + .45 * float(sst(.2, 1.5, b)))
    w.front(b, 4, 60.0, w.cam, thick=13, high=4.2, alpha=.75, size=1.25)

animate(update, TOTAL(116))
