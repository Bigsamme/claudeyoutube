"""Johnson Sea Link beside the wreck of the USS Fred T. Berry, laid out from the 1975 Coast Guard / NTSB report. EEVEE. 1 unit = 1 metre, z up.
Set(fog, k)  empty underwater set (fog colour, visibility in metres)     sub(s) / wreck(s) / snow(s) / cable(s, pts)  build the pieces
Sub: +x is forward. Wreck: long axis x, deck faces -y at DECK, stern at x=+9, aftermost pole at x=0."""
import os, sys
sys.path.insert(0, os.path.abspath("templates/blender"))
from kit import *
from extras import struts, box, merge, bloom
import numpy as np
DECK = 11.0

class Set:
    def __init__(s, fog="#12394A", k=26, up="#2C6E80", exposure=0.35, spp=24):
        s.sc, s.c = setup("EEVEE", int(os.environ.get("SPP", spp)), "AgX - Medium High Contrast", exposure)
        s.fog, s.k = lin(fog), k
        w = NT(s.sc.world.node_tree)
        z = w.n("ShaderNodeSeparateXYZ", {0: w.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
        r = w.n("ShaderNodeValToRGB", {0: w.math("ADD", w.math("MULTIPLY", z, 0.5), 0.5)})
        e = r.color_ramp.elements; e[0].position, e[0].color = 0.45, (*s.fog, 1); e[1].position, e[1].color = 1.0, (*lin(up), 1)
        m = r.color_ramp.elements.new(0.53); m.color = (*s.fog, 1)
        w.n("ShaderNodeOutputWorld", {0: w.n("ShaderNodeBackground", {0: r.outputs[0], 1: 1.0}).outputs[0]})
        bloom(s.sc, 1.1, 6)
    def mat(s, name, col, rough=.55, metal=0., emit=0., noise=0., col2=None, scale=1.2):
        m, t = new_mat(name); c = lin(col); base = (*c, 1)
        if noise:
            nz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": scale, "Detail": 6.0, "Roughness": .65}).outputs[0]
            rr = t.n("ShaderNodeValToRGB", {0: nz}); q = rr.color_ramp.elements; q[0].position, q[0].color = .36, base; q[1].position, q[1].color = .66, (*lin(col2 or col), 1); base = rr.outputs[0]
        kw = {"Base Color": base, "Roughness": rough, "Metallic": metal}
        if noise: kw["Normal"] = t.n("ShaderNodeBump", {"Height": nz, "Strength": noise, "Distance": .12}).outputs[0]
        b = t.n("ShaderNodeBsdfPrincipled", kw)
        if emit: b.inputs["Emission Color"].default_value = (*c, 1); b.inputs["Emission Strength"].default_value = emit
        d = t.n("ShaderNodeCameraData").outputs["View Distance"]
        fac = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("DIVIDE", t.math("MULTIPLY", d, -1.0), s.k)))
        em = t.n("ShaderNodeEmission", {0: (*s.fog, 1), 1: 1.0}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: fac, 1: b.outputs[0], 2: em}).outputs[0]})
        return m
    def shell(s, name="acrylic", tint="#BFE9F2", body=.05):
        m, t = new_mat(name, True)
        f = t.math("POWER", t.n("ShaderNodeLayerWeight", {0: .35}).outputs["Facing"], 2.6)
        g = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin(tint), 1), "Roughness": .04, "Emission Color": (*lin(tint), 1), "Emission Strength": .22}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: t.math("ADD", t.math("MULTIPLY", f, .75), body, clamp=True), 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: g}).outputs[0]})
        return m
    def beam(s, name, col, power):
        m, t = new_mat(name, True)
        z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[0]
        fall = t.math("POWER", t.math("SUBTRACT", 1.0, z, clamp=True), 1.8)
        face = t.math("POWER", t.math("SUBTRACT", 1.0, t.n("ShaderNodeLayerWeight", {0: .5}).outputs["Facing"], clamp=True), 2.0)
        e = t.n("ShaderNodeEmission", {0: (*lin(col), 1), 1: t.math("MULTIPLY", t.math("MULTIPLY", fall, face), power)}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeAddShader", {0: e, 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
        return m
    def light(s, loc, watts, col="#FFFFFF", r=.15, parent=None, kind="POINT", target=None, angle=50):
        d = bpy.data.lights.new("l", kind); d.energy, d.color = watts, lin(col)
        if kind == "SUN": d.angle = .3
        else: d.shadow_soft_size = r
        if kind == "SPOT": d.spot_size, d.spot_blend = math.radians(angle), .6
        o = link(bpy.data.objects.new("l", d), s.c); o.location = loc; o.parent = parent
        if target is not None: o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return o

def cyl(p, q, r, n=28, dome=0.0):
    """cylinder from p to q; dome = hemispherical end length as a share of r"""
    p, q = np.array(p, float), np.array(q, float); d = (q - p) / np.linalg.norm(q - p)
    e1 = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1); a = np.arange(n) * math.tau / n
    st = [(0, 1.)] if not dome else [(-dome * r * math.cos(x), max(.02, math.sin(x))) for x in np.linspace(0, math.pi / 2, 9)]
    rows = [(p + d * o, k) for o, k in st] + [(q - d * o, k) for o, k in st[::-1]]
    return loft([c + r * k * (np.outer(np.cos(a), e1) + np.outer(np.sin(a), e2)) for c, k in rows])
def ball(c, r, k=3):
    v, f = ico(k); return v * r + np.array(c), f
def torus(c, ax, R, r, n=36, m=10):
    ax = np.array(ax, float); e1 = np.cross(ax, (0, 0, 1) if abs(ax[2]) < .9 else (1, 0, 0)); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); V = []
    for i in range(n):
        u = math.tau * i / n; o = math.cos(u) * e1 + math.sin(u) * e2
        for j in range(m): w = math.tau * j / m; V.append(np.array(c) + o * (R + r * math.cos(w)) + ax * r * math.sin(w))
    return np.array(V), [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n) for j in range(m)]
def duct(c, ax, R, L=.3, n=30):
    ax = np.array(ax, float); a, b = np.array(c) - ax * L / 2, np.array(c) + ax * L / 2
    e1 = np.cross(ax, (0, 0, 1) if abs(ax[2]) < .9 else (1, 0, 0)); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); t = np.arange(n) * math.tau / n
    ring_ = lambda p, r: p + r * (np.outer(np.cos(t), e1) + np.outer(np.sin(t), e2)); V = np.concatenate([ring_(a, R), ring_(b, R * .92), ring_(b, R * .84), ring_(a, R * .88)])
    F_ = [(i * n + j, i * n + (j + 1) % n, ((i + 1) % 4) * n + (j + 1) % n, ((i + 1) % 4) * n + j) for i in range(4) for j in range(n)]
    bl = [box(np.array(c), .001)]
    for k in range(3):
        w = k * math.tau / 3 + .4; o = math.cos(w) * e1 + math.sin(w) * e2; s_ = np.cross(ax, o) * .09
        bl.append((np.array([c + o * .04 - s_ * .6, c + o * R * .8 - s_, c + o * R * .8 + s_ + ax * .06, c + o * .04 + s_ * .6 + ax * .04]), [(0, 1, 2, 3)]))
    return merge([(V, F_), cyl(np.array(c) - ax * .3, np.array(c) + ax * .12, .085, 14, 1.0)] + bl)

def person(at, h=.85, turn=0.0):
    """seated figure, very plain; faces +x"""
    p = [ball((0, 0, .72), .115, 2), cyl((0, 0, .08), (.02, 0, .52), .15, 14, 1), cyl((0, -.09, .05), (.42, -.09, .1), .075, 10, 1), cyl((0, .09, .05), (.42, .09, .1), .075, 10, 1), cyl((.02, -.2, .46), (.34, -.16, .24), .05, 10, 1), cyl((.02, .2, .46), (.34, .16, .24), .05, 10, 1)]
    v, f = merge(p); c, s_ = math.cos(turn), math.sin(turn); v = v * (h / .85); return np.column_stack([v[:, 0] * c - v[:, 1] * s_, v[:, 0] * s_ + v[:, 1] * c, v[:, 2]]) + np.array(at), f

def sub(s, lamps=1.0, inside=1.0):
    root = link(bpy.data.objects.new("sub", None), s.c); P = lambda n, geo, m, sm=True: mesh_obj(n, *geo, s.c, m, sm, root)
    alu = s.mat("alu", "#B9C2C6", .34, .75, noise=.05, col2="#8D989D", scale=5); white = s.mat("white", "#DCE0DC", .5, .0, noise=.04, col2="#B9C0BD", scale=4); dark = s.mat("dark", "#2A3034", .5, .3)
    warm = s.mat("warm", "#FFC98A", .5, 0, 5.0 * inside); lens = s.mat("lens", "#FFF4DA", .3, 0, 26 * lamps); skin = s.mat("crew", "#3A2A22", .9); red = s.mat("orange", "#C8662E", .5)
    P("chamber", cyl((-1.35, 0, 0), (.75, 0, 0), .76, 48, .62), alu)
    P("bands", merge([torus((x, 0, 0), (1, 0, 0), .765, .035, 48, 8) for x in (-1.35, -.3, .75)]), dark)
    for sd in (-1, 1):
        P("port", merge([torus((x, sd * .765, .1), (0, 1, 0), .2, .05, 32, 8) for x in (-.85, .25)]), dark)
        P("glass", merge([cyl((x, sd * .66, .1), (x, sd * .772, .1), .19, 28) for x in (-.85, .25)]), warm)
    P("acrylic", ball((2.05, 0, 0), .84, 5), s.shell())
    P("collar", merge([torus((1.32, 0, 0), (1, 0, 0), .46, .07), torus((2.05, 0, .82), (0, 0, 1), .27, .05), cyl((2.05, 0, .8), (2.05, 0, .92), .26, 28)]), dark)
    P("seat", merge([box((1.62, 0, -.1), (.12, 1.0, .8)), box((1.95, 0, -.5), (.7, 1.0, .08)), box((2.5, 0, -.38), (.12, .7, .3))]), dark, False)
    P("crew", merge([person((1.86, -.27, -.44)), person((1.86, .27, -.44))]), skin)
    P("gas", ball((-2.2, 0, 0), .46), white); P("pod", cyl((.9, 0, -1.12), (2.7, 0, -1.12), .3, 28, .7), white)
    for sd in (-1, 1):
        P("tank", cyl((1.0, sd * 1.12, .72), (2.9, sd * 1.12, .72), .24, 28, 1), white); P("air", merge([cyl((1.0, sd * .55, -1.1), (2.6, sd * .55, -1.1), .13, 18, 1), cyl((-1.4, sd * .95, -.45), (.4, sd * .95, -.45), .12, 18, 1)]), red)
        P("side", duct((-1.0, sd * 1.32, .1), (1, 0, 0), .32), alu)
    P("aft", merge([duct((-3.35, 0, z), (1, 0, 0), .3) for z in (-.68, 0, .68)] + [duct((3.05, 0, -.95), (0, 1, 0), .2, .2), duct((-2.75, 0, .72), (0, 0, 1), .26, .22)]), alu)
    seg = []
    for sd in (-1, 1):
        y = sd * .92; top, bot = 1.02, -1.42
        seg += [((-3.1, sd * .3, top), (-2.2, y, top)), ((-2.2, y, top), (2.9, y, top)), ((-2.6, y, bot), (3.0, y, bot)), ((-3.1, sd * .3, top), (-3.05, sd * .3, -.9)), ((-3.05, sd * .3, -.9), (-2.6, y, bot))]
        seg += [((x, y, top), (x, y, bot)) for x in (-2.2, -1.5, .92)] + [((-2.2, y, top), (-1.5, y, bot)), ((.92, y, top), (1.5, y, bot)), ((3.0, y, bot), (3.25, y, bot + .3)), ((-1.0, y, .1), (-1.0, sd * 1.32, .1))]
    seg += [((x, -.92, top), (x, .92, top)) for x in (-2.2, -1.0, .2, 1.1)] + [((x, -.92, bot), (x, .92, bot)) for x in (-2.4, -1.0, .6, 2.0)] + [((-3.2, 0, top), (1.1, 0, top + .06)), ((-3.35, 0, 1.0), (-3.35, 0, -1.0)), ((3.0, -.25, -1.0), (5.3, -.25, -.85))]
    P("frame", struts(seg, .042, 10), white)
    P("fork", struts([((5.3, -.25, -.85), (5.55, -.4, -.84)), ((5.3, -.25, -.85), (5.55, -.1, -.84))], .02, 8), dark)
    P("hookpad", merge([torus((-.9, -.98, .62), (1, 0, 0), .1, .022, 20, 8)]), dark)
    lp = [(3.0, -.6, .98), (3.0, .6, .98), (3.05, -.72, -1.2)]
    P("lamp", merge([cyl((x - .22, y, z), (x, y, z), .11, 18, .5) for x, y, z in lp]), dark); P("lens", merge([cyl((x, y, z), (x + .02, y, z), .095, 20) for x, y, z in lp]), lens)
    if lamps:
        bm = s.beam("beam", "#CFEFF0", .5 * lamps)
        for x, y, z in lp[:2]:
            n = 28; a = np.arange(n) * math.tau / n; cone = lambda X, R: np.column_stack([np.full(n, X), y + R * np.cos(a), z + R * np.sin(a) - .10 * (X - x)]); P("beam", loft([cone(x + .05, .1), cone(x + 7, 1.7)], False), bm)
        s.light((3.1, 0, .9), 900 * lamps, "#E8F6F0", .1, root, "SPOT", (12, 0, -.6), 60)
    s.inner = [s.light((2.2, 0, .5), 26 * inside, "#FFC48A", .25, root), s.light((2.6, 0, -.1), 8 * inside, "#9FE0E8", .1, root)]
    pn = mesh_obj("panel", *box((2.0, -1.39, .72), (1.62, .02, .3)), s.c, white, False, root)
    cu = bpy.data.curves.new("name", "FONT"); cu.body = "JOHNSON-SEA-LINK"; cu.size, cu.align_x, cu.align_y = .185, "CENTER", "CENTER"; cu.materials.append(dark)
    t = link(bpy.data.objects.new("name", cu), s.c); t.parent = root; t.location, t.rotation_euler = (2.0, -1.405, .72), (math.pi / 2, 0, 0)
    s.warm = warm
    return root

def wreck(s, far=True):
    steel = s.mat("steel", "#5E6A66", .85, .1, noise=.5, col2="#7A5A44", scale=.7); pale = s.mat("pole", "#C9C2A8", .7, 0, noise=.1, col2="#8C8F80", scale=3); wire = s.mat("wire", "#9AA39F", .5, .6); L, B = 119, 12.2
    rows = []; n = 22
    for u in np.linspace(0, 1, 40):  # u = 0 stern .. 1 bow; deck plane at y = DECK, keel away from camera, beam is vertical (ship on its side)
        w = B / 2 * min(1, .74 + 2.2 * u) * (1 - max(0, (u - .62) / .38) ** 2.2); dep = 7.2 + 3 * max(0, u - .6); x = 9 - L * u; tip = [(DECK, B / 2 - w), (DECK, B / 2 + w)]
        a = np.linspace(math.pi / 2, -math.pi / 2, n); y = DECK + dep * np.cos(a) ** .55; z = B / 2 + w * np.sin(a) * (.35 + .65 * (1 - np.cos(a)) ** .5 if False else 1)
        rows.append(np.column_stack([np.full(n, x), y, z]))
    mesh_obj("hull", *loft(rows), s.c, steel)
    q = [box((-28, DECK - 1.4, 6.1), (22, 2.8, 7.6)), box((-52, DECK - 2.6, 6.1), (16, 5.2, 8.4)), box((-52, DECK - 6.2, 6.1), (9, 2.4, 5.4)), box((-13.5, DECK - 1.3, 6.1), (7, 2.6, 4.4)), box((-21, DECK - 3.6, 6.1), (5, 4.6, 3.4)), box((-37, DECK - 4, 6.1), (5, 7, 3.6))]
    mesh_obj("house", *merge(q), s.c, steel, False)
    mesh_obj("guns", *merge([cyl((-13.5, DECK - 2.6, 5.2), (-7.2, DECK - 3.4, 5.2), .16, 12), cyl((-13.5, DECK - 2.6, 7.0), (-7.2, DECK - 3.4, 7.0), .16, 12)]), s.c, steel)
    sg = []  # lattice platform mast, three walkways, 140 ft from the stern
    for lv in range(4):
        y0 = DECK - 3.2 * lv
        for dx, dz in ((-1.7, -1.7), (1.7, -1.7), (1.7, 1.7), (-1.7, 1.7)):
            if lv < 3: sg += [((-33.6 + dx, y0, 6.1 + dz), (-33.6 + dx, y0 - 3.2, 6.1 + dz)), ((-33.6 + dx, y0, 6.1 + dz), (-33.6 - dz, y0 - 3.2, 6.1 + dx))]
        k = 2.2
        for h in (0, .5, 1.0): sg += [((-33.6 - k, y0 - h, 6.1 - k), (-33.6 + k, y0 - h, 6.1 - k)), ((-33.6 + k, y0 - h, 6.1 - k), (-33.6 + k, y0 - h, 6.1 + k)), ((-33.6 + k, y0 - h, 6.1 + k), (-33.6 - k, y0 - h, 6.1 + k)), ((-33.6 - k, y0 - h, 6.1 + k), (-33.6 - k, y0 - h, 6.1 - k))]
    mesh_obj("mast", *struts(sg, .1, 8), s.c, steel)
    rl = []
    for z in (B - .1, .3):
        for h in (.5, 1.0): rl.append(((8, DECK - h, z * .92 + .4), (-60, DECK - h, z)))
        rl += [((x, DECK, z * (.92 if x > 0 else 1)), (x, DECK - 1, z * (.92 if x > 0 else 1))) for x in range(-60, 9, 3)]
    mesh_obj("rails", *struts(rl, .035, 6), s.c, steel)
    mesh_obj("poles", *struts([((x, DECK, 6.1), (x, DECK - 13.7, 6.1)) for x in (0, -15, -31)], .075, 12), s.c, pale)
    st = []
    for x in (0, -15, -31):
        for y in (6.1, 12.2):
            for ex, ez in ((-4, 11.6), (4, 11.6), (-4, .5), (4, .5)):
                if x == 0 and y == 12.2 and ex == -4 and ez == .5: continue  # this lowest stay is the one that holds the sub, see cable()
                st.append(((x + ex, DECK, ez), (x, DECK - y, 6.1)))
    mesh_obj("stays", *struts(st, .022, 6), s.c, wire)
    s.wire = wire
    # seabed
    n = 90; g = np.linspace(-70, 70, n); X, Y = np.meshgrid(g, g); p = np.column_stack([X.ravel(), Y.ravel(), np.zeros(n * n)]); Z = .16 * smooth_noise(p * [1, 1, 0], 4, .35) + .05 * smooth_noise(p, 8, 1.4)
    sand = s.mat("sand", "#A8A084", .95, 0, noise=.6, col2="#7F8570", scale=1.6)
    mesh_obj("bed", np.column_stack([X.ravel(), Y.ravel(), Z]), [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)], s.c, sand)

class Cable:
    """steel cable through points, re-posed each frame; sag in metres between points"""
    def __init__(s, st, name="cable", r=.03, mat=None):
        cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", r, 2; cu.materials.append(mat or st.wire)
        s.sp = cu.splines.new("POLY"); s.N = 60; s.sp.points.add(s.N - 1); link(bpy.data.objects.new(name, cu), st.c)
    def pose(s, pts, sag=0.0):
        P = np.array([list(p) for p in pts], float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, L[-1], s.N); c = np.column_stack([np.interp(t, L, P[:, i]) for i in range(3)])
        if sag:
            for i in range(len(P) - 1):
                k = (t >= L[i]) & (t <= L[i + 1]); u = (t[k] - L[i]) / max(1e-6, L[i + 1] - L[i]); c[k, 2] -= sag * 4 * u * (1 - u)
        for _ in range(14 if sag > .3 else 0): c[1:-1] = (c[:-2] + 2 * c[1:-1] + c[2:]) / 4
        s.sp.points.foreach_set("co", np.column_stack([c, np.ones(s.N)]).astype(np.float32).ravel()); s.sp.id_data.update_tag()

class Snow:
    """drifting particles round the camera"""
    def __init__(s, st, n=420, size=.009, box_=(16, 16, 12), seed=3):
        m, t = new_mat("snow"); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {0: (*lin("#BFE0DE"), 1), 1: .32}).outputs[0]})
        r = np.random.RandomState(seed); v, f = ico(2); P = (r.rand(n, 3) - .5) * box_; Z = size * (.4 + r.rand(n) ** 2 * 1.4)
        s.ob = mesh_obj("snow", *merge([(v * z + p, f) for p, z in zip(P, Z)]), st.c, m)
    def pose(s, c, f): s.ob.location = (c[0] + .006 * f, c[1], c[2] - .004 * f)
