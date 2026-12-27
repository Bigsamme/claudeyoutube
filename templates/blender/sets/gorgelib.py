"""White-water in a rock gorge. Units: 1 = about 100 m. Rock(...) banded cliffs from a height function, Torrent(...) a rushing water strip along a centre line."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from medlib import *


def rock_mat(fogc, fogk, bands=("#6E4A35", "#A8714A", "#D3A06C", "#8C5B3E"), salt=None, scale=1.0, wetz=None):
    """layered cliff rock; flat tops are sandy; salt: z below which flat ground is white"""
    m, t = new_mat("rock")
    g = t.n("ShaderNodeNewGeometry")
    pos = g.outputs["Position"]
    s = t.n("ShaderNodeSeparateXYZ", {0: pos}).outputs
    nz = t.n("ShaderNodeSeparateXYZ", {0: g.outputs["Normal"]}).outputs[2]
    big = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .35 * scale, "Detail": 4}).outputs[0]
    fine = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": pos, "Scale": (1, 1, 2.4)}).outputs[0], "Scale": 2.6 * scale, "Detail": 9, "Roughness": .66}).outputs[0]
    lay = t.n("ShaderNodeTexNoise", {"W": t.math("ADD", t.math("MULTIPLY", s[2], 2.1 * scale), t.math("MULTIPLY", big, 1.6)), "Scale": 1.0, "Detail": 3}, noise_dimensions="1D").outputs[0]
    rp = t.n("ShaderNodeValToRGB", {0: t.math("ADD", lay, t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .35))})
    e = rp.color_ramp.elements
    while len(e) < 4:
        e.new(.5)
    for q, (p, c) in zip(e, zip((.3, .45, .56, .7), bands)):
        q.position, q.color = p, C4(c)
    flat = rng(t, t.math("ADD", nz, t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .4)), .74, .9)
    col = mixc(t, flat, rp.outputs[0], mixc(t, fine, "#B98A58", "#E8C68F"))
    if salt is not None:
        w = t.math("MULTIPLY", rng(t, s[2], salt + .5, salt), rng(t, nz, .5, .85))
        col = mixc(t, w, col, mixc(t, fine, "#D9E4E6", "#FFFFFF"))
    if wetz is not None:
        col = mixc(t, t.math("MULTIPLY", rng(t, s[2], wetz + 1.6, wetz), .55), col, "#2B2A2A")
    bp = t.n("ShaderNodeBump", {"Height": fine, "Strength": .75, "Distance": .22 / scale}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .9, "Specular IOR Level": .2, "Normal": bp}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: fog(t, b, lin(fogc), fogk)})
    return m


def water_mat(T, fogc, fogk, speed=5.0, su=.9, sv=.16, foam=(.44, .62), deep="#1E7F86", mid="#53BDB0", hi="#FFFFFF", glow=.25, alpha=False, name="torrent"):
    """rushing water: attribute 'flow' = (across, along, foam 0..1); streaks slide along the flow at `speed`"""
    m, t = new_mat(name, blended=alpha)
    a = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeAttribute", attribute_name="flow").outputs["Vector"]}).outputs
    run = t.math("SUBTRACT", a[1], t.math("MULTIPLY", T.of(t), speed))
    co = lambda k, z: t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", a[0], su * k), 1: t.math("MULTIPLY", run, sv * k), 2: t.math("ADD", t.math("MULTIPLY", T.of(t), .5), z)}).outputs[0]
    n1 = t.n("ShaderNodeTexNoise", {"Vector": co(1, 0), "Scale": 1.0, "Detail": 6, "Roughness": .62, "Distortion": .7}).outputs[0]
    n2 = t.n("ShaderNodeTexNoise", {"Vector": co(4.2, 3), "Scale": 1.0, "Detail": 5, "Roughness": .6, "Distortion": .5}).outputs[0]
    n = t.math("ADD", t.math("MULTIPLY", n1, .62), t.math("MULTIPLY", n2, .38))
    n = t.math("ADD", n, t.math("MULTIPLY", t.math("SUBTRACT", a[2], .5), .34))
    col = mixc(t, rng(t, n, .32, .5), deep, mid)
    col = mixc(t, rng(t, n, foam[0], foam[1]), col, hi)
    bp = t.n("ShaderNodeBump", {"Height": n, "Strength": .8, "Distance": .35}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .35, "IOR": 1.33, "Normal": bp, "Emission Color": col, "Emission Strength": glow}).outputs[0]
    sh = fog(t, b, lin(fogc), fogk)
    if alpha:
        k = t.n("ShaderNodeAttribute", attribute_name="cover").outputs["Fac"]
        c0 = rng(t, k, .0, .12)
        k = rng(t, t.math("ADD", k, t.math("MULTIPLY", t.math("SUBTRACT", n, .5), .9)), .15, .4)
        k = t.math("MULTIPLY", k, c0)
        sh = t.n("ShaderNodeMixShader", {0: k, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: sh}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: sh})
    return m


class Sheet:
    """nx x ny water grid whose points, flow coordinates and cover you set every frame"""

    def __init__(self, name, nx, ny, C, mat):
        self.ob = fast_mesh(name, np.zeros((nx * ny, 3)), nx, ny, C, mat)
        me = self.ob.data
        me.attributes.new("flow", "FLOAT_VECTOR", "POINT"); me.attributes.new("cover", "FLOAT", "POINT")
        self.ob.visible_shadow = False

    def set(self, P, flow, cover=None):
        me = self.ob.data
        me.vertices.foreach_set("co", P.astype(np.float32).ravel())
        me.attributes["flow"].data.foreach_set("vector", flow.astype(np.float32).ravel())
        if cover is not None:
            me.attributes["cover"].data.foreach_set("value", cover.astype(np.float32).ravel())
        me.update()
