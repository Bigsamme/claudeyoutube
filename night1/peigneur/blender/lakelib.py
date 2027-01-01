"""Lake Peigneur, 1980: a shallow brown lake with a whirlpool, a drilling rig, barges, a tug, a wooded shore that breaks off, and the mud under it. Metres, z up, the whirlpool's middle at (0, 0).
Lake(w)  .set(t, depth, a, throat, level, turn, foam)  the water, .h(x, y) its height   Rig(w) .root   barge(w) tug(w) boat(w)   Shore(w) .fall(t)"""
import json, math, os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
os.chdir(R)
from kit import *
from extras import box, merge, bloom, struts
from sealib import Set, ball, cyl, torus
from rig import Act, Hold

V3 = lambda *p: np.array(p, float)
FILM = "night1/peigneur"


def cue(scene, phrase):
    t = json.load(open(FILM + "/src/timing.json", encoding="utf8")); c = t["cuts"][scene]; q = phrase.lower().split(); n = lambda s: "".join(k for k in s.lower() if k.isalnum() or k in "'-")
    W_ = [n(w["t"]) for w in t["words"]]
    return next(t["words"][i]["s"] - c for i in range(len(W_)) if t["words"][i]["s"] >= c - 2 and W_[i:i + len(q)] == q)


def smooth(a, b, x): u = max(0.0, min(1.0, (x - a) / (b - a))); return u * u * (3 - 2 * u)
def empty(w, name, parent=None): o = link(bpy.data.objects.new(name, None), w.c); o.parent = parent; return o
def rotz(v, a): c, s = math.cos(a), math.sin(a); return np.column_stack([v[:, 0] * c - v[:, 1] * s, v[:, 0] * s + v[:, 1] * c, v[:, 2]])


def world(fog="#AEBBC2", k=3000, sun=(-.62, .55, .34), top="#4E7390", mid="#B9C4C8", glow="#F2D9AE", power=4.6, ambient=1.05, exposure=.38):
    w = Set(fog, k, top, exposure, 20); w.sc.view_settings.look = "AgX - High Contrast"
    nt = w.sc.world.node_tree; nt.nodes.clear(); t = NT(nt); d = V3(*sun); d /= np.linalg.norm(d)
    g = t.n("ShaderNodeTexCoord").outputs["Generated"]; z = t.n("ShaderNodeSeparateXYZ", {0: g}).outputs[2]
    cl = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": g, "Scale": (1.6, 1.6, 7)}).outputs[0], "Scale": 1.7, "Detail": 7, "Roughness": .6}).outputs[0]
    r = t.n("ShaderNodeValToRGB", {0: t.math("ADD", z, t.math("MULTIPLY", t.math("SUBTRACT", cl, .5), .34))}); e = r.color_ramp.elements; e[0].position, e[0].color = 0.0, (*lin(fog), 1); e[1].position, e[1].color = .62, (*lin(top), 1); q = e.new(.2); q.color = (*lin(mid), 1)
    dot = t.math("MAXIMUM", t.n("ShaderNodeVectorMath", {0: g, 1: tuple(d)}, operation="DOT_PRODUCT").outputs["Value"], 0.0)
    kk = t.math("ADD", t.math("MULTIPLY", t.math("POWER", dot, 9.0), .45), t.math("MULTIPLY", t.math("POWER", dot, 140.0), 1.1))
    a = t.n("ShaderNodeBackground", {0: r.outputs[0], 1: ambient}); b = t.n("ShaderNodeBackground", {0: (*lin(glow), 1), 1: kk}); t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeAddShader", {0: a.outputs[0], 1: b.outputs[0]}).outputs[0]})
    l = w.light((0, 0, 0), power, "#FFE2B8", kind="SUN"); l.data.angle = .03; l.rotation_euler = Vector(-d).to_track_quat("-Z", "Y").to_euler()
    w.cam = camera(w.sc, (0, -100, 50), (0, 0, 0), 46); w.cam.data.clip_end = 9000; w.cam.data.clip_start = .2; return w


def fogged(w, t, shader):
    d = t.n("ShaderNodeCameraData").outputs["View Distance"]; fac = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("DIVIDE", t.math("MULTIPLY", d, -1.0), w.k)))
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: fac, 1: shader, 2: t.n("ShaderNodeEmission", {0: (*w.fog, 1), 1: 1.0}).outputs[0]}).outputs[0]})


class Lake:
    """round grid, fine in the middle. The foam pattern lives in (angle, log radius), so it winds up, turns and runs inwards without a seam"""
    def __init__(s, w, water="#8A6238", deep="#3A2714", foam="#F3E7CE"):
        s.w = w; s.na, s.nr = 360, 230; r = np.concatenate([[.4], np.geomspace(.8, 2600, s.nr - 1)]); a = np.arange(s.na) * TAU / s.na
        s.R, A = np.meshgrid(r, a, indexing="ij"); s.X, s.Y = s.R * np.cos(A), s.R * np.sin(A); i, j = np.meshgrid(np.arange(s.nr - 1), np.arange(s.na), indexing="ij"); n = s.na
        fc = np.stack([i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n], -1).reshape(-1, 4)
        m, t = new_mat("lakewater"); s.T, s.W, s.F, s.px, s.py, s.pk = (Clock() for _ in range(6))
        P = t.n("ShaderNodeNewGeometry").outputs["Position"]; x, y, _ = t.n("ShaderNodeSeparateXYZ", {0: P}).outputs; M = t.math
        rr = M("SQRT", M("ADD", M("ADD", M("MULTIPLY", x, x), M("MULTIPLY", y, y)), .3)); lr = M("LOGARITHM", rr, math.e); an = M("ARCTAN2", y, x)
        def swirl(wind, sp, run, sc, det, sx=1.0):
            b = M("SUBTRACT", M("ADD", an, M("MULTIPLY", lr, wind)), M("MULTIPLY", s.W.of(t), sp)); v = t.n("ShaderNodeCombineXYZ", {0: M("MULTIPLY", M("COSINE", b), sx), 1: M("MULTIPLY", M("SINE", b), sx), 2: M("ADD", M("MULTIPLY", lr, 1.0), M("MULTIPLY", s.W.of(t), run))}).outputs[0]
            return t.n("ShaderNodeTexNoise", {"Vector": v, "Scale": sc, "Detail": det, "Roughness": .62}).outputs[0]
        n1 = swirl(1.7, 1.0, .22, 3.2, 6); n2 = swirl(2.3, 1.25, .3, 10.0, 5, 1.0)
        calm = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": P, "Scale": (.05, .11, .05)}).outputs[0], "W": M("MULTIPLY", s.T.of(t), .35), "Detail": 7, "Roughness": .62}, noise_dimensions="4D").outputs[0]
        fine = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": .42, "W": M("MULTIPLY", s.T.of(t), .8), "Detail": 4}, noise_dimensions="4D").outputs[0]
        near = M("EXPONENT", M("DIVIDE", rr, -150.0)); mr = lambda v, a_, b_: t.n("ShaderNodeMapRange", {0: v, 1: a_, 2: b_}, interpolation_type="SMOOTHSTEP").outputs[0]
        k = M("MULTIPLY", s.F.of(t), near); streak = M("MAXIMUM", mr(M("ADD", n1, M("MULTIPLY", near, .13)), .60, .80), M("MULTIPLY", mr(n2, .58, .76), .6)); core = mr(rr, 15.0, 3.0)
        dx, dy = M("SUBTRACT", x, s.px.of(t)), M("SUBTRACT", y, s.py.of(t)); q = M("SQRT", M("ADD", M("MULTIPLY", dx, dx), M("MULTIPLY", dy, dy))); wash = M("MULTIPLY", M("MULTIPLY", mr(M("ADD", q, M("MULTIPLY", M("SUBTRACT", fine, .5), 22.0)), 24.0, 10.0), s.pk.of(t)), mr(fine, .36, .56))
        ring = M("MULTIPLY", M("POWER", M("MAXIMUM", M("SINE", M("SUBTRACT", M("MULTIPLY", q, .55), M("MULTIPLY", s.T.of(t), 7.0))), 0.0), 2.0), M("MULTIPLY", s.pk.of(t), M("EXPONENT", M("DIVIDE", q, -26.0))))
        white = M("MINIMUM", M("ADD", M("ADD", M("MULTIPLY", streak, M("MULTIPLY", k, 1.15)), wash), M("MULTIPLY", ring, .18)), .96)
        mix_ = lambda f, a_, b_: t.n("ShaderNodeMix", {"Factor": f, "A": a_, "B": b_}, data_type="RGBA").outputs["Result"]; c4 = lambda h: (*lin(h), 1)
        base = mix_(mr(M("ADD", M("MULTIPLY", n1, k), M("MULTIPLY", calm, M("SUBTRACT", 1.0, k))), .35, .65), c4(deep), c4(water)); base = mix_(M("MULTIPLY", core, M("MINIMUM", s.F.of(t), 1.0)), base, c4("#0B0805")); base = mix_(M("MULTIPLY", white, M("SUBTRACT", 1.0, M("MULTIPLY", core, .8))), base, c4(foam))
        hh = M("ADD", M("ADD", M("MULTIPLY", calm, .9), M("MULTIPLY", fine, .25)), M("ADD", M("MULTIPLY", M("ADD", n1, M("MULTIPLY", n2, .6)), M("MULTIPLY", k, 2.6)), M("MULTIPLY", ring, 1.2)))
        bp = t.n("ShaderNodeBump", {"Height": hh, "Strength": .5, "Distance": .9}).outputs[0]
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": M("ADD", .2, M("MULTIPLY", white, .6)), "Specular IOR Level": .5, "Normal": bp}); fogged(w, t, b.outputs[0])
        s.ob = mesh_obj("lake", np.column_stack([s.X.ravel(), s.Y.ravel(), 0 * s.X.ravel()]), fc, w.c, m); s.p = (0, 30, 0, 0)
    def h(s, x, y):
        D, a, th, lv = s.p; r = np.hypot(x, y); return lv - D / (1 + (r / max(a, 1e-3)) ** 2) ** .85 - th * np.exp(-r / 7.5)
    def set(s, f, depth, a, throat=0.0, level=0.0, turn=0.0, foam=1.0, wash=(0, 0, 0)):
        s.p = (depth, a, throat, level); z = s.h(s.X, s.Y); s.ob.data.vertices.foreach_set("co", np.column_stack([s.X.ravel(), s.Y.ravel(), z.ravel()]).astype(np.float32).ravel()); s.ob.data.update(); s.T.set(f / 30); s.W.set(turn); s.F.set(foam); s.px.set(wash[0]); s.py.set(wash[1]); s.pk.set(wash[2])
    def ride(s, ob, x, y, head, sink=0.0, e=6.0, tip=(0, 0)):
        """a hull that lies on the water, heading in radians"""
        z = float(s.h(x, y)); gx, gy = (float(s.h(x + e, y)) - float(s.h(x - e, y))) / (2 * e), (float(s.h(x, y + e)) - float(s.h(x, y - e))) / (2 * e); n = Vector((-gx, -gy, 1)).normalized(); d = Vector((math.cos(head), math.sin(head), 0)); d = (d - n * d.dot(n)).normalized(); m = Matrix((d, n.cross(d), n)).transposed()
        ob.location = (x, y, z - sink); ob.rotation_euler = (m.to_4x4() @ Matrix.Rotation(tip[0], 4, "X") @ Matrix.Rotation(tip[1], 4, "Y")).to_euler()


def mats(w):
    m = w.mat; return dict(steel=m("steel", "#8B9096", .5, .35, noise=.15, col2="#5E5650", scale=.5), yellow=m("yellow", "#E5A21C", .5, .1, noise=.12, col2="#A8701A", scale=.35), red=m("red", "#B3261B", .5, .1, noise=.12, col2="#7A2416", scale=.4), white=m("white", "#E9E6DC", .55, 0, noise=.08, col2="#B9B2A2", scale=.4), dark=m("dark", "#23262A", .6, .2), deck=m("deck", "#5B5750", .8, .1, noise=.3, col2="#3C3833", scale=.6),
        rust=m("rust", "#8E4A2C", .8, .1, noise=.3, col2="#4E2C20", scale=.25), lamp=m("lamp", "#FFD896", .4, emit=9.0), glass=m("glass", "#1A2A33", .1), orange=m("orange", "#FF6A1A", .6, emit=.25), skin=m("skin", "#B07A5A", .8), blue=m("blue", "#2C4C78", .8), wood=m("wood", "#6B563E", .9), leaf=m("leaf", "#3F5A2C", .9, noise=.4, col2="#6E6A30", scale=.3), leaf2=m("leaf2", "#8A5424", .9, noise=.4, col2="#5A5228", scale=.3), cargo=m("cargo", "#B8AE98", .9, noise=.3, col2="#8B8068", scale=.3))


def man(w, M, coat="orange", run=0.0, parent=None):
    o = empty(w, "man", parent); a = run; P = lambda *q: V3(*q)
    mesh_obj("legs", *merge([cyl(P(0, .12, .95), P(.38 * math.sin(a), .12, .05), .11, 8), cyl(P(0, -.12, .95), P(-.38 * math.sin(a), -.12, .05), .11, 8)]), w.c, M["blue"], True, o)
    mesh_obj("coat", *merge([cyl(P(0, 0, .85), P(.06, 0, 1.5), .24, 12), cyl(P(.05, .26, 1.45), P(.3, .36, 1.05), .08, 8), cyl(P(.05, -.26, 1.45), P(.3, -.36, 1.05), .08, 8)]), w.c, M[coat], True, o); mesh_obj("head", *ball(P(.08, 0, 1.7), .15, 2), w.c, M["skin"], True, o); mesh_obj("hat", *ball(P(.08, 0, 1.79), .18, 2), w.c, M["white"], True, o); return o


class DrillRig:
    """a small lake rig: a floating hull on its legs, deck, drill floor, 42 m derrick, cabins. Origin: on the water line under the derrick"""
    def __init__(s, w, M):
        s.w, s.root = w, empty(w, "rig"); o = lambda n, parts, mat, sm=False: mesh_obj(n, *merge(parts), w.c, M[mat], sm, s.root); F = 9.0; b = 4.6; T_ = 51.0; tt = 1.1
        o("hull", [box((0, 0, 2.6), (30, 20, 2.2))], "rust"); o("band", [box((0, 0, 3.55), (30.3, 20.3, .5))], "white"); o("deck", [box((0, 0, 3.85), (29.6, 19.6, .2))], "deck")
        o("legs", [cyl((x, y, -14), (x, y, 3), .55, 14) for x in (-13, -4.5, 4.5, 13) for y in (-8.5, 8.5)], "steel", True)
        o("sub", [struts([((x, y, 3.9), (x, y, F)) for x in (-6, 0, 6) for y in (-5.5, 5.5)] + [((-6, y, 3.9), (0, y, F)) for y in (-5.5, 5.5)] + [((6, y, 3.9), (0, y, F)) for y in (-5.5, 5.5)], .22, 6)], "yellow"); o("floor", [box((0, 0, F), (13.5, 12.5, .4))], "deck")
        seg, thin = [], []; at = lambda z: b + (tt - b) * ((z - F) / (T_ - F)); lv = np.linspace(F, T_, 10)
        for z0, z1 in zip(lv[:-1], lv[1:]):
            p, q = at(z0), at(z1); c = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
            for i, (cx, cy) in enumerate(c):
                nx, ny = c[(i + 1) % 4]; seg.append(((cx * p, cy * p, z0), (cx * q, cy * q, z1))); thin += [((cx * q, cy * q, z1), (nx * q, ny * q, z1)), ((cx * p, cy * p, z0), (nx * q, ny * q, z1)), ((nx * p, ny * p, z0), (cx * q, cy * q, z1))]
        o("derrick", [struts(seg, .27, 8)], "red", True); o("lattice", [struts(thin, .13, 6)], "white", True); o("crown", [box((0, 0, T_ + .5), (3.4, 3.4, 1.0)), box((0, 0, T_ + 1.6), (1.4, 1.4, 1.2))], "yellow")
        o("board", [box((0, -at(36) - .7, 36), (4.5, 2.4, .25))], "yellow"); o("pipe", [cyl((0, 0, -16), (0, 0, 27), .19, 12)], "steel", True); o("pipes", [cyl((-2.4 + .36 * i, 2.6, F + .2), (-1.0 + .18 * i, 1.9, 33), .1, 6) for i in range(9)], "steel", True)
        o("block", [box((0, 0, 28.3), (1.5, 1.1, 2.6)), struts([((.3 * k, 0, 29), (.25 * k, 0, T_)) for k in (-1, 1)], .05, 4)], "yellow"); o("kelly", [cyl((0, 0, F + .2), (0, 0, F + .9), 1.3, 20)], "dark", True)
        o("cabin", [box((-11, -4, 5.9), (6, 9, 4)), box((11.4, 5, 5.4), (5, 6, 3))], "white"); o("win", [box((-11 + d, -8.53, 6.3), (1.1, .06, 1.1)) for d in (-1.8, 0, 1.8)] + [box((-14.03, -4 + d, 6.3), (.06, 1.2, 1.1)) for d in (-2.6, 0, 2.6)], "glass"); o("dog", [box((3.6, -4.4, F + 1.5), (4.2, 2.6, 2.6))], "white")
        o("tanks", [cyl((9 + 2.4 * i, -6, 4), (9 + 2.4 * i, -6, 8), 1.05, 20) for i in range(3)], "steel", True); o("rack", [cyl((6.5, -2 + .4 * i, 4.3), (14.5, -2 + .4 * i, 4.3), .15, 8) for i in range(9)], "rust", True)
        rl = []
        for h in (.55, 1.1): rl += [((-14.6, y, 3.95 + h), (14.6, y, 3.95 + h)) for y in (-9.6, 9.6)] + [((x, -9.6, 3.95 + h), (x, 9.6, 3.95 + h)) for x in (-14.6, 14.6)] + [((-6.6, y, F + .2 + h), (6.6, y, F + .2 + h)) for y in (-6.1, 6.1)]
        rl += [((x, y, 3.95), (x, y, 5.05)) for x in np.linspace(-14.6, 14.6, 12) for y in (-9.6, 9.6)]; o("rails", [struts(rl, .05, 5)], "yellow"); o("crane", [cyl((12.6, 7.5, 4), (12.6, 7.5, 11), .5, 14), struts([((12.6, 7.5, 11), (25, 11, 21)), ((12.6, 7.1, 12.2), (25, 11, 21)), ((25, 11, 21), (25, 11, 13))], .17, 6)], "yellow")
        o("lamps", [ball((sx * at(z), -at(z) - .1, z), .32, 2) for z in (18, 27, 36, 45) for sx in (-1, 1)] + [ball((0, 0, T_ + 2.8), .45, 2)], "lamp", True)


def barge(w, M, i=0):
    """river barge 42 x 10 m"""
    r = empty(w, "barge"); o = lambda n, p, m: mesh_obj(n, *merge(p), w.c, M[m], False, r); L, B = 21, 5
    o("hull", [(np.array([(x, y * B, z) for y in (-1, 1) for x, z in ((-L, 2.6), (-L, .6), (-L + 4, -1.2), (L - 4, -1.2), (L, .6), (L, 2.6))]), [(0, 1, 2, 3, 4, 5), (11, 10, 9, 8, 7, 6)] + [(k, (k + 6), 6 + (k + 1) % 6, (k + 1) % 6) for k in range(6)])], ("rust", "blue", "dark")[i % 3]); o("rim", [box((0, sg * 4.85, 2.8), (41.6, .3, .7)) for sg in (1, -1)] + [box((sg * 20.7, 0, 2.8), (.3, 10, .7)) for sg in (1, -1)], "white")
    if i % 3 == 0: o("load", [box((-13 + 8.6 * k, 0, 3.7), (7.6, 8.4, 2.0)) for k in range(4)], "cargo")
    elif i % 3 == 1: o("lids", [box((-13 + 8.6 * k, 0, 3.2), (8.2, 8.8, .9)) for k in range(4)], "yellow")
    else: o("tubes", [cyl((-16, -3.4 + .97 * k, 3.3), (16, -3.4 + .97 * k, 3.3), .46, 10) for k in range(8)] + [cyl((-15, -2.9 + .97 * k, 4.15), (15, -2.9 + .97 * k, 4.15), .46, 10) for k in range(7)], "steel")
    return r


def tug(w, M):
    r = empty(w, "tug"); o = lambda n, p, m, sm=False: mesh_obj(n, *merge(p), w.c, M[m], sm, r); S = [(-8, 2.6, 1.9), (-7, 3.0, 1.8), (2, 3.1, 2.0), (6, 2.3, 2.7), (8.6, .2, 3.4)]
    o("hull", [loft([np.array([(x, -b_, z), (x, -b_ * .8, -1), (x, b_ * .8, -1), (x, b_, z)]) for x, b_, z in S])], "red"); o("house", [box((-.5, 0, 3.4), (7, 4, 2.8)), box((.8, 0, 6.0), (3.6, 3.2, 2.4))], "white"); o("win", [box((2.64, 0, 6.3), (.06, 2.8, 1.0)), box((.8, 0, 6.3), (3.2, 3.26, .9))], "glass"); o("stack", [cyl((-2.6, 0, 4), (-2.6, 0, 8), .55, 14)], "dark", True); o("lamp", [ball((.8, 0, 7.6), .3, 2)], "lamp", True); return r


def boat(w, M, crew=5):
    r = empty(w, "boat"); o = lambda n, p, m, sm=False: mesh_obj(n, *merge(p), w.c, M[m], sm, r); S = [(-3.6, 1.15, .9), (0, 1.25, .95), (2.2, 1.0, 1.1), (4.2, .1, 1.5)]
    o("hull", [loft([np.array([(x, -b_, z), (x, -b_ * .7, -.3), (x, b_ * .7, -.3), (x, b_, z)]) for x, b_, z in S])], "white"); o("well", [box((-.8, 0, .93), (5, 1.9, .1))], "deck"); o("motor", [box((-3.9, 0, .8), (.6, .6, 1.3))], "dark"); s = []
    for i in range(crew): q = man(w, M, "orange", .0, r); q.location = (-2.9 + 1.15 * i, .5 * (-1) ** i, .35); q.scale = (1, 1, .86); s.append(q)
    return r, s


def tree(w, M, rs, h=17.0):
    """a bald cypress in autumn: flared foot, bare trunk, ragged crown"""
    r = empty(w, "tree"); a = np.arange(9) * TAU / 9; rows = [np.column_stack([k * np.cos(a), k * np.sin(a), np.full(9, z * h)]) for z, k in ((-.14, 1.3), (0, 1.05), (.07, .5), (.3, .34), (.7, .2), (1, .05))]; mesh_obj("trunk", *loft(rows), w.c, M["wood"], True, r); P = []
    for i in range(44):
        q0 = i / 44; z = h * (.30 + .70 * q0); wide = (1 - q0) ** .75 * h * .27 + .5; an = i * 2.4 + rs.rand(); rr = wide * (.35 + .65 * rs.rand()); q = .55 + .085 * h * (1 - .6 * q0) * (.7 + .6 * rs.rand()); v, f = ico(1); v = v * (1 + .5 * (rs.rand(len(v), 1) - .5)) * (q, q, q * .6); P.append((v + (math.cos(an) * rr, math.sin(an) * rr, z), f))
    mesh_obj("crown", *merge(P), w.c, M[("leaf", "leaf2", "leaf")[rs.randint(3)]], False, r); return r


def bed_z(x, y, deep=58.0, a=95.0):
    r = np.hypot(x, y); n = smooth_noise(np.column_stack([np.ravel(x), np.ravel(y), 0 * np.ravel(x)]), 5, .012, 10).reshape(np.shape(x)); q = np.clip((r - 30 - 9 * n) / a, 0, 1); return -3.2 - .8 * n - deep * (1 - q ** .55) * (r < 400)


class Shore:
    """the wooded island side (x > EDGE): blocks that break off one after another, and the land behind. Also the mud bed of the lake and the far tree line"""
    def __init__(s, w, M, edge=118.0, bed=True, seed=4):
        s.w, rs = w, np.random.RandomState(seed); s.blocks = []; grass = w.mat("grass", "#6E7238", .95, noise=.6, col2="#8F7C42", scale=.06); soil = w.mat("soil", "#5A3A24", .95, noise=.7, col2="#39251A", scale=.25); types = [tree(w, M, rs, h) for h in (15, 18, 21, 17)]
        def plant(x, y, z, par, k=1.0):
            q = types[rs.randint(4)]; e = empty(w, "t", par); e.location = (x, y, z); e.rotation_euler = (0, 0, rs.rand() * 6); e.scale = [k * rs.uniform(.8, 1.15)] * 3
            for c in q.children: d = link(bpy.data.objects.new("t", c.data), w.c); d.parent = e
        for q in types:
            for c in q.children: c.hide_render = True
        S = 21.0
        for i in range(5):
            for j in range(-9, 10):
                e = empty(w, "block"); cx, cy = edge + (i + .5) * S + 5 * math.sin(j * .9), j * S; n = 9; v = [(cx, cy, 0)]; a = [(k + .5 * rs.rand()) * TAU / n for k in range(n)]; top = np.array([(S * .76 * math.cos(q), S * .76 * math.sin(q), 1.6 + .5 * i) for q in a]); bot = top * (.8, .8, 1) - (0, 0, 15); e.location = (cx, cy, 0)
                mesh_obj("top", np.concatenate([top, [[0, 0, 2.2 + .5 * i]]]), [(k, (k + 1) % n, n) for k in range(n)], w.c, grass, True, e); mesh_obj("side", *loft([bot, top - (0, 0, .15)]), w.c, soil, False, e)
                for _ in range(rs.randint(2, 5)): plant(rs.uniform(-7, 7), rs.uniform(-7, 7), 1.7 + .5 * i, e)
                s.blocks.append((e, V3(cx, cy, 0), i, j, rs.rand(4)))
        g = np.linspace(0, 1, 60); U, V_ = np.meshgrid(g, g); X = edge + 4.4 * S + U ** 1.6 * 1500; Y = (V_ - .5) * 2600; Z = 3.8 + 9 * U + 2.5 * smooth_noise(np.column_stack([X.ravel(), Y.ravel(), 0 * X.ravel()]), 3, .012, 8).reshape(X.shape) * np.clip(U * 5, 0, 1); N = 60
        mesh_obj("land", np.column_stack([X.ravel(), Y.ravel(), Z.ravel()]), [(i * N + j, i * N + j + 1, (i + 1) * N + j + 1, (i + 1) * N + j) for i in range(N - 1) for j in range(N - 1)], w.c, grass)
        for _ in range(210): plant(edge + 4.5 * S + rs.rand() ** 1.5 * 420, rs.uniform(-430, 430), 3.6, None, 1.1)
        # far shore: one ragged band of woods
        B = []; n = 520
        for k in range(n): a = math.radians(38) + k / n * math.radians(284); r = 1150 + 60 * math.sin(a * 5) + 40 * rs.rand(); h = 15 + 10 * rs.rand(); v, f = ico(1); B.append((v * (11, 11, h) + (r * math.cos(a), r * math.sin(a), h * .5), f))
        mesh_obj("far", *merge(B), w.c, M["leaf"], True)
        if bed:
            g = np.sign(np.linspace(-1, 1, 260)) * np.abs(np.linspace(-1, 1, 260)) ** 1.9 * 1500; X, Y = np.meshgrid(g, g); N = 260; X = np.minimum(X, edge + 130)
            s.bed = mesh_obj("bed", np.column_stack([X.ravel(), Y.ravel(), bed_z(X, Y).ravel()]), [(i * N + j, i * N + j + 1, (i + 1) * N + j + 1, (i + 1) * N + j) for i in range(N - 1) for j in range(N - 1)], w.c, s.mud())
    def mud(s):
        m, t = new_mat("mud"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; M = t.math; n1 = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": .018, "Detail": 9, "Roughness": .62, "Distortion": .8}).outputs[0]; n2 = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": .3, "Detail": 6}).outputs[0]
        x, y, _ = t.n("ShaderNodeSeparateXYZ", {0: P}).outputs; an = M("ARCTAN2", y, x); lr = M("LOGARITHM", M("ADD", M("SQRT", M("ADD", M("MULTIPLY", x, x), M("MULTIPLY", y, y))), 1.0), math.e)
        rill = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeCombineXYZ", {0: M("MULTIPLY", M("COSINE", an), 3.5), 1: M("MULTIPLY", M("SINE", an), 3.5), 2: M("MULTIPLY", lr, .5)}).outputs[0], "Scale": 4.0, "Detail": 7, "Roughness": .6, "Distortion": .5}).outputs[0]; cut = t.n("ShaderNodeMapRange", {0: M("ABSOLUTE", M("SUBTRACT", rill, .5)), 1: 0.0, 2: .035}, interpolation_type="SMOOTHSTEP").outputs[0]
        r = t.n("ShaderNodeValToRGB", {0: n1}); e = r.color_ramp.elements; e[0].position, e[0].color = .35, (*lin("#4A3422"), 1); e[1].position, e[1].color = .66, (*lin("#8C6E4C"), 1); col = t.n("ShaderNodeMix", {"Factor": cut, "A": (*lin("#2A1C12"), 1), "B": r.outputs[0]}, data_type="RGBA").outputs["Result"]; wet = t.n("ShaderNodeMapRange", {0: n1, 1: .44, 2: .5, 3: .12, 4: .75}).outputs[0]
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": M("MINIMUM", wet, M("ADD", .15, M("MULTIPLY", cut, .8))), "Normal": t.n("ShaderNodeBump", {"Height": M("ADD", M("MULTIPLY", cut, .8), M("ADD", n1, M("MULTIPLY", n2, .3))), "Strength": .7, "Distance": 2.0}).outputs[0]}); fogged(s.w, t, b.outputs[0]); return m
    def fall(s, f, start, per=5.0, rows=3):
        """the blocks go one after another, the ones nearest the water and the middle first"""
        for e, c, i, j, q in s.blocks:
            t = (f - start - per * (i * 3.2 + abs(j) * .9 + 2.5 * q[0])) / 30 if i < rows and abs(j) < 7 else -1; u = max(0.0, t)
            e.location = (c[0] - 7.0 * u ** 1.5 - 1.5 * min(u, 1), c[1] * (1 - .05 * min(u, 3)), -6.5 * u ** 1.9); e.rotation_euler = ((q[1] - .5) * .25 * min(u, 3), -.24 * min(u, 3) ** 1.1, (q[2] - .5) * .3 * u); hide = e.location[2] < -60
            for o in e.children_recursive: o.hide_render = hide
