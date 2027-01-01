"""Challenger Deep: the ship sinks out of the black, her lamps find a pale plain, she settles, and the mud comes up round the ball. One shot."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from triestelib import *
FL = -1.16; act = Act("night1/trieste", "bottom", {
    "falling_ship": Hold((-.5, 0, 24), 33, az=-10, up=3, fov=42),
    "pale_floor": Hold((-.5, 0, 1.2), 30, az=-16, up=9, fov=42),
    "landed_ship": Hold((-.4, 0, 1.9), 21, az=-24, up=7, fov=42),
    "ball_window": Hold((-.9, -.15, -.35), 3.3, az=-52, up=8, fov=42)})
w = Deep(fog="#05131B", k=38, exposure=.3); t = Trieste(w); m = Marine(w, 700); hi = Marine(w, 600, .04, (60, 40, 40), (0, 4, 14), 7); soft = w.area((-.5, -1.2, 1.5), (-.5, -1.6, -6), 9, 520, '#FFE0B0', t.root); K = [k for k, _ in act.keys]; T0, TOUCH, STIR = K[1], K[1] + 52, K[3]
# the plain: soft, almost flat, small mounds and holes
n = 220; g = np.sinh(np.linspace(-3.4, 3.4, n)) / math.sinh(3.4) * 120; X, Y = np.meshgrid(g, g); p = np.column_stack([X.ravel(), Y.ravel(), np.zeros(n * n)]); d = np.hypot(X, Y).ravel()
Z = FL + .10 * smooth_noise(p, 4, .5) + .035 * smooth_noise(p + 9, 5, 2.4) + .8 * smooth_noise(p + 3, 3, .05) * np.clip((d - 9) / 30, 0, 1) - .10 * np.exp(-(d / 1.0) ** 2)
mesh_obj("floor", np.column_stack([X.ravel(), Y.ravel(), Z]), [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)], w.c, w.mat("mud", "#CDBD9C", .95, 0, noise=.35, col2="#A8987C", scale=1.4))
# clouds of mud: soft round sprites that turn to the camera and swell
mm, nt = new_mat("cloud", True); tc = nt.n("ShaderNodeTexCoord").outputs["Object"]; ln = nt.n("ShaderNodeVectorMath", {0: tc}, operation="LENGTH").outputs["Value"]
nz = nt.n("ShaderNodeTexNoise", {"Vector": nt.n("ShaderNodeVectorMath", {0: tc, 1: nt.n("ShaderNodeObjectInfo").outputs["Location"]}, operation="ADD").outputs[0], "Scale": 1.7, "Detail": 4.0, "Roughness": .6}).outputs[0]
al = nt.math("MULTIPLY", nt.math("POWER", nt.math("SUBTRACT", 1.0, ln, clamp=True), 1.4), nt.math("MULTIPLY", nz, 1.5), clamp=True); dens = nt.n("ShaderNodeValue").outputs[0]; dens.default_value = 0
nt.n("ShaderNodeOutputMaterial", {0: nt.n("ShaderNodeMixShader", {0: nt.math("MULTIPLY", al, dens, clamp=True), 1: nt.n("ShaderNodeBsdfTransparent").outputs[0], 2: nt.n("ShaderNodeEmission", {0: (*lin("#CDBB97"), 1), 1: .62}).outputs[0]}).outputs[0]})
a = np.arange(24) * math.tau / 24; disc = (np.vstack([[0, 0, 0], np.column_stack([np.cos(a), np.sin(a), 0 * a])]), [(0, i + 1, (i + 1) % 24 + 1) for i in range(24)]); r = np.random.RandomState(6); C = []
for i in range(64): th = r.uniform(0, 6.28); q = r.uniform(.2, 1.7); C.append((mesh_obj("puff", *disc, w.c, mm, False), np.array([q * math.cos(th) - .2, q * math.sin(th), FL + .1]), np.array([math.cos(th), math.sin(th), r.uniform(.25, 1.1)]), r.uniform(0, 28), r.uniform(.6, 1.35), r.uniform(-.4, .4)))


def update(f):
    z = 24 * (1 - clamp((f + 30) / (TOUCH + 30))) ** 1.15; z = z if f < TOUCH else 0
    t.root.location = (0, 0, z - .05 * ease(f, TOUCH - 4, TOUCH + 14)); s_ = max(0, f - TOUCH); t.lamps(1.25, 1, .75); t.L[3].data.energy = 45; m.pose(.03 * min(f, TOUCH) + .002 * s_); hi.pose(.03 * min(f, TOUCH) + .002 * s_)
    small = .16 * ease(f, TOUCH, TOUCH + 30); big = ease(f, STIR - 16, STIR + 70); dens.default_value = max(small, .95 * big); c = np.array(act.eye(f))
    for o, p0, dr, wait, sz, rot in C:
        e = max(0, f - TOUCH - wait * .5) / 30; b = max(0, f - STIR + 16 - wait) / 30; grow = 1.1 * (1 - math.exp(-e * .5)) * .5 + 2.0 * (1 - math.exp(-b * .55)); o.location = p0 + dr * [1, 1, 1.15] * grow; k = sz * (.25 + .35 * (1 - math.exp(-e)) + 1.0 * (1 - math.exp(-b * .7))); o.scale = (k, k, k)
        o.rotation_euler = (Vector(c) - o.location).to_track_quat("Z", "Y").to_euler(); o.rotation_euler.rotate_axis("Z", rot * (1 + f / 90))


act.animate(w.cam, update)
