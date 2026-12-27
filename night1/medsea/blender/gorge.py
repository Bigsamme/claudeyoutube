"""The Zanclean flood at full force: storm light over a winding rock gorge, green-white water racing at the camera. 125 frames."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gorgelib import *
N = TOTAL(125)
FOG, FK = "#B9CDD2", 75.0
sc, C = setup("EEVEE", samples=int(os.environ.get("SPP", 20)), look=None, size=(1080, 1920))
sc.eevee.use_raytracing = False
T = Clock()
mid = lambda y: 2.6 * np.sin(y * .10 + .6) + 1.3 * np.sin(y * .23 + 2)       # centre line x(y); water runs toward -y
wid = lambda y: 4.3 + .9 * np.sin(y * .31) + .05 * np.maximum(-y + 6, 0)       # half width at the water
bed = lambda y: .055 * (y + 14) + 1.5 * sst(14, 20, y) + 1.7 * sst(34, 40, y)  # water level: two falls upstream
nx, ny = 620, 900
yy = np.concatenate([np.linspace(-16, 24, 640), np.linspace(24.2, 90, 260)])
X, Y = np.meshgrid(np.linspace(-26, 26, nx), yy)
n1 = fbm(X * .16, Y * .16, 3, 5, True); n2 = fbm(X * .7, Y * .7, 13, 5, True); n3 = fbm(X * .5, Y * .5, 31, 3)
d = np.abs(X - mid(Y)) - wid(Y) - (n3 - .5) * 2.4 - (n2 - .6) * .8
W0 = bed(Y)
steps = sst(-.3, .8, d) * 2.6 + sst(1.5, 2.4, d) * 2.3 + sst(3.4, 4.6, d) * 2.4 + sst(6, 9, d) * 1.4
Zt = W0 - 1.0 + (steps + (n2 - .5) * 1.0 * sst(-.2, .8, d)) * (.75 + .5 * n1) + sst(9, 24, d) * 3.5 * n1
fast_mesh("rock", np.column_stack([X.ravel(), Y.ravel(), Zt.ravel()]), nx, ny, C, rock_mat(FOG, FK, scale=.8))
# water
wx, wy = 150, 620
u, v = np.meshgrid(np.linspace(-1.35, 1.35, wx), np.concatenate([np.linspace(-15.5, 22, 430), np.linspace(22.1, 88, 190)]))
px = mid(v) + u * wid(v)
base = bed(v)
slope = np.gradient(bed(np.linspace(-16, 90, 2000)), 106 / 2000)
steep = np.interp(v, np.linspace(-16, 90, 2000), slope)
wt = Sheet("torrent", wx, wy, C, water_mat(T, FOG, FK, speed=9.0, su=.75, sv=.20))
r = np.random.RandomState(4)
NP = 1500
P = Puffs("spray", NP, C, dark="#6FA3A2", light="#FFFFFF", fogc=lin(FOG), fogk=FK)
pv, pu, pk, ph = r.uniform(-13, 60, NP), r.choice([-1, 1], NP) * r.uniform(.78, 1.12, NP), r.uniform(.6, 1.4, NP), r.rand(NP)
fall = r.rand(NP) < .42
pv[fall] = np.where(r.rand(fall.sum()) < .6, r.uniform(10.5, 17, fall.sum()), r.uniform(31, 37, fall.sum())); pu[fall] = r.uniform(-1, 1, fall.sum())
sp = r.uniform(-.5, .5, NP)
sunlight(C, (-.55, -.25, .62), 3.6, "#FFF1D6", 2)
ambient(sc, "#A9C6D6", .62, [(0, FOG), (.12, "#8FA9B8"), (.35, "#51697C"), (1, "#2F4456")])
cam = camera(sc, (0, -20, 9), (0, 6, 2), fov=58)
bloom(sc, 1.2, 5)


def update(f):
    t = f / 30
    T.set(t)
    run = v + 9 * t
    z = base + .42 * np.sin(run * .9 + 2.2 * np.sin(u * 2 + v * .3)) * .5 + .75 * (fbm(px * .55, run * .38 + 50, 41, 4, True) - .6) * (1 + .5 * (np.abs(u) < .7)) + .25 * (1 - u ** 2)
    foam = np.clip(.42 + 1.1 * steep + .45 * (np.abs(u) - .5) + .9 * (z - base - .15), 0, 1.2)
    wt.set(np.column_stack([px.ravel(), v.ravel(), z.ravel()]), np.column_stack([px.ravel(), v.ravel(), foam.ravel()]))
    # spray: born on the water, carried down, rising and fading
    life = (ph + t * .9 * pk) % 1.0
    y = pv - life * 5.5
    x = mid(y) + pu * wid(y) * 1.02
    sz = pk * (.3 + .8 * life) * np.where(fall, 1.25, .62)
    zz = bed(y) + .25 + life * np.where(fall, 2.0, .7) * pk
    a = np.sin(np.pi * np.clip(life, 0, 1)) ** .7 * np.where(fall, .36, .3)
    P.set(np.column_stack([x, y, zz]), sz, a, .42 + .4 * life + .1 * pu, sp, t * .8 + ph * 9, cam, floor=bed(y) - .2)
    k = f / 124
    sh = .035 * math.sin(f * 1.9)
    pose(cam, (1.2 - 2.0 * k + sh, -17.5 + 4.5 * k, 11.2 - 2.6 * k + .03 * math.sin(f * 2.7)), (.8 - .4 * k, 8, 1.4), 58, roll=-1.5 + 2 * k)


if __name__ == "__main__":
    animate(update, N)
