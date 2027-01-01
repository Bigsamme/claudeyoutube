"""The quiet room before the flash; the light comes without a sound, and the camera ends on the first picture of the film."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roomlib import *

act = Act("night1/window", "payoff", {"black_fragment": Hold((0, -.4, 1.5), 6.6, az=8, up=3, fov=50), "quiet_room": Hold((-.02, -.3, 1.7), 5.0, az=5, up=0, fov=50), "window_person": NEAR})
r = Room(); T = int(os.environ.get("TOTAL", act.total)); a = cue("payoff", "ever")


def update(f):
    u = max(0, min(1, (f - a) / max(1, T - 14 - a))); h = H0 * (1 - (1 - u) ** 1.7); k = max(0, min(1, (f - a) / 9))
    r.meteor(max(h, .001), k * (1 + .06 * math.sin(f * 1.9))); r.pose_curtains(f, -1); t = f / 30; r.man.rotation_euler = (.012 * math.sin(t * 1.5), .008 * math.sin(t * 1.1), 0)


act.animate(r.cam, update)
