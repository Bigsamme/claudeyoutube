"""Slip, touchdown, the scraping nose, the stop in front of the tents: one shot in the frame of the jet, the field runs past under it."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jetlib import *

N = (21.0 + X0 - 1.2, 0, .9)  # the nose on the ground
act = Act("night1/gimli", "land", {"ghost_glider": Hold((14, 0, 5), 40, az=-84, up=13, fov=50), "jet_from_behind": Hold((22, 0, -2), 88, az=-80, up=20, fov=50), "sliding_jet": Hold((2, 0, 4), 62, az=-122, up=11, fov=52), "main_wheels": Hold((.6, 4.4, 1.5), 12.5, az=-152, up=5, fov=48),
                                          "scraping_nose": Hold((21.3, .6, 1.9), 9.0, az=-226, up=6, fov=46), "jet_head_on": Hold((48, 0, 4.4), 92, az=-262, up=2.6, fov=17), "jet_and_tents": Hold((74, 4, 3.0), 112, az=-261, up=5.4, fov=27), "people_out": Hold((21, 9, 3.3), 27, az=-226, up=8, fov=46)}, ease=.82)
v = act.keys[4][1].copy(); v[3] += .22; act.keys[3] = (act.keys[3][0] + 9, act.keys[3][1]); act.keys.insert(4, (act.keys[3][0] + 24, v))  # a quick whip to the nose wheel, then a slow push
w = evening(); w.cam = camera(w.sc, (0, 0, 2), (-10, 0, 2), 46); w.cam.data.clip_end = 9000; w.cam.data.clip_start = .1
fd = Field(w); jet = Jet(w, heads=False, lit=.6); kids = [Kid(w, fd.mats, c, k, fd.root) for c, k in (("yellow", .88), ("blue", .92), ("white", .82))]; sp = Sparks(w); ty = [Smoke(w, "#CFC6BA", 90), Smoke(w, "#CFC6BB", 90)]
c = lambda p: cue("land", p); TURN, HIT, BURST, FOLD, SLAM, END, STOP, OUT = c("turns"), c("hit") - 2, c("burst"), c("folds"), c("slams"), c("looks"), c("stops") + 4, c("all sixty-nine")
STAND = -72.0 - (24.35 + X0)  # where the main wheels stand in the end


def speed(f): return 78.0 if f < HIT else 78.0 * max(0, 1 - (f - HIT) / (STOP - HIT)) ** 1.15
WAY = np.concatenate([[0], np.cumsum([speed(f + .5) / 30 for f in range(act.total + 40)])]); WAY = WAY - WAY[-1] + STAND
way = lambda f: float(np.interp(f, np.arange(len(WAY)), WAY))
LOWER = math.radians(5.9)

# escape slides and people, for the end
P = [{} for _ in range(3)]; S = []
for x, z in ((17.4 + X0, 2.55), (-14 + X0, 7.1)):
    for sg in (1, -1):
        n = 9; q = [V3(x, sg * (2.45 + u * (1.7 + z * .95)), z * (1 - u) ** 1.12 + .22) for u in np.linspace(0, 1, n)]; S += [loft([np.array([p + (dx, 0, 0), p + (dx + e, 0, 0), p + (dx + e, 0, h), p + (dx, 0, h)]) for p in q]) for dx, e, h in ((-.75, .28, .4), (.47, .28, .4), (-.5, 1.0, .12))]
slide = mesh_obj("slides", *merge(S), w.c, fd.mats["yellow"], False); rs = np.random.RandomState(21); folk = []
cols = ["red", "blue", "white", "yellow", "green", "orange", "tan"]
for i in range(30):
    d = {}; human(d, (0, 0, 0), 0, cols[i % 7], ("jeans", "tan", "shoe")[i % 3], rs.uniform(1.55, 1.85), (rs.uniform(0, 150) if i % 4 == 0 else rs.uniform(0, 40), rs.uniform(0, 40)), step=rs.uniform(-1, 1)); e = empty(w, "p"); 
    for m, q in d.items(): mesh_obj("f", *merge(q), w.c, fd.mats[m], True, e)
    a = rs.uniform(-.4, 1.0); folk.append((e, (19.4 + rs.uniform(-1, 1), 6.6), (19.5 + 9 * math.sin(a * 1.6) + rs.uniform(-3, 3), 8.5 + rs.uniform(0, 10)), OUT - 26 + 1.1 * i))


rs2 = np.random.RandomState(8); DR = rs2.rand(46, 7); dv, dfc = box((0, 0, 0), (1, .75, .22)); rubber = mesh_obj("rubber", *merge([(dv, dfc)] * 46), w.c, fd.mats["shoe"], False)


def debris(f):
    t = (f - BURST) / 30; on = 0 <= t < 1.1; rubber.hide_render = not on
    if not on: return
    p = np.column_stack([-.4 - (4 + 17 * DR[:, 0]) * t, 4.65 + (DR[:, 1] - .35) * 9 * t + (DR[:, 2] - .5) * .8, np.abs(.6 + (1 + 7.5 * DR[:, 3]) * t - 4.9 * t * t)]); s = .07 + .2 * DR[:, 4]; a = (DR[:, 5] - .5) * 40 * t; q = dv[None] * s[:, None, None]; c_, s_ = np.cos(a)[:, None], np.sin(a)[:, None]; q = np.stack([q[..., 0] * c_ - q[..., 2] * s_, q[..., 1], q[..., 0] * s_ + q[..., 2] * c_], -1)
    rubber.data.vertices.foreach_set("co", (q + p[:, None]).ravel()); rubber.data.update()


def show(o, on):
    for q in (o, *o.children_recursive): q.hide_render = not on


def update(f):
    t = f / 30; X = way(f); fd.root.location = (-X, 0, 0); drop = smooth(TURN + 2, HIT, f); alt = (74 - 7 * f / TURN if f < TURN else 67 * (1 - drop) ** 1.0) if f < HIT else 0
    alt = max(0, alt) + (.55 * math.sin(math.pi * min(1, (f - HIT) / 9)) if HIT < f < HIT + 9 else 0)
    k = smooth(TURN - 4, TURN + 18, f) * (1 - smooth(HIT - 20, HIT - 3, f)); wob = .02 * math.sin(t * 2.1) * (alt > 1)
    nose = smooth(SLAM - 24, SLAM, f) ** 1.6; jolt = math.exp(-(f - SLAM) / 7) * math.sin((f - SLAM) * .9) * .012 if f > SLAM else 0; sh = .006 * math.sin(f * 2.9) * (speed(f) / 78) * (f > HIT)
    flare = -.055 * smooth(HIT - 22, HIT, f) + (-.03 * smooth(0, 10, f) if f < TURN else -.03 * (1 - smooth(HIT - 22, HIT, f))) + .055 * smooth(HIT, SLAM - 24, f) if f < SLAM else 0
    jet.root.location = (0, 0, alt); jet.root.rotation_euler = (-.42 * k + wob, flare + LOWER * nose + jolt + sh, -.36 * k)  # left wing low, nose swung to the right
    jet.fold(smooth(FOLD + 2, FOLD + 26, f)); jet.fan(f * .22 * (speed(f) / 78 + .05))
    v = speed(f); on = 1.0 if SLAM - 2 <= f < STOP - 4 else 0; sp.set((N[0], 0), f, on * min(1, v / 22 + .25), v)
    for j, sg in enumerate((1, -1)): p = math.exp(-abs(f - HIT) / 16) * (f >= HIT) + .9 * math.exp(-abs(f - BURST) / 22) * (f >= BURST - 1) + .22 * (HIT < f < STOP); ty[j].set((-.6, sg * 4.65), f, min(1, p * 1.3), max(v, 5) * .55, 2.4, 1.3, .7)
    g = (f - END) / 30; debris(f)
    for i, (q, y, x) in enumerate(zip(kids, (-2.6, 1.7, 4.4), (74, 66, 79))): on = END - 30 < f < STOP - 60; show(q.root, on); q.root.location = (way(END) + x + 24 + 7.5 * g, y + (.6 * g if i else -.6 * g), .02); q.root.rotation_euler = (.12 * math.sin(g * 9 + i), 0, .06 * math.sin(g * 5 + i)); q.ride(g * 14 + i * 2)
    so = smooth(STOP + 14, STOP + 32, f); slide.hide_render = so < .02; slide.scale = (1, max(.02, so), 1)
    for e, a, b, s0 in folk:
        u = smooth(0, 34, f - s0); show(e, f > s0); d = V3(b[0] - a[0], b[1] - a[1], 0); e.location = (a[0] + d[0] * u, a[1] + d[1] * u, abs(math.sin(u * 14)) * .04 * (1 - u)); e.rotation_euler = (0, 0, math.atan2(d[1], d[0]) if u < .98 else math.atan2(d[1], d[0]))
    w.cam.location.z += alt; q = math.exp(-(f - HIT) / 6) * (f >= HIT) + 1.3 * math.exp(-(f - SLAM) / 8) * (f >= SLAM) + .18 * (SLAM < f < STOP - 30); w.cam.location.z = max(.45, w.cam.location.z + .12 * q * math.sin(f * 2.7)); w.cam.rotation_euler.rotate_axis("Z", .012 * q * math.sin(f * 2.1))


act.animate(w.cam, update)
