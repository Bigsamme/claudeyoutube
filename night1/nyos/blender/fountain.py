"""Pipes 2: the gas-driven fountain on a sunny morning, a raft at its foot. 100 frames."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from world import *

w = world(True)
r = np.random.RandomState(3)
N, ND = 1300, 1600
jet = Puffs("spray", N, w.C, dark="#8FB4D2", light="#FFFFFF", gain=1.7, light2d=(0.7, 0.6), scale=1.7)
drop = Particles("drops", ND, w.C)
FX, FY, V, G = 0.0, 0.5, 12.6, 9.8
b, vv, an, sp_, k = r.rand(N), r.uniform(.80, 1.0, N), r.uniform(0, TAU, N), r.rand(N) ** 1.3, r.uniform(.7, 1.3, N)
bd, vd, ad, sd = r.rand(ND), r.uniform(.72, 1.05, ND), r.uniform(0, TAU, ND), r.rand(ND)
m, t_ = new_mat("raft"); t_.n("ShaderNodeOutputMaterial", {0: t_.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#E8772E"), 1), "Roughness": 0.6}).outputs[0]})
m2, t_ = new_mat("pipe"); t_.n("ShaderNodeOutputMaterial", {0: t_.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin("#E9EEF2"), 1), "Roughness": 0.4}).outputs[0]})
cube = lambda c, s: ([(c[0] + a * s[0], c[1] + b_ * s[1], c[2] + d * s[2]) for a in (-1, 1) for b_ in (-1, 1) for d in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
v, f_ = merge([cube((FX, FY, .10), (.95, .8, .09)), cube((FX - .8, FY, .30), (.06, .8, .14)), cube((FX + .8, FY, .30), (.06, .8, .14))])
raft = mesh_obj("raft", v, f_, w.C, m, smooth=False)
v, f_ = cube((FX, FY, .45), (.10, .10, .40))
mesh_obj("nozzle", v, f_, w.C, m2, smooth=False)


def update(f):
    t = f / 30 + 4
    w.T.set(t); w.stir.set(1.1); w.lit.set(0.35)
    pose(w.cam, path({0: (-2.6, -13.5, 2.2), 110: (1.2, -14.4, 3.0)}, f), path({0: (0, 1, 3.6), 110: (0, 1, 4.0)}, f), 54)
    T = 2 * V * vv / G
    a = ((b + t / T) % 1) * T
    up = np.clip(a / T, 0, 1)
    rad = 0.04 + sp_ * (0.05 + 0.45 * up + 3.0 * np.maximum(up - 0.40, 0) ** 1.25)
    z = 0.8 + V * vv * a - G / 2 * a * a
    p = np.column_stack([FX + np.cos(an) * rad + 0.35 * up ** 2, FY + np.sin(an) * rad, z])
    s = (0.10 + 0.50 * up ** 1.1) * k
    al = np.clip(up / .02, 0, 1) * np.clip((1 - up) / .35, 0, 1) * (0.95 - 0.70 * up)
    sh = 0.50 + 0.30 * np.cos(an + 0.8) * sp_ + 0.14 * np.sin(k * 40)
    jet.set(p, s, al, sh, k - 1, t * 0.8 + k * 9, w.cam, soft=0.4)
    T = 2 * V * vd / G
    a = ((bd + t / T) % 1) * T
    rd = 0.05 + sd * 1.25 * a
    z = 0.7 + V * vd * a - G / 2 * a * a
    drop.set(np.column_stack([FX + np.cos(ad) * rd, FY + np.sin(ad) * rd, z]), np.where(z > .02, 0.018 + 0.022 * hx(np.arange(ND), 1), 0), np.array([1.5, 1.6, 1.7]))


if __name__ == "__main__":
    animate(update, TOTAL(100))
