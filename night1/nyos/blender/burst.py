"""Hook: the cloud bursts out of the moonlit lake. Frame 0 is already mid-burst. 100 frames."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *

w = world(False)
r = np.random.RandomState(2)
N1, N2, N3 = 900, 800, 420
jet = Puffs("jet", N1 + N2, w.C, dark="#52678C", light="#F4F9FF", gain=1.0, scale=1.35)
drop = Particles("drops", N3, w.C)
b1, H1, a1, k1, q1 = r.uniform(-0.2, 4.2, N1), r.uniform(1.5, 9.6, N1), r.uniform(0, TAU, N1), r.uniform(.7, 1.35, N1), np.sqrt(r.rand(N1))
b1[:330] = r.uniform(-0.25, 0.9, 330)
b2, R2, a2, k2 = r.uniform(0, 4.0, N2), r.uniform(2.2, 8.0, N2), r.uniform(0, TAU, N2), r.uniform(.7, 1.3, N2)
b2[:260] = r.uniform(0, 0.9, 260)
b3, v3, a3, o3 = r.uniform(-.2, 3.8, N3), r.uniform(5.5, 12.5, N3), r.uniform(0, TAU, N3), r.uniform(.3, 2.6, N3)
sp = r.uniform(-.5, .5, N1 + N2)


def update(f):
    t = f / 30 + 1.0
    w.T.set(t); w.stir.set(1.6); w.lit.set(float(min(1.0, 0.5 + 0.2 * t)))
    c = path({0: HOOK_CAM[0], 45: (0.5, -19.2, 7.6), 110: (1.1, -17.2, 6.2)}, f)
    g = path({0: HOOK_CAM[1], 45: (0, 3, 3.9), 110: (0, 3, 4.6)}, f)
    sh = 0.05 * math.exp(-f / 22)
    pose(w.cam, (c[0] + sh * math.sin(f * 2.3), c[1], c[2] + sh * math.sin(f * 3.1)), g, HOOK_CAM[2])
    a = t - b1
    on = a > 0
    a = np.maximum(a, 0)
    h = H1 * (1 - np.exp(-a * 1.55))
    top = np.clip(h / 7.5, 0, 1)
    rad = (0.25 + 0.42 * a ** 0.8 + 1.7 * top ** 2.2) * q1 * (1 + 0.22 * np.sin(3 * a1 + H1 * 0.9) + 0.12 * np.sin(5 * a1 - H1 * 1.7))
    ang = a1 + 0.35 * a
    p1 = np.column_stack([np.cos(ang) * rad, 1.5 + np.sin(ang) * rad, 0.1 + h - 0.10 * a ** 2 * (H1 < 4)])
    s1 = (0.34 + 0.44 * a ** 0.75 + 0.5 * top) * k1
    l1 = 0.22 + 0.36 * np.cos(ang - 0.6) * q1 + 0.34 * top ** 1.5 + 0.05 * np.sin(k1 * 50) + 0.13 * np.sin(3 * a1 + H1 * 0.9)
    al1 = on * np.clip(a / .1, 0, 1) * np.clip((4.6 - a) / 1.5, 0, 1) * 0.92
    a = t - b2
    on2 = a > 0
    a = np.maximum(a, 0)
    rr = 0.5 + R2 * (1 - np.exp(-a * 0.85))
    ang = a2 + 0.1 * a
    p2 = np.column_stack([np.cos(ang) * rr * 0.72, 1.5 + np.sin(ang) * rr, 0.18 + 0.12 * np.sin(6 * a2 + R2 * 1.4) + 0.5 * k2 * np.clip(a, 0, 1.2)])
    s2 = (0.40 + 0.50 * a ** 0.7) * k2
    l2 = 0.24 + 0.26 * np.cos(ang - .6) + 0.06 * np.sin(k2 * 60) + 0.12 * np.sin(6 * a2 + R2 * 1.4)
    al2 = on2 * np.clip(a / .15, 0, 1) * 0.8
    jet.set(np.concatenate([p1, p2]), np.concatenate([s1, s2]), np.concatenate([al1, al2]), np.concatenate([l1, l2]), sp, t * 0.7 + sp * 9, w.cam, soft=0.5)
    a = t - b3
    zz = 0.2 + v3 * a - 4.9 * a ** 2 * 0.75
    p = np.column_stack([np.cos(a3) * o3 * a, 1.5 + np.sin(a3) * o3 * a, zz])
    ok = (a > 0) & (zz > 0)
    drop.set(np.where(ok[:, None], p, -50), np.where(ok, 0.022 + 0.02 * hx(np.arange(N3), 1), 0), np.array([1.1, 1.3, 1.6]))


if __name__ == "__main__":
    animate(update, TOTAL(100))
