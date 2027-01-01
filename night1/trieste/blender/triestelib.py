"""The bathyscaphe Trieste (January 1960) in deep water. EEVEE, 1 unit = 1 metre, z up. Same measurements as src/Ship.tsx: 0,0,0 = middle of the steel ball, bow to -x, camera usually at -y.
Deep(fog, k, size) underwater set from sealib with a cold rim light; Trieste(w) the ship: .root to move, .lamps(0..1) all lamps, .crack(0..1) the star in the window behind the ball; Marine(w, ...) flakes that stream past (up = the ship falls)."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
os.chdir(R)
from sealib import *
from sealib import Set as SeaSet
from rig import Act, Hold
AFT = np.array([2.25, 0, .47])      # the entrance tunnel's window: the one that cracked. It faces +x
FRONT = np.array([-.98, 0, -.52])   # the men's small window, looking forward and down


class Deep(SeaSet):
    def __init__(s, fog="#04121C", up="#0B2A3C", k=34, exposure=.2, spp=24):
        super().__init__(fog, k, up, exposure, spp); s.sc.render.resolution_x, s.sc.render.resolution_y = 1920, 1080
        s.cam = camera(s.sc, (0, -20, 0), (0, 0, 0), 40)

    def area(s, loc, target, size, watts, col, parent=None):
        o = softbox(s.sc, loc, target, size, watts, col); o.parent = parent; return o


def section(x):
    """half width, top and bottom of the hull at x"""
    e = min(1.0, (x + 9.7) / 2.7, (8.2 - x) / 1.9); w = 1.87 * (.05 + .95 * math.sin(max(0, e) * math.pi / 2) ** .8)
    lo = 1.65 + (max(0, -5.6 - x) / 4.1) * 1.1 + (max(0, x - 5.2) / 3.0) * .9
    return w, 5.4, lo


def hull_ring(x, grow=0.0, n=56):
    w, hi, lo = section(x); a = np.arange(n) * math.tau / n; c, z = np.cos(a), np.sin(a); h, m = (hi - lo) / 2 + grow, (hi + lo) / 2
    k = min(1.0, w / 1.87); p = 1.0 - .55 * (1 - k)  # the ends are flat sheets, the middle is round
    return np.column_stack([np.full(n, x), (w + grow) * np.sign(c) * np.abs(c) ** p, m + h * np.sign(z) * np.abs(z) ** p])


class Trieste:
    def __init__(s, w):
        s.w = w; s.root = link(bpy.data.objects.new("trieste", None), w.c); P = lambda n, geo, m, sm=True: mesh_obj(n, *geo, w.c, m, sm, s.root)
        white = w.mat("paint", "#E3E6E4", .42, 0, noise=.05, col2="#B7BEBD", scale=1.1); grey = w.mat("greypaint", "#9AA6AC", .45, .2, noise=.05, col2="#77848C", scale=3); black = w.mat("black", "#14181B", .5)
        steel = w.mat("steelball", "#C5CCCE", .36, .15, noise=.06, col2="#96A1A6", scale=2.4); dark = w.mat("dark", "#2A3238", .45, .4); copper = w.mat("copper", "#A8632E", .35, .7)
        P("hull", loft([hull_ring(x) for x in np.r_[np.linspace(-9.7, -6.8, 16), np.linspace(-6.2, 5.6, 22), np.linspace(6, 8.2, 14)]]), white)
        for i, x in enumerate((None, -7.0, -5.8, -4.6, -3.05, -.95, 1.05, 2.9, 4.25, 5.3, 6.25, 7.1)):
            if x is None: continue
            bow = .55 if i == 5 else 0
            rows = []
            for t in (0, .5, 1):
                r = hull_ring(x + .34 * t, .014 if -6 < x < 5 else .04); z = (r[:, 2] - 1.65) / 3.75; r[:, 0] += .16 * np.sin(np.clip(z, 0, 1) * math.pi) + bow * (np.sin(np.clip(z, 0, 1) * math.pi) ** 2 * 1.6 - .2); rows.append(r)
            P("stripe", loft(rows, False), black)
        # deck, tower, railings, propeller, air pipes, rudder
        P("deck", box((-.7, 0, 5.44), (15.2, 1.1, .1)), grey, False); P("tower", box((1.83, 0, 6.45), (1.62, 1.25, 2.1)), white, False); P("mast", merge([cyl((2.4, .2, 7.5), (2.4, .2, 7.95), .05, 10), cyl((2.4, .2, 7.95), (3.3, .2, 7.95), .04, 10), cyl((3.3, .2, 7.95), (3.3, .2, 7.6), .09, 12)]), grey)
        for txt, z, size in (("TRIESTE", 6.95, .36), ("U S NAVY", 6.55, .2)):
            cu = bpy.data.curves.new("name", "FONT"); cu.body, cu.size, cu.align_x, cu.align_y = txt, size, "CENTER", "CENTER"; cu.materials.append(black); cu.offset = .006
            t = link(bpy.data.objects.new("name", cu), w.c); t.parent = s.root; t.location, t.rotation_euler = (1.83, -.632, z), (math.pi / 2, 0, 0)
        rails = []
        for a, b in ((-9.2, -8.2), (-4.9, -3.6), (3.3, 4.8), (6.6, 7.8)):
            for y in (-.5, .5): rails += [((a, y, 5.4), (a, y, 6.05)), ((b, y, 5.4), (b, y, 6.05)), ((a, y, 6.05), (b, y, 6.05)), ((a, y, 5.75), (b, y, 5.75))]
        rails += [((-1.6, 0, 5.4), (-1.6, 0, 6.3)), ((-1.6, 0, 6.3), (-1.3, 0, 6.4)), ((-5.9, 0, 5.4), (-5.9, 0, 6.35))]; P("rails", struts(rails, .035, 8), grey)
        P("motor", merge([cyl((-6.15, 0, 6.35), (-5.6, 0, 6.35), .15, 14, 1), box((-6.22, 0, 6.65), (.05, .16, .6)), box((-6.22, 0, 6.05), (.05, .16, .6)), box((-.6, 0, 5.65), (1.0, .7, .35))]), grey)
        P("rudder", merge([box((7.35, 0, 1.75), (2.9, .06, 1.7))]), grey, False)
        # iron hoppers with their magnet coil
        for x in (-3.8, 3.75):
            a = np.arange(36) * math.tau / 36; r = lambda q, z: np.column_stack([x + q * np.cos(a), q * np.sin(a), np.full(36, z)])
            P("hopper", loft([r(.9, 1.95), r(.88, 1.6), r(.8, 1.42), r(.22, .78), r(.17, .74), r(.17, .3)]), white); P("coil", merge([torus((x, 0, z), (0, 0, 1), .2, .045, 28, 8) for z in (.68, .6, .52)]), copper)
        # the ball: forged halves, ring, straps, the men's window
        P("ball", ball((0, 0, 0), 1.08, 5), steel); P("seams", merge([torus((0, 0, 0), ax, 1.08, .03, 64, 8) for ax in ((1, 0, 0), (0, 1, 0))] + [torus((0, 0, .9), (0, 0, 1), .62, .05, 48, 8)]), grey); P("saddle", cyl((0, 0, .85), (0, 0, 1.75), .56, 32), grey)
        d = np.array([-.88, 0, -.47]); d /= np.linalg.norm(d); q = d * 1.0; P("port", merge([cyl(q, d * 1.3, .3, 36), torus(d * 1.3, d, .24, .06, 36, 10)]), grey); s.port = w.mat("port", "#FFC879", .4, 0, 6.0); P("portglass", cyl(d * 1.26, d * 1.31, .17, 28), s.port)
        # neck and foot of the entrance tunnel; the big round window looks aft
        P("neck", merge([cyl((.85, 0, .3), (1.85, 0, .47), .38, 36), cyl((1.76, 0, 2.1), (1.76, 0, .05), .40, 40, .5)]), grey); P("collar", cyl((1.95, 0, .47), (2.24, 0, .47), .43, 48), grey)
        P("flange", merge([torus(AFT, (1, 0, 0), .375, .06, 60, 12)]), dark); P("bolts", merge([cyl(AFT + [.03, .375 * math.cos(t), .375 * math.sin(t)], AFT + [.085, .375 * math.cos(t), .375 * math.sin(t)], .022, 6) for t in np.arange(16) * math.tau / 16]), grey)
        s.glow = w.mat("inwindow", "#7FC4CE", .3, 0, .5); P("inside", cyl(AFT - [.02, 0, 0], AFT, .33, 40), s.glow)
        v, f = ball((0, 0, 0), 1, 5); v = v * [.07, .33, .33] + AFT + [.01, 0, 0]; P("glass", (v, f), w.shell("glass", "#D6F4FA", .10))
        # the crack: a star of broken lines in the glass that can grow
        s.cm = w.mat("crackline", "#F4FEFF", .2, 0, 7.0); s.cr = []; rs = np.random.RandomState(8); c0 = np.array([.05, -.07]); surf = lambda u: AFT + [.02 + .07 * math.sqrt(max(0, 1 - (u @ u) / .33 ** 2)), u[0], u[1]]

        def line(p, a, L, r, wait):
            pts = [p]
            while L > 0 and np.linalg.norm(pts[-1]) < .315: a += rs.randn() * .28; h = .018 + rs.rand() * .03; pts.append(pts[-1] + h * np.array([math.cos(a), math.sin(a)])); L -= h
            if np.linalg.norm(pts[-1]) > .32: pts[-1] = pts[-1] * .318 / np.linalg.norm(pts[-1])
            cu = bpy.data.curves.new("crack", "CURVE"); cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", r, 1; cu.materials.append(s.cm); sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
            for i, u in enumerate(pts): sp.points[i].co = (*surf(np.array(u)), 1); sp.points[i].radius = 1 - .7 * i / len(pts)
            o = link(bpy.data.objects.new("crack", cu), w.c); o.parent = s.root; s.cr.append((cu, o, wait)); return pts
        for k in range(11):
            pts = line(c0, k * math.tau / 11 + rs.randn() * .14, .7, .0042, rs.rand() * .12)
            for i in range(3, len(pts) - 2, 3):
                if rs.rand() < .75: e = pts[i] - pts[i - 1]; line(pts[i], math.atan2(e[1], e[0]) + rs.choice([-1, 1]) * (.6 + rs.rand() * .5), .05 + rs.rand() * .16, .0024, .1 + .6 * i / len(pts))
        for rad in (.05, .1, .17):  # broken rings between the rays
            for k in range(7): a = rs.rand() * 6.28; line(c0 + rad * np.array([math.cos(a), math.sin(a)]), a + 1.57, .04 + rad * .5, .002, rad * 2)
        # lamps: two forward, one aft (bulbs, light, beam into the water), soft light on the ship itself
        s.bulb = w.mat("bulb", "#FFF0CC", .3, 0, 30); s.L = []; s.beams = []; bm = w.beam("lampbeam", "#FFE9BE", .30)
        for p, t in (((-2.2, -.9, 1.35), (-12, -2.6, -5)), ((-2.2, .9, 1.35), (-12, 2.6, -5)), ((3.0, .95, 1.3), (9, 3.2, -5.5))):
            p, t = np.array(p, float), np.array(t, float); d = (t - p) / np.linalg.norm(t - p); P("lamp", merge([cyl(p - d * .28, p, .13, 20, .6), cyl(p + [0, 0, .1], p + [0, 0, .5], .03, 8)]), dark); P("bulb", cyl(p, p + d * .02, .115, 20), s.bulb)
            s.L.append(w.light(p + d * .06, 1500, "#FFE6B8", .1, s.root, "SPOT", t, 58))
            n = 32; a = np.arange(n) * math.tau / n; cone = lambda X, r_: np.column_stack([np.full(n, X), r_ * np.cos(a), r_ * np.sin(a)]); o = mesh_obj("beam", *loft([cone(.05, .11), cone(9, 2.6)], False), w.c, bm, True, s.root)
            o.location = p; o.rotation_euler = Vector(d).to_track_quat("X", "Z").to_euler(); s.beams.append(o)
        s.L += [w.light((-1.2, -3.0, -.6), 150, "#FFDDA8", .3, s.root), w.light((3.9, -1.5, .9), 34, "#FFE2B4", .25, s.root)]
        s.E = [l.data.energy for l in s.L]
        s.fill = [w.area((-6, -9, 13), (0, 0, 3), 7, 900, "#8CC8E4", s.root), w.area((9, 8, 9), (1, 0, 3), 6, 900, "#5FA8CC", s.root)]; s.F = [o.data.energy for o in s.fill]

    def lamps(s, k, inside=1.0, fill=1.0):
        for l, e in zip(s.L, s.E): l.data.energy = e * k
        for o in s.beams: o.hide_render = k < .02
        for m, e in ((s.bulb, 30 * k), (s.port, 6 * inside)):
            b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Emission Strength"].default_value = e
        for o, e in zip(s.fill, s.F): o.data.energy = e * fill

    def crack(s, k):
        for cu, o, wait in s.cr:
            q = clamp((k - wait) / (1 - wait) * 1.5); o.hide_render = q <= 0; cu.bevel_factor_end = max(.001, q)


def clamp(x): return max(0.0, min(1.0, x))
def ease(f, a, b): t = clamp((f - a) / max(1e-6, b - a)); return t * t * (3 - 2 * t)


class Marine:
    """flakes in a box, streaming by. pose(z) shifts them; the box repeats, so they never run out"""
    def __init__(s, w, n=900, size=.02, dims=(44, 34, 22), at=(0, -4, 1), seed=3, glow=.7, col="#CFE6E4"):
        m, t = new_mat("marine"); d = t.n("ShaderNodeCameraData").outputs["View Distance"]; g = t.math("MULTIPLY", t.math("EXPONENT", t.math("DIVIDE", t.math("MULTIPLY", d, -1.0), w.k * .8)), glow)
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {0: (*lin(col), 1), 1: g}).outputs[0]}); s.H, s.at = dims[2], np.array(at, float)
        r = np.random.RandomState(seed); v, f = ico(2); P = (r.rand(n, 3) - .5) * dims; Z = size * (.35 + r.rand(n) ** 3 * 1.8); geo = merge([(v * z * (1, .7 + .6 * r.rand(), .7 + .6 * r.rand()) + p, f) for p, z in zip(P, Z)])
        s.ob = [mesh_obj("marine", *geo, w.c, m) for _ in range(3)]

    def pose(s, z, x=0.0):
        for i, o in enumerate(s.ob): o.location = (s.at[0] + x, s.at[1], s.at[2] + (z % s.H) + (i - 2) * s.H + s.H * .5)
