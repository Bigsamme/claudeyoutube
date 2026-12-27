"""Shared helpers for the Kola Superdeep Borehole shots (Blender 5.0, EEVEE). Import after `from kit import *`.

TOTAL(default)         shot length in frames from env TOTAL; every script scales its motion to it
u(f)                   0..1 progress through the shot
struts(segs, r, n)     many thin cylinders between point pairs, one mesh -> verts, faces
box(c, s)              axis-aligned box centred at c with size s -> verts, faces
merge(parts)           join several (verts, faces) into one
fog(t, shader, col, k) mix a surface shader toward a fog colour with camera distance (cheap aerial haze)
bloom(sc, threshold, size, mix)  compositor glare, works on 4.x and 5.0; silently skipped if the API differs
"""
import math
import os

import bpy
import numpy as np
from mathutils import Vector


def TOTAL(default):
    return int(os.environ.get("TOTAL", default))


def struts(segs, r, n=6):
    a = np.arange(n) * math.tau / n
    V, Fc = [], []
    for p, q in segs:
        p, q = np.array(p, float), np.array(q, float)
        d = q - p
        d /= np.linalg.norm(d)
        e1 = np.cross(d, (0, 0, 1) if abs(d[2]) < 0.9 else (1, 0, 0))
        e1 /= np.linalg.norm(e1)
        e2 = np.cross(d, e1)
        b = len(V)
        for c in (p, q):
            for x in a:
                V.append(c + r * (math.cos(x) * e1 + math.sin(x) * e2))
        Fc += [(b + i, b + (i + 1) % n, b + n + (i + 1) % n, b + n + i) for i in range(n)]
    return np.array(V), Fc


def box(c, s):
    c, s = np.array(c, float), np.array(s, float) / 2
    v = np.array([(x, y, z) for z in (-1, 1) for y in (-1, 1) for x in (-1, 1)], float) * s + c
    f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    return v, f


def merge(parts):
    V, Fc = [], []
    for v, f in parts:
        b = sum(len(x) for x in V)
        V.append(np.asarray(v, float))
        Fc += [tuple(i + b for i in q) for q in f]
    return np.concatenate(V), Fc


def fog(t, shader, col, k):
    d = t.n("ShaderNodeCameraData").outputs["View Distance"]
    fac = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("DIVIDE", t.math("MULTIPLY", d, -1.0), k)))
    em = t.n("ShaderNodeEmission", {"Color": (*col, 1), "Strength": 1.0}).outputs[0]
    return t.n("ShaderNodeMixShader", {0: fac, 1: shader, 2: em}).outputs[0]


def bloom(sc, threshold=1.0, size=6, mix=-0.4):
    try:
        if hasattr(sc, "compositing_node_group"):  # Blender 5.0
            ng = bpy.data.node_groups.new("comp", "CompositorNodeTree")
            ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
            sc.compositing_node_group = ng
            rl = ng.nodes.new("CompositorNodeRLayers")
            gl = ng.nodes.new("CompositorNodeGlare")
            out = ng.nodes.new("NodeGroupOutput")
            ng.links.new(rl.outputs[0], gl.inputs[0])
            for name, v in (("Type", "Bloom"), ("Quality", "High"), ("Threshold", threshold), ("Size", size / 9.0), ("Strength", 1.0 + mix * 0.0)):
                if name in gl.inputs:
                    try:
                        gl.inputs[name].default_value = v
                    except Exception as ex:
                        print("bloom input", name, ex)
            ng.links.new(gl.outputs[0], out.inputs[0])
        else:
            sc.use_nodes = True
            t = sc.node_tree
            t.nodes.clear()
            rl = t.nodes.new("CompositorNodeRLayers")
            gl = t.nodes.new("CompositorNodeGlare")
            gl.glare_type, gl.quality, gl.threshold, gl.size, gl.mix = "BLOOM", "HIGH", threshold, size, mix
            co = t.nodes.new("CompositorNodeComposite")
            t.links.new(rl.outputs[0], gl.inputs[0])
            t.links.new(gl.outputs[0], co.inputs[0])
    except Exception as ex:
        print("bloom skipped:", ex)
