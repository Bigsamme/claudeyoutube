"""Golden evening on the empty sea where Krakatoa stood. Bubbles and steam (50), a young cone rises (88-150), small eruption (299), red pulse at the end.
Same camera as `eruption`, so the last frame match-cuts into the hook. 388 frames. No text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kraklib import *

N_ = TOTAL(388)
sc, C = setup("EEVEE", samples=20, look="AgX - Punchy", exposure=0.2, size=(1080, 1920))
T, RING, HEAT, STR, SHORE = Clock(), Clock(), Clock(), Clock(), Clock()
SUN = (-0.23, 1.0, 0.050)
sky(sc, [(0, "#FFB05A"), (.06, "#FFC67A"), (.18, "#F2A07A"), (.42, "#8E7FA8"), (1, "#33508A")], ambient=0.6, tint="#B79AA8", disc=(SUN, "#FFC25A"))
sun(sc, (-16, -9, 6), 2.6, "#FFB070", 4)
sun(sc, (-8, 34, 6), 2.2, "#FFC070", 3).data.use_shadow = False
sea(C, T, RING, "#1D5E80", "#5FB7A8", "#FFB468", shore=SHORE, emit=0.18, wave=0.55, fogk=260)
TOP = 2.7
P2, F_ = grid(360, 360, -6, 6, -6, 6)
z = height(P2, top=3.3, spread=2.15, seed=6, crater=0.6, depth=1.2, base=0.6)
rr = np.hypot(P2[:, 0], P2[:, 1])
z -= 0.8 * np.clip(rr - 4.2, 0, None)
cone = mesh_obj("cone", np.column_stack([P2, z]), F_.tolist(), C, rock("young", HEAT, TOP, green=False, vent=0.62, dark="#1E1A1E", mid="#4A3A38", streams=0.8))
steam = cloud_mat("steam", "#FFF4E6", "#D9C2B8", 0, HEAT, reach=1.7, fire=0.9, vent_z=TOP + 0.4, soft=1.5)
ash = cloud_mat("ash", "#7A7078", "#37323A", 0, HEAT, reach=1.9, fire=1.8, vent_z=TOP + 0.5, soft=1.0)
NS, NA = 150, 90
st, pl = Puffs(NS, steam, C, 1, sub=4), Puffs(NA, ash, C, 2, sub=4)
r = np.random.RandomState(12)
u, an, q, rk = r.rand(NS), r.uniform(0, TAU, NS), np.sqrt(r.rand(NS)), r.uniform(.7, 1.3, NS)
u2, an2, q2, rk2 = r.rand(NA), r.uniform(0, TAU, NA), np.sqrt(r.rand(NA)), r.uniform(.7, 1.3, NA)
D = dome(C, STR, (1.0, 0.85, 0.65))
jets = Bombs(90, C, (0, 0, TOP - 0.2), seed=9, speed=(4, 8.5), spread=0, g=7, size=(0.035, 0.09), life=1.7, trail=0.2, start=(299 / 30, 299 / 30 + 1.9))
vent = bpy.data.lights.new("vent", "POINT")
vent.use_shadow = False
vent.color, vent.shadow_soft_size = (1, .26, .04), .6
vo = link(bpy.data.objects.new("vent", vent), C)
cam = camera(sc, (0, -29, 4.6), (0, 0, 6.6), fov=45)
bloom(sc, 1.6, 5)
ERUPT = 299


def update(f):
    sec = f / 30
    T.set(sec + 9)
    up = float(ramp(f, 84, 152, lambda t: 1 - (1 - t) ** 2.2))
    dz = -4.6 * (1 - up) + 0.03 * math.sin(f * 1.9) * (84 < f < 150)
    cone.location.z = dz
    boil = float(ramp(f, 46, 86)) * (1 - 0.92 * float(ramp(f, 150, 215)))
    lvl = z + dz
    wr = float(rr[lvl > 0].max()) if (lvl > 0).any() else 0.0
    SHORE.set(max(wr - 0.35, 2.1 * float(ramp(f, 44, 84)) - 0.6 if f < 130 else wr - 0.35) if f > 40 else -3)
    e = float(ramp(f, ERUPT - 2, ERUPT + 6))
    HEAT.set((0.25 * float(ramp(f, 120, 160)) + (1.0 + 0.35 * math.sin(f * 0.9)) * e + 0.9 * hit(f, ERUPT, 9) + 1.4 * float(ramp(f, 372, 387))))
    vent.energy = 30 * up + e * (420 + 120 * math.sin(f * 1.1)) + 900 * hit(f, ERUPT, 8) + 2400 * float(ramp(f, 372, 387))
    vo.location = (0, -1.8, TOP + 0.9 + dz)
    vz = max(dz + TOP - 0.3, -0.2)
    for i in range(NS):  # white steam: a boiling patch, then a column round the rising cone, then a thin plume
        k = ((u[i] + sec * 0.16) % 1.0)
        wide = (0.5 + 1.7 * (1 - float(ramp(f, 110, 190)))) * (1 + 1.5 * k)
        tall = 3.0 + 6.5 * float(ramp(f, 60, 130))
        base = mix(0.0, vz, float(ramp(f, 118, 190)))
        on = 1.0 if (i / NS) < boil or (i % 4 == 0 and f > 150) else 0.0
        s = on * (0.45 + 1.35 * k) * rk[i] * min(1, k / 0.12) * min(1, (1 - k) / 0.3) * float(ramp(f, 46, 70)) * (1 - 0.45 * float(ramp(f, 150, 215))) * (1 - float(ramp(f, ERUPT - 2, ERUPT + 12)))
        a = an[i] + 0.5 * sec
        st.pose(i, (1.3 * k * k + math.cos(a) * q[i] * wide, math.sin(a) * q[i] * wide * 0.8, base + tall * k), s, sec * 2)
    ea = max(0, f - ERUPT) / 30
    for i in range(NA):
        k = ((u2[i] * 0.9 + ea * 0.17) % 1.0) ** 0.85
        reach = min(1.0, ea * 0.55)
        s = 0 if (f < ERUPT or k > reach) else (0.42 + 1.3 * k) * rk2[i] * min(1, k / 0.06) * min(1, (1 - k) / 0.15)
        a = an2[i] + 0.4 * sec
        wd = 0.35 + 1.5 * k ** 1.3
        pl.pose(i, (1.0 * k * k + math.cos(a) * q2[i] * wd, 0.3 + math.sin(a) * q2[i] * wd, TOP - 0.2 + 9.5 * k), s, sec * 2)
    jets.pose(sec, 1.0 if f >= ERUPT else 0.0)
    age = f - ERUPT
    R = 0.6 + 0.6 * max(age, 0)
    D.hide_render = not (0 <= age < 40)
    D.scale = (R, R, R)
    STR.set(0.6 * math.exp(-max(0, age) / 12))
    RING.set(R if age >= 0 else -30)
    push = float(ramp(f, 60, 260))
    back = float(ramp(f, 330, 386))
    p = push * (1 - back)
    cam.location = (0.5 * math.sin(f / 70) * (1 - back), -29 + 7.5 * p, 4.6 - 1.3 * p)
    aim(cam, (0, 0, 6.6 - 1.9 * p))


animate(update, N_)
