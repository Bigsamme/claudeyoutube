"""The dark is alive: the ship's lamps go out, lights answer. Four animals, three with their own light; a hunter, one that hides, two that call; then marine snow, one flake, and the mouth that takes it. One shot along x."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from triestelib import *
act = Act("night1/trieste", "glow", {
    "last_light": Hold((-1.2, 0, .6), 17, az=8, up=2, fov=42),
    "living_lights": Hold((22.1, -6, -.05), 5.3, az=6, up=2, fov=42),
    "glowing_hunters": Hold((32.0, -6, .05), 3.7, az=2, up=1, fov=42),
    "marine_snow": Hold((11, -2, 2.0), 33, az=-6, up=5, fov=42),
    "snow_flake": Hold((22, -26, -9), .85, az=0, up=2, fov=42)})
K = [k for k, _ in act.keys]; w = Deep(fog="#03121E", up="#082536", k=36, exposure=.35); t = Trieste(w); r = np.random.RandomState(11); GO = int(os.environ.get("GO", 62))
m = Marine(w, 900, .009, (70, 24, 22), (14, -8, 0)); thick = Marine(w, 5200, .030, (90, 34, 30), (20, 4, 3), 9, 1.0); near = Marine(w, 420, .0028, (5, 3, 4), (22, -25.2, -9), 5, .8)
dim_ = next(n for n in thick.ob[0].data.materials[0].node_tree.nodes if n.type == "EMISSION"); gain = next(n for n in dim_.inputs[1].links[0].from_node.inputs if not n.is_linked and n.default_value == 1.0)


def lit(name, col, k=1.0):
    mt, q = new_mat(name); v = q.n("ShaderNodeValue").outputs[0]; v.default_value = 0; q.n("ShaderNodeOutputMaterial", {0: q.n("ShaderNodeEmission", {0: (*lin(col), 1), 1: q.math("MULTIPLY", v, k)}).outputs[0]}); return mt, (lambda x: setattr(v, "default_value", max(0.0, x)))


def jelly_mat(name, col, body=.10, glow=1.3):
    """glass body: dark in the middle, light at the rim, plus its own light"""
    mt, q = new_mat(name, True); v = q.n("ShaderNodeValue").outputs[0]; v.default_value = 0; fz = q.math("POWER", q.n("ShaderNodeLayerWeight", {0: .4}).outputs["Facing"], 1.8); e = q.n("ShaderNodeEmission", {0: (*lin(col), 1), 1: q.math("ADD", q.math("MULTIPLY", v, glow), .10)}).outputs[0]
    q.n("ShaderNodeOutputMaterial", {0: q.n("ShaderNodeMixShader", {0: q.math("ADD", q.math("MULTIPLY", fz, .8), body, clamp=True), 1: q.n("ShaderNodeBsdfTransparent").outputs[0], 2: e}).outputs[0]}); return mt, (lambda x: setattr(v, "default_value", max(0.0, x)))


def group(at): o = link(bpy.data.objects.new("g", None), w.c); o.location = at; return o


def add(g, geo, mt, sm=True): return mesh_obj("part", *geo, w.c, mt, sm, g)


def fishbody(prof, n=28):
    """prof: rows of (x, half height, half width, z middle), nose first"""
    a = np.arange(n) * math.tau / n; return loft([np.column_stack([np.full(n, x), wd * np.cos(a), z + h * np.sin(a)]) for x, h, wd, z in prof])


def fin(pts, th=.006):
    p = np.array([(x, 0, z) for x, z in pts], float); n = len(p); return np.concatenate([p + [0, th, 0], p - [0, th, 0]]), [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]


skin = w.mat("skin", "#5A6E78", .34, .3, noise=.12, col2="#8397A0", scale=9); pale = w.mat("pale", "#C4D2D6", .3, .45, noise=.05, col2="#93A6AD", scale=12); finm = w.mat("fin", "#8AA0AA", .5); tooth = w.mat("tooth", "#E8F2EE", .3, 0, .25); eye = w.mat("eye", "#0A0F12", .05, .2); iris = w.mat("iris", "#A9C8C0", .2, .4, .12)


def lantern(at, L=1.0, face=-1):
    """lanternfish: big eye, forked tail, rows of blue lights along the belly"""
    g = group(at); P = [(-.50, .012, .01, -.02), (-.47, .07, .045, -.01), (-.38, .135, .075, 0), (-.22, .165, .085, 0), (0, .15, .075, 0), (.2, .10, .05, .01), (.36, .052, .028, .015), (.44, .045, .018, .015)]
    add(g, fishbody(P), skin); add(g, merge([fin([(.42, .05), (.62, .2), (.56, .02), (.62, -.17), (.42, -.02)]), fin([(-.12, .15), (.02, .29), (.12, .13)]), fin([(.02, -.13), (.12, -.24), (.22, -.08)]), fin([(-.2, -.05), (-.02, -.15), (-.06, -.03)])]), finm)
    for s_ in (-1, 1): add(g, ball((-.365, s_ * .055, .03), .052), iris); add(g, ball((-.368, s_ * .078, .03), .036), eye)
    lm, on = lit("photo", "#59D8FF", 9); add(g, merge([ball((x, s_ * .052, -.105 - .035 * math.cos((x + .1) * 3) + (.05 if x > .15 else 0)), .0105, 2) for x in np.linspace(-.34, .30, 13) for s_ in (-1, 1)] + [ball((x, s_ * .078, -.03), .009, 2) for x in np.linspace(-.25, .2, 6) for s_ in (-1, 1)]), lm)
    g.scale = (L * -face, L, L); return g, on


def jelly(at, S=.55):
    """crown jelly: bell, scalloped skirt, trailing arms, a ring of light that runs round it"""
    g = group(at); mt, on = jelly_mat("bell", "#5FC8FF"); n = 64; a = np.arange(n) * math.tau / n; sc = 1 + .05 * np.cos(a * 12)
    rows = [np.column_stack([S * R_ * (1 + (sc - 1) * q) * np.cos(a), S * R_ * (1 + (sc - 1) * q) * np.sin(a), np.full(n, S * z)]) for R_, z, q in ((.03, 1.05, 0), (.3, 1.0, 0), (.6, .82, 0), (.8, .55, 0), (.87, .3, .2), (.8, .12, .6), (.98, -.04, 1), (1.06, -.2, 1.6))]
    add(g, loft(rows, False), mt); core, on2 = jelly_mat("core", "#FF6A8A", .35, .8); add(g, loft([np.column_stack([S * q * np.cos(a), S * q * np.sin(a), np.full(n, S * z)]) for q, z in ((.02, .7), (.32, .62), (.38, .4), (.2, .15), (.05, .02))]), core)
    arms = []; rs = np.random.RandomState(2)
    for i in range(16):
        cu = bpy.data.curves.new("arm", "CURVE"); cu.dimensions, cu.bevel_depth = "3D", .010 * S; cu.materials.append(mt); sp = cu.splines.new("POLY"); sp.points.add(27); o = link(bpy.data.objects.new("arm", cu), w.c); o.parent = g; arms.append((sp, i * math.tau / 16, rs.rand() * 6.28, 2.0 + rs.rand() * 1.5))
    dm, on3 = lit("bead", "#9BE8FF", 7); add(g, merge([ball((S * .99 * math.cos(x), S * .99 * math.sin(x), -.02), .02 * S / .55, 2) for x in np.arange(24) * math.tau / 24]), dm)

    def pose(f, k):
        q = .5 + .5 * math.sin(f * .13); g.scale = (1 + .09 * q, 1 + .09 * q, 1 - .10 * q); on(.25 * k + k * .5 * q); on2(.5 * k); on3(k * (.4 + .6 * q))
        for sp, an, ph, L in arms:
            u = np.linspace(0, 1, 28); R_ = S * (.95 + .25 * u + .16 * u * np.sin(u * 7 + ph - f * .06)); sp.points.foreach_set("co", np.column_stack([R_ * np.cos(an + .22 * u * np.sin(ph + f * .03)), R_ * np.sin(an + .22 * u), -.1 - S * L * u * (1 - .12 * q), np.ones(28)]).astype(np.float32).ravel()); sp.id_data.update_tag()
    return g, pose


def chain(at, n=26):
    """siphonophore: a long string of glass bells with lights that run along it"""
    g = group(at); B = []
    for i in range(n): mt, on = jelly_mat("sip", "#7BF0C8" if i % 3 else "#C9A6FF", .14, 2.2); o = add(g, merge([(ball((0, 0, 0), .10 * (1 - .55 * i / n), 2)[0] * [1, 1, .72], ball((0, 0, 0), 1, 2)[1]), cyl((0, 0, -.02), (.02, 0, -.26 * (1 - .4 * i / n)), .012, 6)]), mt); B.append((o, on))
    def pose(f, k):
        for i, (o, on) in enumerate(B): u = i / n; o.location = (-1.15 * math.sin(u * 3.0 + .2) + .14 * math.sin(u * 8 - f * .05), .3 * math.sin(u * 5 + f * .03), 1.15 - 2.5 * u + .12 * math.sin(u * 9 + f * .04)); on(k * (.18 + 1.2 * math.exp(-((((f * .022 - u) % 1.0) - .5) / .12) ** 2)))
    return g, pose


def plain(at, L=1.0):
    """the fourth: a slim dark fish without any light"""
    g = group(at); add(g, fishbody([(-.55, .01, .01, 0), (-.5, .05, .035, 0), (-.36, .10, .06, 0), (-.1, .115, .062, 0), (.2, .08, .045, 0), (.5, .035, .02, 0), (.7, .012, .008, 0)]), pale); add(g, merge([fin([(-.25, .10), (-.18, .2), (.55, .05), (.6, .02)]), fin([(-.05, -.11), (.0, -.18), (.55, -.05), (.6, -.01)]), fin([(-.3, -.02), (-.12, -.1), (-.16, .0)])]), finm)
    for s_ in (-1, 1): add(g, ball((-.44, s_ * .032, .02), .03), eye)
    g.scale = (L, L, L); return g


def angler(at, S=1.0):
    """anglerfish, facing left: round body, wide jaw, glass teeth, a lure on a rod"""
    g = group(at); add(g, fishbody([(-.47, .02, .05, .13), (-.45, .07, .13, .13), (-.39, .15, .21, .13), (-.30, .25, .28, .11), (-.18, .345, .325, .06), (.05, .42, .33, 0), (.32, .30, .22, 0), (.52, .15, .10, .02), (.64, .08, .05, .03)]), skin)
    jaw = add(g, fishbody([(-.62, .012, .05, -.20), (-.60, .03, .13, -.21), (-.54, .05, .21, -.225), (-.42, .075, .26, -.25), (-.28, .10, .28, -.27), (-.05, .12, .26, -.26), (.12, .08, .16, -.2)]), skin); T = []
    for i, y in enumerate(np.linspace(-.2, .2, 11)): x = -.41 + .5 * y * y * 2; h = .11 + .07 * ((i * 7) % 3); T.append(loft([np.array([(x - .02, y - .012, .04), (x - .02, y + .012, .04), (x + .01, y, .04)]), np.array([(x - .05, y, .04 - h)] * 3)])); T.append(loft([np.array([(-.575 + y * y * 2, y - .012, -.2), (-.575 + y * y * 2, y + .012, -.2), (-.545 + y * y * 2, y, -.2)]), np.array([(-.585 + y * y * 2, y, -.2 + h * .9)] * 3)]))
    add(g, merge(T), tooth, False); add(g, merge([fin([(.6, .1), (.92, .24), (.88, .03), (.92, -.18), (.6, -.04)]), fin([(.2, .36), (.42, .52), (.5, .18)]), fin([(.2, -.36), (.4, -.48), (.5, -.12)])]), finm)
    for s_ in (-1, 1): add(g, ball((-.22, s_ * .285, .22), .055), iris); add(g, ball((-.23, s_ * .322, .225), .036), eye)
    rod = bpy.data.curves.new("rod", "CURVE"); rod.dimensions, rod.bevel_depth = "3D", .012; rod.materials.append(skin); sp = rod.splines.new("POLY"); sp.points.add(15); o = link(bpy.data.objects.new("rod", rod), w.c); o.parent = g; lm, on = lit("lure", "#8CFFE2", 16); lure = add(g, ball((0, 0, 0), .055), lm); lamp = w.light((0, 0, 0), 5, "#8CFFE2", .06, g)
    g.scale = (S, S, S)
    def pose(f, k):
        tip = np.array([-.78 + .03 * math.sin(f * .09), .03 * math.cos(f * .11), .30 + .05 * math.sin(f * .13)]); u = np.linspace(0, 1, 16)[:, None]; c = (1 - u) ** 2 * np.array([-.08, 0, .36]) + 2 * u * (1 - u) * np.array([-.42, 0, .95]) + u ** 2 * tip; sp.points.foreach_set("co", np.column_stack([c, np.ones(16)]).astype(np.float32).ravel()); rod.update_tag(); lure.location = tip; lamp.location = tip + [0, -.12, -.03]; q = k * (.75 + .25 * math.sin(f * .3)); on(q); lamp.data.energy = 26 * q; jaw.rotation_euler = (0, .05 * math.sin(f * .07), 0)
    return g, pose


def hatchet(at, S=.8):
    """hatchetfish: thin silver blade; the lights under its belly match the last blue from above, so it has no shadow"""
    g = group(at); add(g, fishbody([(-.30, .02, .02, .06), (-.27, .09, .035, .03), (-.18, .22, .045, -.03), (0, .27, .045, -.06), (.12, .18, .035, -.01), (.2, .07, .02, .05), (.36, .045, .012, .06)]), pale); add(g, merge([fin([(.34, .1), (.52, .24), (.46, .06), (.52, -.1), (.34, .02)]), fin([(-.02, .2), (.08, .33), (.14, .16)])]), finm)
    for s_ in (-1, 1): add(g, ball((-.2, s_ * .032, .09), .045), iris); add(g, ball((-.2, s_ * .055, .1), .03), eye)
    lm, on = lit("belly", "#4AA8FF", 9); add(g, merge([(ball((0, 0, 0), 1, 2)[0] * [.013, .014, .03] + [x, 0, -.06 - .262 * math.sqrt(max(0, 1 - (x / .24) ** 2))], ball((0, 0, 0), 1, 2)[1]) for x in np.linspace(-.17, .17, 10)]), lm); g.scale = (S, S, S); return g, on


# --- who swims where
gj, pj = jelly((20.1, -6.0, .35), .52); gc, pc = chain((23.2, -5.4, .1)); gl, ol = lantern((21.7, -6.8, -.55), 1.15); gp = plain((24.2, -6.4, -.62), 1.1)
ga, pa = angler((30.9, -6.0, -.05), .95); gh, oh = hatchet((32.35, -6.2, .42), 1.0); p1, o1 = lantern((32.75, -6.3, -.45), .62, 1); p2, o2 = lantern((33.75, -6.1, -.1), .62, -1)
key = [w.light(p, e, c, 1.2) for p, e, c in (((20.5, -9.6, 2.6), 170, "#7FB4D0"), ((25, -3.0, 2.8), 420, "#3F8FC0"), ((31, -8.4, 2.2), 75, "#7FB4D0"), ((33.8, -3.8, 2.4), 330, "#3F8FC0"))]
# flashes everywhere when the lamps go out
F = []
for i in range(70):
    c = ("#5FD0FF", "#7BF0C8", "#8CB8FF", "#59E0FF")[i % 4]; mt, on = lit("fl", c, 8); p = (r.uniform(4, 42), r.uniform(-2, 16), r.uniform(-7, 8)); F.append((mesh_obj("fl", *ball(p, r.uniform(.03, .10), 2), w.c, mt), on, r.uniform(0, 190), r.uniform(46, 120)))
# one flake: clumped threads and grains; the mouth: a gulping bristlemouth in the lamp light
rs = np.random.RandomState(4); fl = group((22, -26, -9)); fm = w.mat("flake", "#D9E4DA", .9, 0, .10, noise=.3, col2="#8FA396", scale=30); hub = rs.randn(9, 3) * [.050, .035, .045]; pts = np.concatenate([h_ + rs.randn(90, 3) * rs.uniform(.008, .022) for h_ in hub] + [rs.randn(90, 3) * [.06, .04, .055]])
add(fl, merge([ball(p, rs.uniform(.0012, .0052) * (2.2 if rs.rand() < .04 else 1), 1) for p in pts] + [struts([(pts[rs.randint(900)], pts[rs.randint(900)]) for _ in range(60)], .0007, 4)]), fm)
gm = group((24, -26, -9)); add(gm, fishbody([(-.115, .006, .012, .060), (-.10, .020, .040, .060), (-.05, .042, .070, .058), (.03, .070, .095, .050), (.12, .095, .108, .036), (.22, .125, .115, .012), (.42, .125, .09, 0), (.8, .08, .05, 0), (1.2, .03, .02, 0)]), skin); low = group((.20, 0, -.018)); low.parent = gm; add(low, fishbody([(-.335, .005, .012, -.004), (-.31, .014, .040, -.008), (-.24, .024, .070, -.016), (-.12, .038, .092, -.028), (.0, .055, .098, -.040), (.08, .05, .08, -.03)]), skin)
gul = add(gm, fishbody([(-.02, .02, .05, .01), (.05, .05, .08, 0), (.16, .07, .09, 0)]), w.mat("throat", "#1A1014", .8)); T = [loft([np.array([(x, y - .004, .03), (x, y + .004, .03), (x + .008, y, .03)]), np.array([(x - .004, y, .03 - h)] * 3)]) for x, y, h in [(-.095 + 9 * y * y, y, .022 + .02 * (i % 2)) for i, y in enumerate(np.linspace(-.07, .07, 11))]]; add(gm, merge(T), tooth, False); gm_l, gm_on = lit("chin", "#59D8FF", 8); add(gm, merge([ball((x, -.095 + .05 * x, -.085), .007, 2) for x in np.linspace(.26, .9, 10)]), gm_l)
for s_ in (-1, 1): add(gm, ball((.06, s_ * .094, .072), .024), iris); add(gm, ball((.055, s_ * .106, .073), .018), eye)
kf = [w.light((21.0, -27.4, -8.1), 48, "#FFE6BE", .3), w.light((22.9, -25.0, -8.4), 36, "#6FB8DC", .4)]


def update(f):
    dark = ease(f, GO, GO + 5); back = ease(f, K[3] + 20, K[3] + 70); k = 1 - dark * (1 - back); t.lamps(k * (1 if f < K[3] else 2.2), .4 + .6 * k, (1 - .72 * dark) if f < K[3] else .28 + 2.6 * back)
    m.pose(.004 * f); thick.pose(-.012 * f); gain.default_value = 1.1 * ease(f, K[3] - 4, K[3] + 40); near.pose(-.0012 * f); a = f - GO
    for o, on, st, per in F: q = (a - st) % per if a > st else -1; on(math.exp(-q / 9) * min(1, q / 2) if q >= 0 else 0); o.hide_render = q < 0
    A = [K[1] + x for x in (int(os.environ.get("L1", 96)), 108, 120)]; dim = lambda i: .12 * ease(f, GO + 8, GO + 40) + .88 * ease(f, A[i], A[i] + 9)
    pj(f, dim(0) * 1.15); pc(f, dim(1)); ol(dim(2) * (.8 + .2 * math.sin(f * .4))); gj.location.z = .35 + .10 * math.sin(f * .05); gl.location = (22.0 - .0010 * f, -6.8, -.55 + .03 * math.sin(f * .06)); gl.rotation_euler = (0, 0, .07 * math.sin(f * .25)); gp.location.x = 24.4 - .0008 * f; gp.rotation_euler = (0, 0, .06 * math.sin(f * .2))
    h = [K[2] + x for x in (0, 38, 62)]; pa(f, .35 + .65 * ease(f, h[0], h[0] + 12)); oh(ease(f, h[1] - 6, h[1] + 8)); b = f - h[2]; o1(math.exp(-(b % 44) / 8) if b > 0 else .1); o2(math.exp(-((b - 22) % 44) / 8) if b > 22 else .1)
    for g, s_ in ((p1, 1), (p2, -1)): g.rotation_euler = (0, 0, .08 * math.sin(f * .3 * s_))
    d = (f - K[5]); fl.location = (22 + .03 * math.sin(f * .04), -26, -9 + .10 - .0010 * (f - K[4])); fl.rotation_euler = (f * .008, f * .013, f * .006); go = ease(f, K[5] + 6, K[5] + 52); gm.location = (24.4 - 2.47 * go - .25 * ease(f, K[5] + 50, K[5] + 99), -26, -9.03); op = ease(f, K[5] + 16, K[5] + 40) * (1 - ease(f, K[5] + 45, K[5] + 53)); low.rotation_euler = (0, -.62 * op, 0); gm.rotation_euler = (0, .10 * op, .05 * math.sin(f * .3)); gm_on(.5); s0 = 1 - ease(f, K[5] + 45, K[5] + 50); fl.scale = (s0, s0, s0) if s0 > .01 else (.001,) * 3
    if fl.scale[0] > .01 and f > K[5] + 36: fl.location.x += .05 * ease(f, K[5] + 40, K[5] + 50)


act.animate(w.cam, update)
