"""Hook: Krakatoa already erupting at tropical dawn, shock domes bursting over the sea. 210 frames. Domes leave at frames -6, 44, 128, 168. No text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kraklib import *

N_ = TOTAL(210)
sc, C = setup("EEVEE", samples=20, look="AgX - Punchy", exposure=0.25, size=(1080, 1920))
T, RING, HEAT, STR = Clock(), Clock(), Clock(), Clock()
sky(sc, [(0, "#FFC277"), (.09, "#FFD9A6"), (.22, "#8FE0DC"), (.55, "#3FB4CE"), (1, "#1E7FB0")], ambient=0.75, tint="#8CC4D6")
sun(sc, (-14, -12, 7), 4.6, "#FFC08A", 3)
sun(sc, (16, 8, 9), 1.0, "#79D6F0", 20).data.use_shadow = False
sea(C, T, RING, "#0A7F95", "#4FE0CF", "#FFD2A0", shore=6.0, emit=0.35)
P2, F_ = grid(420, 420, -9, 9, -9, 9)
TOP = 4.1
z = height(P2, top=5.6, spread=3.0, crater=0.95, depth=2.0)
mesh_obj("island", np.column_stack([P2, z]), F_.tolist(), C, rock("island", HEAT, TOP, vent=0.95))
ash = cloud_mat("ash", "#8F8C92", "#37353C", 0, HEAT, reach=3.4, fire=2.4, vent_z=TOP + 0.6)
NC, NS = 300, 150
flow = cloud_mat("flow", "#A29A98", "#5A5254", 0, HEAT, reach=3.4, fire=2.0, vent_z=TOP + 0.6, soft=1.25)
col, surge = Puffs(NC, ash, C, 1), Puffs(NS, flow, C, 2, sub=4)
r = np.random.RandomState(8)
u, an, q, rk = r.rand(NC), r.uniform(0, TAU, NC), np.sqrt(r.rand(NC)), r.uniform(.75, 1.3, NC)
sa, sr, ss = r.uniform(0, TAU, NS), r.rand(NS), r.uniform(.4, .95, NS)
D = [dome(C, STR), None]
bombs = Bombs(110, C, (0, 0, TOP), speed=(8, 17), life=2.4, start=(-1.6, 1.4))
vent = bpy.data.lights.new("vent", "POINT")
vent.use_shadow = False
vent.color, vent.shadow_soft_size = (1, .32, .06), .8
link(bpy.data.objects.new("vent", vent), C).location = (0, -2.2, TOP + 1.6)
cam = camera(sc, (0, -29, 4.6), (0, 0, 6.6), fov=45)
bloom(sc, 1.6, 5)
HITS = (-6, 44, 128, 168)


def update(f):
    sec = f / 30
    T.set(sec + 3)
    h = max(x for x in HITS if x <= f)
    age = f - h
    R = 0.8 + 0.98 * age
    RING.set(R)
    STR.set(1.0 * math.exp(-max(0, age - 8) / 18) if h in (-6, 44) else 0.75 * math.exp(-age / 14))
    D[0].scale = (R, R, R)
    D[0].hide_render = age > 40
    k = sum(hit(f, x, 9) for x in HITS)
    HEAT.set(0.85 + 0.9 * min(k, 1) + 0.12 * math.sin(f * 0.7))
    vent.energy = 700 + 1500 * min(k, 1)
    es = sec + 0.55 * (1 - math.exp(-(f + 4) / 14)) * 2 + 0.6 * ramp(f, 44, 70, out_cubic)  # the column jumps up on each blast
    for i in range(NC):
        column(col, es, i, u[i], an[i], q[i], rk[i], TOP - 0.5, rate=0.07)
    for i in range(NS):  # hot cloud racing down the flanks and out over the water
        k_ = min(1.0, max(0.0, (sr[i] * 0.55 + (f + 14) / 150)))
        d = 1.0 + 6.6 * k_ ** 0.8
        zz = max(0.25, 4.6 * math.exp(-((d / 3.0) ** 1.15)) - 0.4)
        surge.pose(i, (math.cos(sa[i]) * d, math.sin(sa[i]) * d, zz + 0.1), ss[i] * (0.55 + 1.0 * k_), sec)
    bombs.pose(sec + 0.9)
    j = 0.05 * hit(f, 0, 10) + 0.05 * hit(f, 44, 10)
    cam.location = (0.4 * math.sin(f / 60) + j * math.sin(f * 2.3), -29 + 3.2 * ramp(f, 0, 209, out_quad), 4.6 + j * math.cos(f * 2.9))
    aim(cam, (0, 0, 6.6))


animate(update, N_)
