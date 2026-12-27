"""The water comes back: it climbs over the lens (plate frames 48-60), bubbles rush up and clear, then the crystals gleam under turquoise water.
Plate frame 0 = film frame 2859."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cavelib import *
N = TOTAL(172)
c = Cave("wet", samples=int(os.environ.get("SPP", 40)))
# surface: a rippling sheet, mirror-like from above, a bright moving skin from below
m, t = new_mat("water")
p = t.n("ShaderNodeNewGeometry").outputs["Position"]
v = t.n("ShaderNodeVectorMath", {0: p, 1: t.n("ShaderNodeCombineXYZ", {2: t.math("MULTIPLY", c.T.of(t), .03)}).outputs[0]}, operation="ADD").outputs[0]
nz = t.n("ShaderNodeTexNoise", {"Vector": v, "Scale": 1.3, "Detail": 3}).outputs[0]
bmp = t.n("ShaderNodeBump", {"Height": nz, "Strength": .35, "Distance": .4}).outputs[0]
top = t.n("ShaderNodeBsdfPrincipled", {"Base Color": C4("#0A7F86"), "Roughness": .04, "Specular IOR Level": .8, "Normal": bmp, "Emission Color": C4("#18A9A6"), "Emission Strength": .22}).outputs[0]
rid = t.math("ABSOLUTE", t.math("SUBTRACT", t.n("ShaderNodeTexNoise", {"Vector": v, "Scale": 1.1, "Detail": 2, "Distortion": 1.2}).outputs[0], .5))
und = t.n("ShaderNodeEmission", {"Color": mixc(t, rng(t, rid, .045, .0), "#0C7F8C", "#E8FFF6"), "Strength": .9}).outputs[0]
t.n("ShaderNodeOutputMaterial", {0: c.air(t, t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeNewGeometry").outputs["Backfacing"], 1: top, 2: und}).outputs[0])})
surf = mesh_obj("surface", [(-14, -14, 0), (14, -14, 0), (14, 36, 0), (-14, 36, 0)], [(0, 1, 2, 3)], c.C, m)
surf.visible_shadow = False
# bubbles
r = np.random.RandomState(9)
NB = 170
bx = np.column_stack([r.uniform(-2.6, 2.6, NB), r.uniform(-4.6, 7, NB)])
bs, bv, b0 = r.uniform(.018, .07, NB), r.uniform(.045, .1, NB), r.uniform(44, 96, NB) - 8
iv, fc = ico(2)
bm, t = new_mat("bubble")
lw = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
t.n("ShaderNodeOutputMaterial", {0: c.air(t, t.n("ShaderNodeEmission", {"Color": mixc(t, lw, "#4FC7C6", "#F4FFFC"), "Strength": t.math("ADD", .5, t.math("MULTIPLY", t.math("POWER", lw, 3.0), 1.6))}).outputs[0])})
BV, BF = merge([(iv, fc)] * NB)
bub = mesh_obj("bubbles", BV, BF, c.C, bm)
bub.visible_shadow = False
FAR = np.array((0, -60, 0))


def update(f):
    c.T.set(f)
    cz = 3.1 + 1.5 * float(ramp(f, 80, 172))
    lv = float(np.interp(f, [0, 30, 48, 60, 80, 110], [.6, 1.9, 2.75, 3.35, 7.0, 22.0]))
    c.LEV.set(lv); surf.location = (0, 0, lv)
    c.GL.set(1 + .9 * float(ramp(f, 85, 125)))
    u = f / 172
    c.view((1.2 - 2.0 * u, -6.0 + 3.4 * u, cz), (.2 - .5 * u, 12, 4.4 + 2.2 * float(ramp(f, 70, 172))), 48, roll=-2 + 4 * u)
    a = f - b0
    z = .2 + a * bv
    live = (a > 0) & (z < min(lv, 12)) & (np.hypot(bx[:, 0] - (1.2 - 2.0 * u), bx[:, 1] - (-6.0 + 3.4 * u)) > 2.4)  # none right at the lens
    P = np.where(live[:, None], np.column_stack([bx[:, 0] + .06 * np.sin(a / 5 + bs * 90), bx[:, 1], z]), FAR)
    V = (iv[None] * bs[:, None, None] * (1, 1, .82) + P[:, None]).reshape(-1, 3)
    bub.data.vertices.foreach_set("co", V.astype(np.float32).ravel()); bub.data.update()


animate(update, N)
