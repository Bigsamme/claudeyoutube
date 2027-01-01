"""A twin-engine wide-body of 1983 in true size (48.5 m long, 47.6 m wings), a sea of evening clouds, and a prairie airfield with a race camp. Metres, z up.
Jet(w): origin = ground under the main wheels, nose towards +x, left wing towards +y.  .fan(turns), .gear(main, nose_fold 0..1), .root to move, .lamps
Sky(w, sun): world light with a low sun.   Clouds(w): billowing cloud tops, .root moves.   Field(w): runway along x that ends at x = 0, camp behind it, .root moves"""
import json, math, os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
os.chdir(R)
from kit import *
from extras import box, merge, bloom, struts
from sealib import Set, ball, cyl, torus
from rig import Act, Hold

V3 = lambda *p: np.array(p, float)
ZC = 5.0          # height of the fuselage axis over the ground
X0 = 2.0          # main wheels lie this far behind the middle of the fuselage


def cue(scene, phrase):
    t = json.load(open("night1/gimli/src/timing.json", encoding="utf8")); c = t["cuts"][scene]; q = phrase.lower().split(); n = lambda s: "".join(k for k in s.lower() if k.isalnum() or k in "'-")
    W = [n(w["t"]) for w in t["words"]]
    return next(t["words"][i]["s"] - c for i in range(len(W)) if t["words"][i]["s"] >= c - 2 and W[i:i + len(q)] == q)


def smooth(a, b, x): u = max(0.0, min(1.0, (x - a) / (b - a))); return u * u * (3 - 2 * u)
def empty(w, name, parent=None): o = link(bpy.data.objects.new(name, None), w.c); o.parent = parent; return o


class Sky:
    """gradient, a glow round the sun, and the sun lamp itself. sun: direction towards it"""
    def __init__(s, w, sun, stops, glow="#FFC27A", power=5.0, ambient=1.0, col="#FFD2A0", disc=18):
        nt = w.sc.world.node_tree; nt.nodes.clear(); t = NT(nt); d = V3(*sun); d /= np.linalg.norm(d); s.d = d
        g = t.n("ShaderNodeTexCoord").outputs["Generated"]; z = t.n("ShaderNodeSeparateXYZ", {0: g}).outputs[2]
        r = t.n("ShaderNodeValToRGB", {0: t.math("ADD", t.math("MULTIPLY", z, .5), .5)}); e = r.color_ramp.elements
        while len(e) > 1: e.remove(e[-1])
        e[0].position, e[0].color = stops[0][0] * .5 + .5, (*lin(stops[0][1]), 1)
        for p, c in stops[1:]: q = e.new(p * .5 + .5); q.color = (*lin(c), 1)
        dot = t.math("MAXIMUM", t.n("ShaderNodeVectorMath", {0: g, 1: tuple(d)}, operation="DOT_PRODUCT").outputs["Value"], 0.0)
        k = t.math("ADD", t.math("MULTIPLY", t.math("POWER", dot, 10.0), .35), t.math("ADD", t.math("MULTIPLY", t.math("POWER", dot, 160.0), .9), t.math("MULTIPLY", t.math("POWER", dot, 9000.0), disc)))
        a = t.n("ShaderNodeBackground", {0: r.outputs[0], 1: ambient}); b = t.n("ShaderNodeBackground", {0: (*lin(glow), 1), 1: k})
        t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeAddShader", {0: a.outputs[0], 1: b.outputs[0]}).outputs[0]})
        s.lamp = w.light((0, 0, 0), power, col, kind="SUN"); s.lamp.data.angle = .012; s.lamp.rotation_euler = Vector(-d).to_track_quat("-Z", "Y").to_euler()


# ---------------------------------------------------------------------------------------------------------------- the jet
# x, half width, half height, height of the middle over the axis
FUS = [(24.35, .02, .02, -.75), (24.2, .34, .36, -.74), (23.8, .72, .76, -.70), (23.0, 1.18, 1.24, -.60), (22.0, 1.60, 1.66, -.46), (20.8, 1.97, 2.02, -.28), (19.4, 2.26, 2.36, -.12), (17.8, 2.44, 2.60, -.03), (16.0, 2.51, 2.70, 0), (6, 2.515, 2.705, 0), (-6, 2.515, 2.705, 0), (-10, 2.51, 2.68, .02),
       (-13, 2.38, 2.42, .24), (-16, 2.05, 2.02, .58), (-19, 1.52, 1.52, .98), (-21.5, .98, 1.02, 1.32), (-23.4, .5, .58, 1.55), (-24.1, .2, .26, 1.66)]
_F = np.array(FUS)[::-1]


def surf(x, a, out=0.0):
    """point on the skin: x along the fuselage, a = degrees from straight up towards the left side"""
    r, h, c = (np.interp(x, _F[:, 0], _F[:, k]) for k in (1, 2, 3)); a = math.radians(a)
    return V3(x, (r + out) * math.sin(a), ZC + c + (h + out) * math.cos(a))


def patch(c, out=.02, nu=3, nv=3):
    """a decal that follows the skin. c: four corners (x, a): bottom rear, bottom front, top front, top rear"""
    v = []
    for j in range(nv + 1):
        for i in range(nu + 1):
            u, w = i / nu, j / nv; p = (1 - w) * ((1 - u) * V3(*c[0]) + u * V3(*c[1])) + w * ((1 - u) * V3(*c[3]) + u * V3(*c[2])); v.append(surf(p[0], p[1], out))
    return np.array(v), [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]


def pane(x, a, w, h, out, n=14, pw=3.2):
    """a rounded window: w metres long, h metres high, middle at x, a"""
    r = np.interp(x, _F[:, 0], _F[:, 2]); v = [surf(x, a, out)]
    for i in range(n):
        t = i / n * math.tau; c, s = math.cos(t), math.sin(t); px, pz = (np.sign(q) * abs(q) ** (2 / pw) for q in (c, s)); v.append(surf(x + px * w / 2, a - math.degrees(pz * h / 2 / r) * (1 if a > 0 else -1), out))
    return np.array(v), [(0, i + 1, (i + 1) % n + 1) for i in range(n)]


def foil(le, chord, y, z, thick, n=13, up=False, twist=0.0):
    """closed wing section, leading edge at x = le. up: the section of the fin (y is then height)"""
    t = (1 - np.cos(np.linspace(0, math.pi, n))) / 2; th = 5 * thick * (.2969 * np.sqrt(t) - .126 * t - .3516 * t ** 2 + .2843 * t ** 3 - .1036 * t ** 4); cam = .018 * np.sin(math.pi * t) if not up else 0 * t
    top, bot = np.column_stack([le - chord * t, chord * (cam + th)]), np.column_stack([le - chord * t, chord * (cam - th)])[1:-1][::-1]; q = np.concatenate([top, bot]); q[:, 1] += twist * (q[:, 0] - le)
    return np.column_stack([q[:, 0], q[:, 1], np.full(len(q), y)]) if up else np.column_stack([q[:, 0], np.full(len(q), y), z + q[:, 1]])


class Jet:
    def __init__(s, w, heads=True, lit=2.0):
        s.w = w; m = w.mat; s.root = empty(w, "jet"); s.body = empty(w, "body", s.root); s.body.location = (X0, 0, 0)
        o = s.o = lambda name, parts, mat, smooth=True, parent=None: mesh_obj(name, *merge(parts), w.c, mat, smooth, parent or s.body)
        red, dark, grey, silver, rubber = m("jred", "#A80C12", .34), m("jdark", "#14181D", .3), m("jgrey", "#A9B0B6", .38, .25, noise=.02, col2="#9BA3AA", scale=.8), m("jsilver", "#D5D9DC", .16, 1.0), m("jrubber", "#17181A", .8)
        s.red, s.dark, s.grey = red, dark, grey; seam = m("jseam", "#7F868C", .5)
        for q in (red,): next(n for n in q.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Coat Weight"].default_value = .6
        # skin: white above, a red line under the windows, bare metal belly
        xs = np.concatenate([np.linspace(24.35, 16, 30), np.linspace(15, -10, 14), np.linspace(-11, -24.1, 22)]); n = 56
        ob = o("fus", [loft([np.array([surf(x, 360 * j / n) for j in range(n)]) for x in xs])], s.skin())
        o("stripe", [patch([(xa, sg * 101), (xb, sg * 101), (xb, sg * 91), (xa, sg * 91)], .012, 2, 3) for sg in (1, -1) for xa, xb in zip(np.linspace(-20, 21.4, 50)[:-1], np.linspace(-20, 21.4, 50)[1:])], red)
        o("seams", [patch([(x, a), (x + .035, a), (x + .035, a + 15), (x, a + 15)], .008, 1, 3) for x in (19.2, 14.2, 8.5, 2.4, -3.2, -9.4, -14.2, -18) for a in range(-180, 180, 15)], seam, False)
        # windows with heads behind them, doors, the glass of the cockpit
        win, head = [], []; rs = np.random.RandomState(3); doors = (17.4, 1.2, -14.0)
        for x in np.arange(-12.6, 16.3, .62):
            if min(abs(x - d) for d in doors) < .75: continue
            for sg in (1, -1):
                win.append(pane(x, sg * 76, .27, .4, .02));
                if heads and rs.rand() < .62: head.append(pane(x + rs.uniform(-.05, .05), sg * 79.5, .17, .22, .028, 10, 2.0))
        s.win = m("jwin", "#FFC777", .2, emit=lit); o("win", win, s.win)
        if head: o("heads", head, m("jhead", "#2A1B14", .8))
        o("frames", [pane(x, sg * 76, .36, .5, .012) for sg in (1, -1) for x in np.arange(-12.6, 16.3, .62) if min(abs(x - d) for d in doors) >= .75], seam)
        for sg in (1, -1):
            for d in doors:
                L = [((d - .55, 100), (d + .55, 100)), ((d - .55, 57), (d + .55, 57)), ((d - .55, 100), (d - .55, 57)), ((d + .55, 100), (d + .55, 57))]
                o("door", [struts([(surf(p[0], sg * (p[1] + (q[1] - p[1]) * k / 5), .01), surf(q[0] if p[0] != q[0] else p[0], sg * (p[1] + (q[1] - p[1]) * (k + 1) / 5), .01)) for k in range(5)], .02, 5) if p[0] == q[0] else struts([(surf(p[0], sg * p[1], .01), surf(q[0], sg * q[1], .01))], .02, 5) for p, q in L], seam)
        glass = m("jglass", "#0C1116", .06); gl = []
        for sg in (1, -1): gl += [patch([(22.28, sg * 47), (22.55, sg * 3), (21.62, sg * 3), (21.32, sg * 36)], .02, 6, 4), patch([(21.35, sg * 66), (22.2, sg * 51), (21.27, sg * 39), (20.72, sg * 50)], .02, 4, 4), patch([(20.35, sg * 70), (21.22, sg * 67.5), (20.6, sg * 52), (20.2, sg * 56)], .02, 4, 4)]
        o("cockpit", gl, glass)
        # wings, tail
        W = []
        for sg in (1, -1): W.append(loft([foil(7.6, 12.8, sg * 1.6, ZC - 1.75, .13, twist=.05), foil(6.0, 10.9, sg * 2.7, ZC - 1.62, .125, twist=.045), foil(2.2, 7.1, sg * 8.0, ZC - 1.02, .11, twist=.03), foil(-3.1, 4.55, sg * 16.2, ZC - .1, .10, twist=.01), foil(-7.8, 2.35, sg * 23.4, ZC + .82, .09), foil(-8.6, 1.3, sg * 23.8, ZC + .88, .07)]))
        o("wing", W, grey); T = []
        for sg in (1, -1): T.append(loft([foil(-16.6, 6.0, sg * .4, ZC + 1.05, .1), foil(-21.6, 2.1, sg * 9.0, ZC + 1.95, .09), foil(-22.0, 1.5, sg * 9.3, ZC + 1.98, .07)]))
        o("tail", T, grey); o("fin", [loft([foil(-11.2, 11.2, ZC + 2.0, 0, .05, up=True), foil(-14.2, 8.6, ZC + 3.4, 0, .1, up=True), foil(-20.8, 3.6, ZC + 10.7, 0, .09, up=True), foil(-21.3, 2.8, ZC + 10.95, 0, .07, up=True)])], red)
        o("lip", [loft([foil(x0 + .03, .5, sg * y, z, .16, 9, twist=tw) for x0, y, z, tw in ((5.6, 3.3, ZC - 1.55, .04), (2.2, 8.0, ZC - 1.02, .03), (-3.1, 16.2, ZC - .1, .01), (-7.75, 23.3, ZC + .81, 0))]) for sg in (1, -1)], silver)
        o("belly", [loft([np.column_stack([np.full(24, x), 2.3 * k * np.cos(np.arange(24) * TAU / 24), ZC - 2.0 + 1.15 * k * np.sin(np.arange(24) * TAU / 24)]) for x, k in ((9.5, .1), (8, .72), (5, 1), (-4, 1), (-7.5, .7), (-9.5, .1))])], grey)
        # engines
        s.fans = []; s.eng = {}
        for sg in (1, -1):
            c = V3(3.9, sg * 7.9, ZC - 2.75); s.eng[sg] = c; q = lambda prof: s.tube(prof, c)
            o("cowl", [q([(1.12, 2.75), (1.23, 2.95), (1.36, 2.85), (1.47, 2.3), (1.52, 1.2), (1.5, -.3), (1.36, -1.7), (1.2, -2.3), (1.17, -2.28), (1.2, -1.0), (1.2, 1.2), (1.13, 2.4)])], s.cowlmat())
            o("ring", [q([(1.105, 2.6), (1.13, 2.83), (1.22, 3.0), (1.34, 2.9), (1.42, 2.62), (1.36, 2.63), (1.24, 2.8), (1.16, 2.6)])], silver)
            o("core", [q([(.05, 1.0), (.8, 1.0), (.86, -1.6), (.62, -3.5), (.55, -3.5), (.3, -3.6), (.05, -4.6)])], silver); o("back", [q([(.02, .9), (1.2, .9), (1.2, .7), (.02, .7)])], dark)
            o("pylon", [loft([foil(4.9, 7.6, ZC - 1.05, 0, .055, up=True) + V3(0, 0, 0), foil(6.0, 7.4, ZC - 1.45, 0, .06, up=True)])], grey).location = (0, sg * 7.9, 0)
            fan = empty(w, "fan", s.body); fan.location = tuple(c + V3(1.72, 0, 0)); s.fans.append(fan); B = []
            for i in range(34):
                a = i / 34 * TAU; e, t_ = V3(0, math.cos(a), math.sin(a)), V3(0, -math.sin(a), math.cos(a)); v = []
                for r, ch, tw in ((.3, .2, .5), (.7, .26, .85), (1.17, .3, 1.12)): d = V3(math.cos(tw), 0, 0) + t_ * math.sin(tw); v += [e * r - d * ch / 2 + t_ * .0, e * r + d * ch / 2]
                B.append((np.array(v), [(0, 1, 3, 2), (2, 3, 5, 4)]))
            o("blades", B, m("jblade", "#8F989F", .25, .85), False, fan)
            p = np.linspace(0, 1, 9); v, f, _ = revolve([(1e-3, .5)] + [(.36 * math.sin(x * math.pi / 2), .5 - .55 * (1 - math.cos(x * math.pi / 2))) for x in p[1:]] + [(1e-3, -.1)], n=32); v = v[:, [2, 0, 1]]; o("spin", [(v, f)], dark, True, fan)
            sw = [V3(.51 - .55 * (1 - math.cos(u * math.pi / 2)) + .015, .37 * math.sin(u * math.pi / 2) * math.cos(u * 5), .37 * math.sin(u * math.pi / 2) * math.sin(u * 5)) for u in np.linspace(.1, .95, 18)]; o("swirl", [struts(list(zip(sw[:-1], sw[1:])), .035, 6)], m("jwhite", "#F4F4F0", .4, emit=.2), True, fan)
        # wheels
        s.main, s.nose = empty(w, "main", s.body), empty(w, "nosegear", s.body); s.main.location = (-X0, 0, 0); s.nose.location = (17.7, 0, 2.7); tyre = []; hub = []; leg = []
        for sg in (1, -1):
            for dx in (.73, -.73):
                for dy in (.42, -.42): c = V3(dx, sg * 4.65 + dy, .58); tyre.append(torus(c, (0, 1, 0), .40, .19, 32, 12)); hub.append(cyl(c - (0, .14, 0), c + (0, .14, 0), .27, 20))
            leg += [cyl((0, sg * 4.65, .58), (0, sg * 4.3, 3.7), .19, 16), cyl((-.8, sg * 4.65, .6), (.8, sg * 4.65, .6), .11, 12), cyl((0, sg * 4.6, 1.9), (0, sg * 2.6, 3.3), .09, 12)]
        o("tyres", tyre, rubber, True, s.main); o("hubs", hub, silver, True, s.main); o("legs", leg, grey, True, s.main)
        o("nt", [torus((0, sg * .3, -2.25), (0, 1, 0), .32, .15, 28, 12) for sg in (1, -1)], rubber, True, s.nose); o("nl", [cyl((0, 0, -2.25), (0, 0, .3), .11, 14), cyl((0, -.35, -2.25), (0, .35, -2.25), .07, 10), cyl((.0, 0, -.9), (1.2, 0, .2), .06, 10)], grey, True, s.nose)
        o("ndoor", [box((17.7, sg * .55, 2.05), (2.0, .05, .75)) for sg in (1, -1)], grey, False)

    def tube(s, prof, c):
        v, f, _ = revolve(prof, n=72); return v[:, [2, 0, 1]] + c, f

    def skin(s):
        """paint by height: white, bare metal under it; faint panels and grime"""
        w = s.w; m = w.mat("jskin", "#F3F3EF", .24, 0, noise=.012, col2="#E9EAE7", scale=.7); t = NT.__new__(NT); t.t = m.node_tree; b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); old = b.inputs["Base Color"].links[0].from_socket
        z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Object"]}).outputs[2]; low = t.math("LESS_THAN", z, ZC - .52)
        mx = t.n("ShaderNodeMix", None, data_type="RGBA"); mx.inputs[0].default_value = 0; m.node_tree.links.new(low, mx.inputs[0]); m.node_tree.links.new(old, mx.inputs[6]); mx.inputs[7].default_value = (*lin("#AEB5BA"), 1); m.node_tree.links.new(mx.outputs[2], b.inputs["Base Color"]); m.node_tree.links.new(t.math("MULTIPLY", low, .7), b.inputs["Metallic"])
        b.inputs["Coat Weight"].default_value = .5; b.inputs["Coat Roughness"].default_value = .08; return m

    def cowlmat(s): m = s.w.mat("jcowl", "#E9EAE8", .28, 0, noise=.01, col2="#DDDFDE", scale=1); return m
    def fan(s, a):
        for q in s.fans: q.rotation_euler = (a, 0, 0)
    def fold(s, k, down=.82):
        """the nose wheel: 0 hangs down unlocked, 1 pushed back into its well"""
        s.nose.rotation_euler = (0, math.radians(-14 - 74 * k), 0)


# ---------------------------------------------------------------------------------------------------------------- clouds
def worley(x, y, size, seed):
    """height 0..1 of round puffs of this size"""
    gx, gy = x / size, y / size; ix, iy = np.floor(gx).astype(int), np.floor(gy).astype(int); best = np.zeros_like(x)
    def h(a, b, k): q = np.sin(a * 127.1 + b * 311.7 + seed * 17.3 + k * 74.7) * 43758.5453; return q - np.floor(q)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            a, b = ix + dx, iy + dy; d = np.hypot(gx - a - h(a, b, 0), gy - b - h(a, b, 1)); best = np.maximum(best, np.sqrt(np.clip(1 - (d / (.62 + .45 * h(a, b, 2))) ** 2, 0, 1)) * (.45 + .55 * h(a, b, 3)))
    return best


class Clouds:
    def __init__(s, w, z=-150, half=2600, n=900, lit="#FFF1E2", shade="#8C93B8"):
        u = np.linspace(-1, 1, n); g = np.sign(u) * (abs(u) * .42 + .58 * abs(u) ** 3) * half; X, Y = np.meshgrid(g, g); big = smooth_noise2(X, Y); H = 120 * big + 95 * worley(X, Y, 330, 1) * (.4 + big) + 46 * worley(X, Y, 120, 2) * (.5 + big) + 17 * worley(X, Y, 45, 3) + 6 * worley(X, Y, 17, 4)
        v = np.column_stack([X.ravel(), Y.ravel(), H.ravel() - 180]); f = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)]
        m, t = new_mat("cloud"); lw = t.n("ShaderNodeBsdfDiffuse", {0: (*lin(lit), 1)}).outputs[0]; tr = t.n("ShaderNodeBsdfTranslucent", {0: (*lin("#FFD9BE"), 1)}).outputs[0]; em = t.n("ShaderNodeEmission", {0: (*lin(shade), 1), 1: .12}).outputs[0]
        sh = t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeMixShader", {0: .3, 1: lw, 2: tr}).outputs[0], 1: em}).outputs[0]
        d = t.n("ShaderNodeCameraData").outputs["View Distance"]; fac = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", d, w.k), 1.5), -1.0))); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: fac, 1: sh, 2: t.n("ShaderNodeEmission", {0: (*w.fog, 1), 1: 1.0}).outputs[0]}).outputs[0]})
        s.root = mesh_obj("clouds", v, f, w.c, m, True); s.root.location = (0, 0, z)


def smooth_noise2(X, Y):
    q = sum(np.sin(X * a + Y * b + c) for a, b, c in ((.0031, .0012, 0), (-.0013, .0037, 1.3), (.0052, -.0041, 2.2), (.0071, .0063, 4.1), (-.0022, -.0018, 5))) / 5; return np.clip(q * 1.1 + .45, 0, 1)


# ---------------------------------------------------------------------------------------------------------------- people, bikes, camp
def limb(a, b, r0, r1, n=14):
    """a capsule that gets thinner"""
    a, b = V3(*a), V3(*b); d = b - a; L = np.linalg.norm(d); d /= L; e1 = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1); g = np.arange(n) * TAU / n; c = np.outer(np.cos(g), e1) + np.outer(np.sin(g), e2)
    return [loft([a - d * r0 * math.cos(x) + c * max(r0 * math.sin(x), .002) for x in np.linspace(.05, math.pi / 2, 5)] + [b + d * r1 * math.sin(x) + c * max(r1 * math.cos(x), .002) for x in np.linspace(0, math.pi / 2 - .05, 5)])]


def human(P, at, turn, shirt, pants, h=1.75, arms=(20, 20), seated=False, step=0.0, hair="hair"):
    """adds a person to P {material: parts}. turn: degrees, 0 looks towards +x. arms: degrees lifted forward. step: walking, -1..1"""
    k = h / 1.75; c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); T = lambda p: V3(at[0] + k * (p[0] * c - p[1] * s), at[1] + k * (p[0] * s + p[1] * c), at[2] + k * p[2]); add = lambda m, *q: P.setdefault(m, []).extend(q)
    L = lambda a, b, r0, r1: limb(T(a), T(b), r0 * k, r1 * k); hip = .92 if not seated else .5
    for sg in (1, -1):
        if seated: add(pants, *L((0, .1 * sg, .5), (.42, .13 * sg, .5), .085, .07), *L((.42, .13 * sg, .5), (.45, .13 * sg, .08), .065, .05))
        else: x = .22 * step * sg; add(pants, *L((0, .1 * sg, .9), (x * .6 + .04, .11 * sg, .48), .09, .065), *L((x * .6 + .04, .11 * sg, .48), (x, .11 * sg, .08), .06, .05)); add("shoe", ball(T((x + .05, .11 * sg, .05)), .075 * k, 2))
        a = math.radians(arms[(1 - sg) // 2]); e = (.26 * math.sin(a), .24 * sg, hip + .48 - .26 * math.cos(a)); ha = (e[0] + .25 * math.sin(a + .5), .22 * sg, e[2] - .25 * math.cos(a + .5)); add(shirt, *L((0, .19 * sg, hip + .48), e, .06, .05)); add("flesh", *L(e, ha, .042, .036))
    add(shirt, *L((0, .07, hip + .02), (0, .1, hip + .46), .125, .11), *L((0, -.07, hip + .02), (0, -.1, hip + .46), .125, .11)); add("flesh", *L((0, 0, hip + .52), (.01, 0, hip + .62), .05, .05), ball(T((.02, 0, hip + .73)), .108 * k, 3)); add(hair, ball(T((-.02, 0, hip + .77)), .112 * k, 3))


class Kid:
    """a child on a bicycle, riding towards +x of its own root; .ride(phase)"""
    def __init__(s, w, mats, shirt, size=.86, parent=None):
        s.root = empty(w, "kid", parent); s.k = size; s.spin = []; f = V3; o = lambda n, p, m, par=None: mesh_obj(n, *merge(p), w.c, m, True, par or s.root); s.root.scale = (size,) * 3
        for x in (.52, -.5):
            e = empty(w, "wheel", s.root); e.location = (x, 0, .33); s.spin.append(e); o("ty", [torus((0, 0, 0), (0, 1, 0), .31, .026, 32, 8)], mats["shoe"], e); o("sp", [struts([((0, 0, 0), (.3 * math.cos(a), 0, .3 * math.sin(a))) for a in np.arange(12) * TAU / 12], .006, 4)], mats["steel"], e)
        A, B, C, D = (-.12, 0, .3), (-.2, 0, .78), (.36, 0, .8), (.52, 0, .33); o("frame", [struts([(A, B), (B, C), (A, C), (A, (-.5, 0, .33)), (B, (-.5, 0, .33)), (C, D), (C, (.33, 0, 1.0)), ((.33, -.27, 1.02), (.33, .27, 1.02))], .021, 8), box((-.22, 0, .86), (.26, .14, .06))], mats["red"])
        P = {}; add = lambda m, *q: P.setdefault(m, []).extend(q); add(shirt, *limb((-.2, .06, .95), (.0, .09, 1.36), .11, .1), *limb((-.2, -.06, .95), (.0, -.09, 1.36), .11, .1)); add("flesh", *limb((.03, 0, 1.42), (.07, 0, 1.5), .045, .045), ball((.1, 0, 1.62), .115, 3), ball((.215, 0, 1.605), .02, 2)); add("hair", ball((.055, 0, 1.665), .12, 3)); add("shoe", *[ball((.2, sg * .042, 1.635), .0155, 2) for sg in (1, -1)], *[ball((.2 - abs(j) * .004, j * .011, 1.565 + abs(j) * .0035), .007, 1) for j in range(-3, 4)])
        for sg in (1, -1): add(shirt, *limb((0, .16 * sg, 1.36), (.16, .22 * sg, 1.2), .055, .045)); add("flesh", *limb((.16, .22 * sg, 1.2), (.33, .24 * sg, 1.05), .04, .034))
        for m, q in P.items(): o("b" + m, q, mats[m])
        s.legs = {sg: (o("th", limb((0, 0, 0), (1, 0, 0), .085, .065), mats["jeans"]), o("sh", limb((0, 0, 0), (1, 0, 0), .06, .045), mats["flesh"])) for sg in (1, -1)}; s.base = {q.name: np.array([v.co[:] for v in q.data.vertices]) for p in s.legs.values() for q in p}; s.ride(0)
    def ride(s, ph):
        for e in s.spin: e.rotation_euler = (0, ph * 1.6, 0)
        for sg, (th, sh) in s.legs.items():
            a = ph + (0 if sg > 0 else math.pi); hip, foot = V3(-.18, .1 * sg, .92), V3(-.12 + .16 * math.cos(-a), .13 * sg, .3 + .16 * math.sin(-a) + .04); d = foot - hip; L = np.linalg.norm(d); l1 = .36; l2 = .36; h = math.sqrt(max(1e-4, l1 * l1 - min(L / 2, l1 * .999) ** 2)); n = V3(-d[2], 0, d[0]); n /= np.linalg.norm(n); n = n if n[0] > 0 else -n; knee = hip + d / 2 + n * h
            for ob, p, q in ((th, hip, knee), (sh, knee, foot)):
                u = q - p; l = np.linalg.norm(u); u /= l; v1 = np.cross(u, (0, 1, 0)); v1 /= np.linalg.norm(v1); v2 = np.cross(u, v1); b = s.base[ob.name]; ob.data.vertices.foreach_set("co", (p + b[:, :1] * l * u + b[:, 1:2] * v2 + b[:, 2:] * v1).ravel()); ob.data.update()


class Field:
    """runway along x from -2200 to 0, 45 m wide, race strip on its last part, camp behind and beside its end"""
    def __init__(s, w, camp=True):
        s.w = w; m = w.mat; s.root = empty(w, "field"); s.rs = rs = np.random.RandomState(11); o = s.o = lambda n, p, mt, sm=False, par=None: mesh_obj(n, *merge(p), w.c, mt, sm, par or s.root)
        cols = dict(flesh="#B9805E", hair="#3B2616", shoe="#1B1B1D", jeans="#33507A", tan="#8E7A5A", red="#C8281E", blue="#2466B0", yellow="#EDB423", white="#E8E6DE", green="#3F7D47", orange="#E0701E", steel="#9AA2A8"); s.mats = {k: m("f_" + k, c, .7 if k != "steel" else .3, .8 if k == "steel" else 0) for k, c in cols.items()}; M = s.mats
        grass = m("grass", "#8C8A45", .95, noise=.6, col2="#5F7434", scale=.035); conc = m("conc", "#A8A196", .85, noise=.25, col2="#8D877D", scale=.22); joint = m("joint", "#5E594F", .9); mark = m("mark", "#E9E6DA", .8); skid = m("skid", "#3A3733", .85)
        v, f = box((-1100, 0, -.6), (9000, 9000, 1)); o("ground", [(v, f)], grass)
        o("runway", [box((-1100, 0, -.09), (2200, 45, .2))], conc); o("apron", [box((-160, 44, -.12), (150, 40, .2))], conc)
        o("joints", [box((x, 0, .012), (.12, 45, .004)) for x in np.arange(-2200, 0, 7.5)] + [box((-1100, y, .012), (2200, .1, .004)) for y in (-15, -7.5, 7.5, 15)], joint)
        o("marks", [box((x, 0, .02), (30, .9, .004)) for x in np.arange(-2050, -330, 50)] + [box((-2170, y, .02), (30, 1.8, .004)) for y in (-18, -14, -10, -6, 6, 10, 14, 18)] + [box((-1880, y, .02), (45, 6, .004)) for y in (-9, 9)] + [box((-1100, y, .02), (2190, .5, .004)) for y in (-21.8, 21.8)] + [box((x, 0, .02), (.8, 40, .004)) for x in (-118,)], mark)
        o("skids", [box((-330 + 8 * i + rs.uniform(-9, 9), y0 + rs.uniform(-.4, .4), .016), (rs.uniform(14, 46), .34, .004)) for i in range(26) for y0 in (-9, -7.4, 6.8, 8.5)] + [box((-1850 + 23 * i, y0, .016), (26, .5, .004)) for i in range(9) for y0 in (-4.7, -3.9, 3.9, 4.7)], skid)
        # the barrier of the drag strip: posts and two rails, only on the last 95 m
        o("rail", [box((-84, 0, z), (66, .09, .3)) for z in (.62,)] + [box((x, 0, .4), (.12, .14, .8)) for x in np.arange(-116, -50, 3)], M["steel"]); o("rail2", [box((x, .052, .62), (2.2, .02, .3)) for x in np.arange(-115, -52, 6)] + [box((x, -.052, .62), (2.2, .02, .3)) for x in np.arange(-115, -52, 6)], M["red"])
        # grass tufts near the camp, trees on the horizon
        T = []
        for i in range(9000):
            x, y = rs.uniform(-150, 62), rs.uniform(-70, 85)
            if abs(y) < 23.5 and x < 1: continue
            if 24 < y < 65 and -236 < x < -84: continue
            h = rs.uniform(.08, .24); a = rs.rand() * TAU; q = V3(x, y, -.1); d = V3(math.cos(a), math.sin(a), 0) * .06
            for g in (0, 1.05, 2.1): e = V3(math.cos(a + g), math.sin(a + g), 0) * .045; T.append((np.array([q - e, q + e, q + e * .6 + d * .8 + (0, 0, h), q - e * .5 + d + (0, 0, h * 1.1)]), [(0, 1, 2, 3)]))
        o("tufts", T, m("tuft", "#8E8A48", .95, noise=.1, col2="#66763A", scale=.5)); K = []
        for i in range(620):
            a = i / 620 * TAU; r = rs.uniform(1150, 1700); h = rs.uniform(9, 17); c = V3(-700 + 1.5 * r * math.cos(a), r * math.sin(a), 0); K += [(ico(1)[0] * (rs.uniform(8, 17), rs.uniform(8, 17), h * .6) + c + (0, 0, h * .55), ico(1)[1])]
        o("trees", K, m("trees", "#39492A", .95, noise=.1, col2="#2C3D22", scale=.1), True)
        o("hangar", [box((-420, 190, 7), (60, 45, 14)), box((-520, 200, 6), (46, 40, 12))], m("hangar", "#B9B4A6", .7)); o("hroof", [loft([np.array([(x, 190 + 24 * math.cos(a), 13.5 + 8 * math.sin(a)) for a in np.linspace(0, math.pi, 12)]) for x in (-451, -389)])], m("hroof", "#7C4B3C", .7), True)
        if camp: s.camp()

    def tent(s, x, y, turn, col, k=1.0, dome=False):
        c, q = math.cos(math.radians(turn)), math.sin(math.radians(turn)); T = lambda v: np.array([(x + k * (a * c - b * q), y + k * (a * q + b * c), k * z - .08) for a, b, z in v])
        if dome: a = np.linspace(0, math.pi / 2, 7); s.o("dome", [(T(np.concatenate([[(1.5 * math.cos(u) * math.cos(j / 6 * TAU / 1), 1.5 * math.cos(u) * math.sin(j / 6 * TAU), 1.35 * math.sin(u)) for j in range(6)] for u in a])), [(i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j) for i in range(6) for j in range(6)])], s.mats[col]); return
        L, W, H = 1.7, 1.3, 1.75; v = T([(-L, -W, 0), (-L, W, 0), (-L, 0, H), (L, -W, 0), (L, W, 0), (L, 0, H), (L + 1.1, -W - .25, .02), (L + 1.1, W + .25, .02)]); s.o("tent", [(v, [(0, 3, 5, 2), (1, 2, 5, 4), (0, 2, 1)])], s.mats[col]); s.o("flap", [(T([(L - .02, -W, 0), (L - .02, W, 0), (L - .02, 0, H)]), [(0, 1, 2)])], s.mats["shoe"]); s.o("trim", [struts([(T([(L, -W, 0)])[0], T([(L, 0, H)])[0]), (T([(L, W, 0)])[0], T([(L, 0, H)])[0]), (T([(-L, 0, H)])[0], T([(L, 0, H)])[0]), (T([(L, 0, H)])[0], T([(L + 1.8, 0, 0)])[0])], .025, 5)], s.mats["white"])

    def van(s, x, y, turn, stripe, L=5.2):
        c, q = math.cos(math.radians(turn)), math.sin(math.radians(turn)); T = lambda p: (np.array([(x + a * c - b * q, y + a * q + b * c, z) for a, b, z in p[0]]), p[1]); W = 2.1
        sec = [(-1, .5), (-1.02, 1.2), (-1, 2.2), (-.85, 2.6), (-.4, 2.72), (.4, 2.72), (.85, 2.6), (1, 2.2), (1.02, 1.2), (1, .5)]; s.o("van", [T(loft([np.array([(u, a * W / 2 * k, .5 + (z - .5) * (1 - (1 - k) * .5)) for a, z in sec]) for u, k in ((-L / 2, .86), (-L / 2 + .25, 1), (L / 2 - .25, 1), (L / 2, .86))]))], s.mats["white"], False)
        s.o("vs", [T(box((0, sg * (W / 2 + .015), 1.15), (L - .4, .03, .22))) for sg in (1, -1)], s.mats[stripe]); s.o("vw", [T(box((u, sg * (W / 2 + .01), 1.85), (1.0, .05, .6))) for u in (-1.5, 1.3) for sg in (1, -1)] + [T(box((L / 2, 0, 1.9), (.12, 1.3, .6)))], s.w.mat("vglass", "#FFD79A", .15, emit=.7)); s.o("vt", [T(torus((u, sg * .98, .33), (0, 1, 0), .24, .1, 20, 8)) for u in (-.3, .35) for sg in (1, -1)], s.mats["shoe"], True)

    def car(s, x, y, turn, col, num=0):
        """a low open sports racer"""
        c, q = math.cos(math.radians(turn)), math.sin(math.radians(turn)); T = lambda p: (np.array([(x + a * c - b * q, y + a * q + b * c, z) for a, b, z in p[0]]), p[1])
        st = [(-2.0, .7, .35, .62), (-1.7, .86, .22, .78), (-.9, .9, .2, .80), (-.45, .88, .2, .70), (.35, .86, .2, .64), (.9, .88, .2, .66), (1.6, .82, .2, .52), (2.05, .6, .24, .36)]; a = np.linspace(0, TAU, 20, endpoint=False); s.o("car", [T(loft([np.column_stack([np.full(20, u), wd * np.sign(np.cos(a)) * abs(np.cos(a)) ** .5, (lo + hi) / 2 + (hi - lo) / 2 * np.sign(np.sin(a)) * abs(np.sin(a)) ** .6]) for u, wd, lo, hi in st]))], s.mats[col], True)
        s.o("cw", [T(torus((u, sg * .84, .31), (0, 1, 0), .2, .115, 22, 10)) for u in (-1.25, 1.2) for sg in (1, -1)], s.mats["shoe"], True); s.o("ch", [T(cyl((u, sg * .74, .31), (u, sg * .93, .31), .13, 14)) for u in (-1.25, 1.2) for sg in (1, -1)], s.mats["steel"], True)
        s.o("disc", [T(cyl((.9, 0, .6), (.9, 0, .675), .34, 22)), T(cyl((-.5, .885, .5), (-.5, .905, .5), .2, 20)), T(cyl((-.5, -.905, .5), (-.5, -.885, .5), .2, 20))], s.mats["white"], False); s.o("seat", [T(box((-.25, 0, .68), (.7, .75, .1)))], s.mats["shoe"]); s.o("hoop", [T(struts([((-.62, -.3, .7), (-.62, -.25, 1.08)), ((-.62, -.25, 1.08), (-.62, .25, 1.08)), ((-.62, .25, 1.08), (-.62, .3, .7))], .03, 8))], s.mats["steel"], True)
        s.o("wing", [T(box((-1.95, 0, .98), (.42, 1.6, .05))), T(box((-1.9, .5, .85), (.2, .05, .28))), T(box((-1.9, -.5, .85), (.2, .05, .28)))], s.mats[col])

    def camp(s):
        P = {}; H = lambda *a, **k: human(P, *a, **k)
        for x, y, t, c, d in ((9, 31, 200, "orange", 0), (15, 38.5, 185, "blue", 1), (12, 22, 190, "yellow", 0), (20, 27, 175, "green", 0), (10, 9, 180, "red", 1), (14, -1, 178, "blue", 0), (11, -10, 185, "orange", 1), (17, -18, 170, "yellow", 0), (24, 14, 180, "orange", 0), (27, -8, 180, "green", 1), (22, 46, 200, "red", 1), (31, 34, 190, "yellow", 1)): s.tent(x, y, t, c, 1.25 if not d else 1.2, bool(d))
        for x, y, t, c, d in ((-14, 31, 190, "green", 0), (-27, 28.5, 175, "yellow", 1), (-38, 33, 185, "red", 0), (-51, 29, 178, "orange", 1), (-60, 34.5, 190, "blue", 0), (-22, 38, 180, "blue", 0)): s.tent(x, y, t, c, 1.25, bool(d))
        for x, y, t, c, p in ((-19, 27, 200, "red", "tan"), (-20.2, 27.6, 340, "white", "jeans"), (-33, 28, 250, "blue", "tan"), (-34, 27.2, 60, "orange", "jeans"), (-45.5, 28.5, 270, "white", "jeans"), (-46.6, 28.2, 300, "green", "tan"), (-56, 28, 230, "yellow", "jeans"), (-7, 28, 160, "red", "jeans"), (-8.2, 27.4, 20, "blue", "tan")): H((x, y, 0), t, c, p, s.rs.uniform(1.2, 1.8), (s.rs.uniform(0, 60), s.rs.uniform(0, 40)))
        for x, y, t, c in ((27, 21, 95, "orange"), (30, 4, 88, "blue"), (26, 39, 100, "red"), (29, -17, 84, "green"), (38, 28, 92, "blue"), (39, 12, 90, "red")): s.van(x, y, t, c)
        for x, y, t, c in ((-88, 13.5, 180, "red"), (-94, 17.5, 176, "yellow"), (-101, 13.5, 180, "blue"), (-108, 17.5, 184, "white"), (-84, -14, 180, "green"), (-98, -14, 180, "orange")): s.car(x, y, t, c)
        # a grill with smoke-free embers, table, folding chairs
        g = (5.2, 27.2); s.o("grill", [cyl((*g, .72), (*g, .92), .34, 24, .5), cyl((g[0] + .2, g[1], 0), (g[0], g[1], .7), .02, 8), cyl((g[0] - .16, g[1] + .16, 0), (g[0], g[1], .7), .02, 8), cyl((g[0] - .16, g[1] - .16, 0), (g[0], g[1], .7), .02, 8)], s.mats["shoe"], True); s.o("coal", [cyl((*g, .915), (*g, .945), .29, 24)], s.w.mat("coal", "#FF7A22", .8, emit=5))
        s.o("table", [box((6.4, 24.6, .74), (.9, 1.9, .05))] + [cyl((6.4 + a, 24.6 + b, 0), (6.4 + a, 24.6 + b, .74), .025, 8) for a in (-.4, .4) for b in (-.85, .85)], s.mats["white"]); s.o("cool", [box((6.3, 25.1, .92), (.4, .6, .32))], s.mats["blue"])
        H((4.7, 28.0, 0), -60, "white", "jeans", arms=(70, 25)); H((5.9, 28.1, 0), 235, "red", "tan", 1.65, (30, 55)); H((5.6, 26.1, 0), 100, "yellow", "jeans", 1.15, (15, 60)); H((7.6, 24.4, 0), 180, "blue", "tan", 1.62, (55, 50)); H((4.2, 25.6, 0), 70, "green", "jeans", 1.3, (60, 10))
        for x, y, t, c in ((6.0, 21.2, 205, "orange"), (6.3, 19.8, 175, "blue")): H((x, y, 0), t, c, "tan", 1.7, (45, 45), True); s.o("chair", [box((x + .02, y, .43), (.5, .5, .05)), box((x + .28, y, .7), (.05, .5, .55))] + [cyl((x + a, y + b, 0), (x + a, y + b, .43), .02, 6) for a in (-.2, .24) for b in (-.22, .22)], s.mats["red"])
        for x, y, t, c, p in ((-86, 15.4, 200, "white", "jeans"), (-92, 15.7, 160, "red", "tan"), (-99, 15.6, 20, "blue", "white"), (-90, -11.8, 90, "yellow", "jeans"), (8, 5, 180, "blue", "jeans"), (8.4, 6.1, 200, "yellow", "tan"), (7, -5, 170, "red", "jeans"), (7.5, 13.6, 180, "white", "tan"), (7.2, 14.6, 190, "green", "jeans")): H((x, y, 0), t, c, p, s.rs.uniform(1.58, 1.82), (s.rs.uniform(0, 70), s.rs.uniform(0, 40)))
        for m, q in P.items(): s.o("p_" + m, q, s.mats[m], True)


def evening(exposure=.0, k=2600, spp=40):
    """the airfield light: golden, the sun low ahead of the landing jet, a little to its left"""
    w = Set("#EBC596", k, "#6E9CCB", exposure, spp); w.sc.view_settings.look = "AgX - High Contrast"; w.sky = Sky(w, (.90, .42, .17), [(-.2, "#C9A57E"), (0, "#F6C88C"), (.06, "#EFC59A"), (.18, "#A4BEDA"), (.45, "#4F88C8"), (1, "#2E62A8")], power=6.5, ambient=.75); return w


class Sparks:
    """glowing grains that fly back from a point on the ground, in the jet's own frame"""
    def __init__(s, w, n=520):
        s.n = n; r = np.random.RandomState(5); s.r = r.rand(n, 8); v, f = ico(0); s.v = v; m = w.mat("spark", "#FFB347", .5, emit=11); s.o = mesh_obj("sparks", *merge([(v, f)] * n), w.c, m, False); s.o.visible_shadow = False; s.lamp = w.light((0, 0, 0), 0, "#FF9A3C", .3); s.lamp.data.specular_factor = 0
        s.sm = Smoke(w, "#D9CDBE", 46)
    def set(s, at, f, power, speed):
        u = (s.r[:, 0] + f / 30 / (.35 + .6 * s.r[:, 1])) % 1; T = u * (.35 + .6 * s.r[:, 1]); on = s.r[:, 2] < power; vx = -(.25 + .8 * s.r[:, 3]) * max(speed, 6) * .55; vy = (s.r[:, 4] - .5) * 15; vz = 1.5 + 8.5 * s.r[:, 5] ** 2
        p = np.column_stack([at[0] - s.r[:, 6] * 1.4 + vx * T, at[1] + (s.r[:, 7] - .5) * 1.1 + vy * T, np.abs(.05 + vz * T - 4.9 * T * T)]); z = (.018 + .035 * s.r[:, 6]) * (1 - u) ** .6 * on; L = np.column_stack([vx, vy, vz - 9.8 * T]); L /= np.linalg.norm(L, axis=1)[:, None]
        q = s.v[None] * z[:, None, None]; q = q + L[:, None] * (q @ L[..., None]) * 7; s.o.data.vertices.foreach_set("co", (q + p[:, None]).ravel()); s.o.data.update(); s.lamp.location = (at[0] - 2.2, at[1] + 1.9, .5); s.lamp.data.energy = 420 * power * (.8 + .2 * math.sin(f * 2.3)); s.sm.set(at, f, power * .75, speed, .9)


class Smoke:
    """soft puffs, faded by a facing falloff"""
    def __init__(s, w, col, n=40):
        s.n = n; r = np.random.RandomState(9); s.r = r.rand(n, 6); v, f = ico(3); s.v = v; m, t = new_mat("puff" + col, True); s.k = t.n("ShaderNodeValue"); a = t.math("POWER", t.math("SUBTRACT", 1.0, t.n("ShaderNodeLayerWeight", {0: .5}).outputs["Facing"], clamp=True), 2.5)
        at = t.n("ShaderNodeAttribute"); at.attribute_name = "fade"; sh = t.n("ShaderNodeAddShader", {0: t.n("ShaderNodeBsdfDiffuse", {0: (*lin(col), 1)}).outputs[0], 1: t.n("ShaderNodeEmission", {0: (*lin(col), 1), 1: .22}).outputs[0]}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: t.math("MULTIPLY", a, at.outputs["Fac"]), 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: sh}).outputs[0]}); s.o = mesh_obj("puffs", *merge([(v, f)] * n), w.c, m, True); s.o.visible_shadow = False; s.o.data.attributes.new("fade", "FLOAT", "POINT")
    def set(s, at, f, power, speed, size=1.0, life=1.1, dens=.5, rise=1.2):
        u = (s.r[:, 0] + f / 30 / life) % 1; T = u * life; R_ = size * (.25 + 1.9 * u) * (.6 + .8 * s.r[:, 1]); p = np.column_stack([at[0] - speed * .55 * T * (.7 + .5 * s.r[:, 2]), at[1] + (s.r[:, 3] - .5) * (1 + 4 * u) * size, at[2] + R_ * .5 + rise * T * s.r[:, 4]]) if len(at) > 2 else np.column_stack([at[0] - speed * .55 * T * (.7 + .5 * s.r[:, 2]), at[1] + (s.r[:, 3] - .5) * (1 + 4 * u) * size, R_ * .5 + rise * T * s.r[:, 4]])
        s.o.data.vertices.foreach_set("co", (s.v[None] * R_[:, None, None] + p[:, None]).ravel()); s.o.data.attributes["fade"].data.foreach_set("value", np.repeat(dens * power * (1 - u) * np.minimum(1, u * 8), len(s.v)).astype(np.float32)); s.o.data.update(); s.o.hide_render = power <= .01
