"""1908, looking up past living treetops: a fireball cuts across the morning sky and bursts high above at HIT."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from taiga import *
from kraklib import dome
HIT = 14
w = Taiga(R=44, step=.62, fat=1.4, fogk=330, tiers=24, near=lambda x, y: np.hypot(x - .4, y + 24) > 4.2); C = w.C; w.dust(n=300, bits=700, span=(-math.pi * .8, -math.pi * .2), bit=.16)
B = np.array((0., 0., 31.)); A = np.array((-26., 10., 52.)); w.lamp.location = B
m, t = new_mat("ball"); K = Clock(); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1, .90, .66, 1), "Strength": K.of(t)}).outputs[0]})
v, fc = ico(4); ball = mesh_obj("ball", v, fc, C, m); ball.visible_shadow = False
STR = Clock(); shell = dome(C, STR, (1, .95, .84)); shell.location = B
n = 90; trail = Puffs("trail", n, C, dark="#B4622A", light="#FFE9BE", gain=1.4, rough=1.1); r = np.random.RandomState(4); tu, tj = np.linspace(0, 1, n), r.normal(0, 1, (n, 3))
q = 260; cloud = Puffs("cloud", q, C, dark="#5A1E0C", light="#FFD27A", gain=1.9, rough=1.35); dr = r.normal(size=(q, 3)); dr /= np.linalg.norm(dr, axis=1)[:, None]; cr = r.rand(q) ** .45; cs = r.uniform(.45, 1.35, q); cn = r.uniform(-.22, .22, q); rho = np.hypot(dr[:, 0], dr[:, 2]) * cr

def update(f):
    s = f / 30; b = (f - HIT) / 30; w.T.set(s); sh = .05 * math.exp(-max(b, 0) / .35) * (b > 0)
    pose(w.cam, (.4 + sh * math.sin(f * 2.7), -24 + .4 * s, .22), (0 + sh * 14 * math.cos(f * 3.1), 0, 25.0), 66)
    head = A + (B - A) * min(1.0, (f + 5) / (HIT + 5)); on = b < 0
    ball.location = head if on else B; ball.scale = (.75,) * 3 if on else (max(.02, 3.6 * (1 - math.exp(-b / .05)) * math.exp(-b / .55)),) * 3; K.set(9.0 if on else 16.0 * math.exp(-b / .30) + 1.0)
    p = A + (head - A)[None] * tu[:, None]; age = (1 - tu) * min(1, (f + 5) / (HIT + 5)) * .6 + max(b, 0); trail.set(p + tj * (.10 + .55 * age)[:, None], .35 + 1.5 * age ** .7, .85 * np.exp(-age / .9), .55 + .4 * np.exp(-age / .15), tj[:, 0], s, w.cam)
    R_ = 6.8 * (1 - math.exp(-max(b, 0) / .26)) + 1.6 * max(b, 0); cloud.set(B + dr * (cr * R_)[:, None], (.5 + .42 * R_) * cs, (b > 0) * .9 * math.exp(-max(b, 0) / 2.2), .98 - .92 * rho ** 1.4 + .9 * math.exp(-max(b, 0) / .22) + cn - .10 * max(b, 0), dr[:, 0] * 2 + s * .3, s * .8, w.cam)
    shell.scale = (max(.01, 27 * max(b, 0)),) * 3; STR.set(1.0 * math.exp(-max(b, 0) / .55) * (b > 0))
    w.flash(0.10 if on else 1.4 * math.exp(-b / .30) + .32 * math.exp(-b / 1.6), sun=.8, power=2.4e5); w.blast(b if b > 0 else -99, 0, 19.0); w.front(b, 0, 19.0, w.cam, thick=6, high=3.0, alpha=.7)

animate(update, TOTAL(61))
