"""The Mediterranean drains to white salt basins, then refills. Seen from high over Morocco, looking east-north-east.
Frames 0-36: pulls back from Gibraltar while the sea starts to fall (end of the film). 36-172: the hook (film frame 0 = plate frame 36). 172-240: blue rushes back in."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from medlib import *
N, Z = TOTAL(240), .16
sc, C = setup("EEVEE", samples=int(os.environ.get("SPP", 20)), look=None, size=(1080, 1920))
sc.eevee.use_raytracing = False
LEV, T = Clock(), Clock()
nx, ny = 1400, 900
ob, lo, la, h, k = Land(C, (-14, 44, 25, 56), nx, ny, z=Z, LEV=LEV)
V = np.column_stack([((lo - 13) * KX).ravel(), ((la - 37) * KY).ravel(), np.zeros(nx * ny)])
sea = Water(C, V, nx, ny, h, k, LEV, T)
sunlight(C, (-.45, -.55, .52), 3.5, angle=1.5)
ambient(sc, "#BFDCF2", .55, [(0, "#EAF4FA"), (.12, "#9CCDEE"), (.5, "#3E8FD0")])
cam = camera(sc, (0, 0, 10), (0, 0, 0), fov=50)
bloom(sc, 1.2, 5)
A = os.environ.get("CAMSET")


def update(f):
    T.set(f / 30)
    lv = path({0: 0.0, 10: -.01, 36: -.55, 70: -1.5, 116: -3.05, 172: -3.12}, f) if f <= 172 else path({172: -3.12, 180: -2.8, 228: -.05, 240: -.02}, f)
    LEV.set(lv); sea.location = (0, 0, lv * Z)
    if A:
        c = [float(q) for q in A.split(",")]
        pose(cam, c[:3], c[3:6], c[6])
        return
    c = path({0: (-18.6, -2.5, 2.3), 36: (-21.9, -4.0, 6.6), 116: (-21.0, -3.7, 6.5), 172: (-20.2, -3.4, 6.0), 240: (-21.4, -3.8, 6.7)}, f)
    g = path({0: (-15.6, -.7, 0), 36: (-13.0, .5, 0), 116: (-12.6, .6, 0), 172: (-12.4, .5, 0), 240: (-12.8, .5, 0)}, f)
    pose(cam, c, g, 50)


animate(update, N)
