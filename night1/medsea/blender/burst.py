"""The Atlantic breaks in: a wall of water bursts from the notch in the cliff on the left and crashes onto the white salt floor. 80 frames; the burst starts at frame 0 and lands about frame 14."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gorgelib import *
N = TOTAL(80)
FOG, FK = "#D8E6EC", 120.0
sc, C = setup("EEVEE", samples=int(os.environ.get("SPP", 20)), look=None, size=(1080, 1920))
sc.eevee.use_raytracing = False
T = Clock()
# cliff on the left (x<0), its face near x=-3 .. running away from us; notch at y=6
nx, ny = 700, 620
xx = np.concatenate([np.linspace(-26, -9, 160), np.linspace(-8.95, 0, 440), np.linspace(.1, 42, 100)])
yy = np.concatenate([np.linspace(-14, 24, 480), np.linspace(24.3, 90, 140)])
X, Y = np.meshgrid(xx, yy)
n1 = fbm(X * .15, Y * .15, 3, 5, True); n2 = fbm(X * .8, Y * .8, 13, 5, True); n3 = fbm(X * .33, Y * .33, 31, 4)
face = -4.6 + (n3 - .5) * 3.2 + (n2 - .6) * 1.1 - .05 * np.maximum(Y - 10, 0)
d = face - X
top = sst(0, .7, d) * 4.2 + sst(1.0, 1.6, d) * 3.4 + sst(1.9, 2.5, d) * 3.2 + sst(3.0, 4.5, d) * 1.2
top *= .85 + .3 * n1
NY, NW, NZ = 7.0, 3.1, 7.2
notch = sst(1.5, .8, np.abs(Y - NY) / NW + (n2 - .6) * .5)
Zt = top - notch * np.maximum(top - NZ, 0) + (n2 - .5) * .35 * sst(0, .7, d) + .06 * n2
Zt = np.where(d < 0, np.maximum(Zt, .10 * (n2 - .5) + .05 * np.sin(X * 2 + Y)), Zt)
fast_mesh("rock", np.column_stack([X.ravel(), Y.ravel(), Zt.ravel()]), nx, ny, C, rock_mat(FOG, FK, salt=.1, scale=.8))
# falling sheets: (u across the notch, s seconds since leaving the lip)
G, V0 = 8.5, 6.6
S1 = 1.42
wx, wy = 130, 260
u, s = np.meshgrid(np.linspace(-1, 1, wx), np.linspace(-.7, S1, wy))
wm = water_mat(T, FOG, FK, speed=7.5, su=1.0, sv=.22, foam=(.40, .60), alpha=True, glow=.3)
sheets = [Sheet(f"fall{i}", wx, wy, C, wm) for i in range(3)]
# flood on the floor
fx, fy = 260, 260
rr, aa = np.meshgrid(np.linspace(0, 1, fx), np.linspace(-math.pi, math.pi, fy))
fl = Sheet("floor", fx, fy, C, water_mat(T, FOG, FK, speed=6.5, su=.55, sv=.40, foam=(.44, .62), alpha=True, glow=.25, name="flood"))
IMP = np.array((-4.9 + V0 * 1.3 + .8, NY))
r = np.random.RandomState(4)
NP = 2300
P = Puffs("spray", NP, C, dark="#7FB0B2", light="#FFFFFF", fogc=lin(FOG), fogk=FK)
kind = r.choice(3, NP, p=[.40, .34, .26])  # 0 rides the sheet, 1 splash at the impact, 2 rolls with the flood front
ph, pk, q1, q2, an = r.rand(NP), r.uniform(.6, 1.4, NP), r.uniform(-1, 1, NP), r.rand(NP), r.uniform(0, TAU, NP)
sp = r.uniform(-.5, .5, NP)
sunlight(C, (.5, -.5, .62), 3.7, "#FFF3DC", 1.5)
ambient(sc, "#BBD6E6", .6, [(0, "#E6F1F5"), (.15, "#A9D3EC"), (.5, "#4C9BD6"), (1, "#2C7CC0")])
cam = camera(sc, (6, -14, 5), (0, 6, 4), fov=60)
bloom(sc, 1.2, 5)


def update(f):
    t = f / 30 + .46
    T.set(t)
    grow = .55 + .45 * float(ramp(f, 0, 40))
    for i, sh in enumerate(sheets):
        off = (i - 1) * .55
        sx = np.maximum(s, 0)
        w = NW * .92 * grow * (1 + .30 * sx)
        lump = (fbm(u * 2.2 + i * 9, (s - t) * 2.6 + 40, 51 + i, 4, True) - .6)
        x = -5.6 + np.where(s < 0, s * V0 * 1.2, V0 * s) + .9 * lump * (.3 + sx) + off * sx
        y = NY + u * w + .35 * lump
        z = NZ + .55 * grow - .5 * G * sx ** 2 + .7 * lump * (.4 + sx) - off * .5 + .35 * (1 - u ** 2)
        front = np.clip((t * 1.05 - s) / .10, 0, 1)
        cov = front * np.clip((1.02 - np.abs(u)) / .22, 0, 1) * (1.15 - .30 * sx)
        foam = np.clip(.35 + .55 * sx / S1 + .7 * lump + .25 * np.abs(u), 0, 1.2)
        sh.set(np.column_stack([x.ravel(), y.ravel(), z.ravel()]), np.column_stack([y.ravel(), (s * 7).ravel(), foam.ravel()]), cov)
    tf = max(0.0, t - 1.22)
    R = 1.2 + 15.0 * tf ** .85
    ang = aa + .0
    ripple = fbm(np.cos(ang) * 3 + 9, np.sin(ang) * 3 + 9, 77, 4)
    rad = rr * R * (.72 + .6 * ripple)
    x, y = IMP[0] + np.cos(ang) * rad, IMP[1] + np.sin(ang) * rad * 1.05
    x = np.maximum(x, -5.5)
    wv = fbm(x * .5, y * .5 - t * 1.5, 61, 4, True) - .6
    z = .22 + 1.0 * np.exp(-(((rr - .93) / .06) ** 2)) * min(1, tf * 2) + 1.0 * wv * (.5 + rr) + .9 * np.exp(-rad / 2.5) * min(1, tf * 3) + .45 * min(1, tf)
    cov = np.clip((1 - rr) / .05, 0, 1) * (1.0 if tf > 0 else 0)
    foam = np.clip(.45 + .7 * wv + .6 * np.exp(-(((rr - .92) / .09) ** 2)) + .6 * np.exp(-rad / 3), 0, 1.2)
    fl.set(np.column_stack([x.ravel(), y.ravel(), z.ravel()]), np.column_stack([(aa * 6).ravel(), rad.ravel(), foam.ravel()]), cov)
    # spray
    L = (ph + t * .85 * pk) % 1
    p, sz, a, shd = np.zeros((NP, 3)), np.zeros(NP), np.zeros(NP), np.zeros(NP)
    k = kind == 0
    ss = L * 1.35
    p[k] = np.column_stack([-5.6 + V0 * ss + .9 * q2 * ss, NY + q1 * NW * 1.0 * grow * (1 + .34 * ss), NZ + .7 - .5 * G * ss ** 2 + (q2 - .3) * 1.1])[k]
    sz[k] = (pk * (.28 + .62 * ss))[k]; a[k] = (.09 * (ss < t * 1.05) * sst(0, .15, ss))[k]; shd[k] = (.5 + .3 * q2)[k]
    k = kind == 1
    lf = L; on = t - lf / (.85 * pk) > 1.20
    p[k] = np.column_stack([IMP[0] + np.cos(an) * (1 + 3.2 * lf) * q2 * 1.5 + 1.8 * lf, IMP[1] + np.sin(an) * (1.4 + 3.4 * lf) * q2 * 1.3, .5 + (5.4 * lf - 3.9 * lf ** 2) * pk * (1.2 - .5 * q2)])[k]
    sz[k] = (pk * (.55 + 1.35 * lf))[k]; a[k] = (.50 * np.sin(np.pi * np.clip(lf, .04, 1)) ** .6 * on)[k]; shd[k] = (.38 + .45 * lf)[k]
    k = kind == 2
    rp = fbm(np.cos(an) * 3 + 9, np.sin(an) * 3 + 9, 77, 4)
    rd = R * (.72 + .6 * rp) * (.97 - .22 * q2)
    p[k] = np.column_stack([np.maximum(IMP[0] + np.cos(an) * rd, -4.8), IMP[1] + np.sin(an) * rd * 1.05, .5 + 1.1 * ph * min(1, tf * 2)])[k]
    sz[k] = (pk * (.45 + .35 * min(1, tf)))[k]; a[k] = .55 if tf > .02 else 0; shd[k] = (.42 + .4 * ph)[k]
    P.set(p, sz, a, shd, sp, t * 1.1 + ph * 9, cam, floor=0.0)
    q = f / 79
    hitk = math.exp(-max(0, f - 24) / 9) if f >= 24 else 0
    pose(cam, (9.6 + .5 * q + .10 * hitk * math.sin(f * 2.3), -5.2 - .5 * q, 2.9 + 1.2 * q + .12 * hitk * math.cos(f * 2.9)), (-2.0 + .8 * q, 6.4, 4.7 - .4 * q), 57, roll=-1.5)


if __name__ == "__main__":
    animate(update, N)
