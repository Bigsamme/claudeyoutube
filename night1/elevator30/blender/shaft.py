"""X-ray elevator, one unbroken shot: the ropes tear, the governor feels the speed, bites its rope, the wedges stop the car. The car stands still in the scene, the shaft runs past it.
Reusable: tube() for ropes that whip, xray() for glass that shows its edges, wedge brake and governor. Frames of the events come from the voice (src/timing.json)."""
import os, sys, json, re
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender")]
from kit import *
from extras import struts, box, merge, bloom
from rig import Act, Hold

T = json.load(open(os.path.join(R, "night1/elevator30/src/timing.json"), encoding="utf8")); norm = lambda s: re.sub(r"[^\w']", "", s.lower()); WS = [norm(w["t"]) for w in T["words"]]
def cue(p, end=False):
    q = p.split(); i = next(i for i in range(len(WS)) if WS[i:i + len(q)] == q); return T["words"][i + len(q) - 1]["e"] if end else T["words"][i]["s"]
act = Act("night1/elevator30", "shaft", {
    "car_roof": Hold((0, 0, 1.15), 5.6, az=-20, up=13, fov=46), "rope_bundle": Hold((0, 0, 2.15), 2.7, az=-14, up=7, fov=46), "falling_car": Hold((0, 0, .15), 8.0, az=-22, up=7, fov=46),
    "governor_wheel": Hold((1.66, 0, 7.13), 3.15, az=-14, up=5, fov=46), "wedge_brake": Hold((1.14, 0, -1.42), 1.75, az=-15, up=5, fov=46)})
N = act.total
BACK, ALL, DROP, HIGH, BITE, YANK, SLAM, STOP, AGAIN = cue("this elevator"), cue("they all"), cue("you drop"), cue("high above"), cue("bites its"), cue("lever"), cue("slam into"), cue("you stop"), cue("now watch")
ONE = cue("a single"); HARD = cue("the harder"); GAP = STOP - 24
sm = lambda f, a, b: (lambda t: t * t * (3 - 2 * t))(min(1.0, max(0.0, (f - a) / max(1e-6, b - a))))

# ---------- how fast the car falls (m/s) and how far: the shaft moves by this
def speed(f):
    v = 1.6 * (1 - sm(f, BACK - 4, BACK + 8)) - 3.2 * sm(f, BACK - 2, BACK + 6) * (1 - sm(f, BACK + 8, BACK + 20))
    v += 7.0 * sm(f, ALL + 6, HIGH + 70) * (1 - .62 * sm(f, SLAM, SLAM + 10)) * (1 - sm(f, HARD, GAP + 6))
    return v
S = np.concatenate([[0], np.cumsum([speed(f) / 30 for f in range(N + 40)])]); FL = 3.3
END = min(N, T["total"]); want = round(S[AGAIN] / FL) * FL; far = want - S[AGAIN]
def scroll(f): return S[int(f)] + far * sm(f, AGAIN, END - 6)
def torn(f):
    """0: ropes whole. Grows with the time since they snapped"""
    if f < BACK + 12: return 1.0 * (.34 + f / 110) * (1 - sm(f, BACK - 4, BACK + 11))
    if f < ALL + 4: return 0.0
    if f < AGAIN: return min(3.0, .02 + (f - ALL - 4) / 40)
    return 2.2 * (1 - sm(f, AGAIN, END - 14)) + (.34 * sm(f, END - 9, END) if f > END - 9 else 0)

sc, C = setup("EEVEE", samples=40, look="AgX - Medium High Contrast", exposure=.25, size=(1080, 1920))
sc.eevee.use_raytracing = False
W_ = sc.world.node_tree.nodes["Background"]; W_.inputs[0].default_value = (*lin("#0B1C33"), 1); W_.inputs[1].default_value = 1.0
cam = camera(sc, (0, -8, 1), (0, 0, 0)); cam.data.clip_start = .05; bloom(sc, 1.1, 5)

# ---------- materials
def xray(name, col, edge=1.0, fill=.05, p=2.2, op=.25):
    """glass: clear face-on, glowing where it turns away"""
    m, t = new_mat(name, blended=True); fc = t.math("POWER", t.n("ShaderNodeLayerWeight", {"Blend": .35}).outputs["Facing"], p)
    e = t.n("ShaderNodeEmission", {"Color": (*lin(col), 1), "Strength": t.math("MULTIPLY_ADD", fc, edge, fill)}); add = t.n("ShaderNodeAddShader", {0: e.outputs[0], 1: t.n("ShaderNodeBsdfTransparent", {"Color": (1 - op, 1 - op, 1 - op, 1)}).outputs[0]})
    t.n("ShaderNodeOutputMaterial", {"Surface": add.outputs[0]}); m.use_backface_culling = False; return m
def glow(name, col, k):
    m, t = new_mat(name); e = t.n("ShaderNodeEmission", {"Color": (*lin(col), 1), "Strength": k}); t.n("ShaderNodeOutputMaterial", {"Surface": e.outputs[0]}); return m, e
def metal(name, col, rough=.32, k=0.0, ecol=None):
    m, t, b = pbr(name, col, rough, .85); b.inputs["Emission Color"].default_value = (*lin(ecol or col), 1); b.inputs["Emission Strength"].default_value = k; return m, b
GLASS, WALL = xray("glass", "#8FD0FF", .55, .035), xray("wall", "#3E7DB8", .30, .035, op=.12)
LINE, _ = glow("line", "#8CCBFF", 1.5); FAINT, _ = glow("faint", "#2F6CA3", .8); DOOR, _ = glow("door", "#FFC46B", 1.15); SLAB, _, _ = pbr("slab", "#29496B", .8)
STEEL, _ = metal("steel", "#C9D6E2", .28, .10); DARK, _ = metal("dark", "#5B7086", .4, .06); AMB, AMBb = metal("amber", "#FFB22E", .3, .55); WEDGE, WEDGEb = metal("wedge", "#FFB22E", .3, .6); GOV, GOVb = metal("gov", "#FFB22E", .3, .5)
JAW, JAWb = metal("jaw", "#FF7A2E", .3, .5); RAIL, RAILb = metal("rail", "#B9CBDb".upper(), .22, .12)

def obj(name, vf, mat, parent=None, smooth=False, loc=(0, 0, 0)):
    o = mesh_obj(name, *vf, C, mat, smooth=smooth, parent=parent); o.location = loc; return o
def wire(c, s):
    v, _ = box(c, s); return [(v[a], v[b]) for a, b in ((0, 1), (2, 3), (4, 5), (6, 7), (0, 2), (1, 3), (4, 6), (5, 7), (0, 4), (1, 5), (2, 6), (3, 7))]

# ---------- the shaft: everything here repeats every floor and runs upwards past the car
shaft = link(bpy.data.objects.new("shaft", None), C); parts = {"slab": [], "door": [], "line": [], "faint": []}
for k in range(-4, 8):
    z = k * FL
    parts["slab"] += [box((0, 1.32, z), (4.6, .5, .22))]
    parts["faint"] += [struts([((-2.3, 1.05, z + .11), (2.3, 1.05, z + .11)), ((-2.3, 1.05, z - .11), (2.3, 1.05, z - .11)), ((-2.3, -1.2, z), (-2.3, 1.05, z)), ((2.3, -1.2, z), (2.3, 1.05, z))], .012)]
    parts["door"] += [struts([((-.62, 1.08, z + .15), (-.62, 1.08, z + 2.25)), ((.62, 1.08, z + .15), (.62, 1.08, z + 2.25)), ((-.62, 1.08, z + 2.25), (.62, 1.08, z + 2.25)), ((0, 1.08, z + .15), (0, 1.08, z + 2.25))], .018)]
    for q in (0, .5): parts["line"] += [struts([((sx * 1.14, .1, z + q * FL), (sx * 1.14, 1.05, z + q * FL)) for sx in (-1, 1)], .022)]
    for q in np.linspace(.12, .95, 7): parts["faint"] += [struts([((-2.3, 1.09, z + q * FL), (-.8, 1.09, z + q * FL)), ((.8, 1.09, z + q * FL), (2.3, 1.09, z + q * FL))], .005)]
for k, m in (("slab", SLAB), ("door", DOOR), ("line", DARK), ("faint", FAINT)): obj(k, merge(parts[k]), m, shaft)
obj("back", box((0, 1.4, 3), (4.7, .04, 46)), WALL); obj("sides", merge([box((sx * 2.32, 0, 3), (.04, 2.7, 46)) for sx in (-1, 1)]), WALL)
obj("rails", merge([box((sx * 1.14, 0, 3), (.045, .16, 46)) for sx in (-1, 1)] + [box((sx * 1.14, .1, 3), (.17, .03, 46)) for sx in (-1, 1)]), RAIL)

# ---------- the car
obj("cabin", box((0, 0, 0), (1.7, 1.5, 2.4)), GLASS); obj("cabinlines", struts(wire((0, 0, 0), (1.7, 1.5, 2.4)), .016), LINE)
obj("floor", box((0, 0, -1.2), (1.7, 1.5, .07)), DARK); obj("roof", box((0, 0, 1.23), (1.7, 1.5, .06)), GLASS)
obj("beams", merge([box((0, 0, 1.36), (2.1, .16, .12)), box((0, 0, -1.33), (1.9, .16, .10))]), STEEL); obj("stiles", merge([box((sx * .97, 0, 0), (.07, .14, 2.75)) for sx in (-1, 1)]), GLASS)
obj("lamp", box((0, 0, 1.17), (.9, .5, .025)), glow("lamp", "#FFE3B0", 3.2)[0]); obj("hitch", box((0, 0, 1.46), (.56, .22, .1)), DARK)
def capsule(p, q, r, r2=None, n=16):
    p, q = np.array(p, float), np.array(q, float); d = q - p; L = np.linalg.norm(d); d = d / L; e1 = np.cross(d, (0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0)); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1); r2 = r2 or r; rings = []
    for a in np.linspace(-1.5, 1.5, 13):
        rr = r if a < 0 else r2; c = p + d * rr * math.sin(a) if a <= 0 else q + d * rr * math.sin(a); w = rr * math.cos(a); rings.append([c + w * (math.cos(u) * e1 + math.sin(u) * e2) for u in np.arange(n) * TAU / n])
    return loft(rings)
SKIN, COAT, JEANS, HAIR = pbr("skin", "#E0A77E", .6)[0], pbr("coat", "#F07A22", .7)[0], pbr("jeans", "#38597F", .8)[0], pbr("hair", "#2A1B14", .7)[0]
man = {k: obj(k, capsule((0, 0, 0), (0, 0, 1), .1), m, smooth=True) for k, m in (("head", SKIN), ("hair", HAIR), ("neck", SKIN), ("torso", COAT), ("hips", JEANS), ("armL", COAT), ("armR", COAT), ("foreL", COAT), ("foreR", COAT), ("handL", SKIN), ("handR", SKIN), ("thighL", JEANS), ("thighR", JEANS), ("shinL", JEANS), ("shinR", JEANS), ("shoeL", HAIR), ("shoeR", HAIR), ("eyeL", HAIR), ("eyeR", HAIR))}
def setmesh(o, vf): o.data.vertices.foreach_set("co", np.asarray(vf[0], np.float32).ravel()); o.data.update()
def pose(f):
    fear = max(sm(f, ALL + 6, DROP + 6) * (1 - sm(f, STOP + 24, STOP + 60)), .8 * (1 - sm(f, BACK - 2, BACK + 14)), .8 * sm(f, END - 9, END)); sq = .16 * math.exp(-((f - STOP - 4) / 9) ** 2) + .06 * fear; w = math.sin(f * .55) * fear; b = -1.165
    hip = np.array([0, 0, b + .88 - sq + .05 * fear * (1 - sm(f, SLAM, SLAM + 6))]); ch = hip + (.02 * w, -.05 * fear, .46); hd = ch + (.02 * w, -.02, .30)
    P = {"torso": (hip + (0, 0, .08), ch, .15, .175), "hips": (hip - (0, 0, .02), hip + (0, 0, .06), .15, .15), "neck": (ch, hd - (0, 0, .1), .06, .06), "head": (hd - (0, 0, .03), hd + (0, 0, .04), .095, .105), "hair": (hd + (0, .025, .055), hd + (0, .035, .075), .105, .1)}
    for s, x in (("L", -1), ("R", 1)):
        sh = ch + (x * .2, 0, .06); el = sh + np.array([x * (.05 + .24 * fear), -.02 - .05 * fear, -.27 + .22 * fear]); ha = el + np.array([x * (.01 + .16 * fear), -.06, -.24 + .30 * fear + .03 * w * x]); kn = hip + (x * (.09 + .07 * fear), -.03 - sq * .9, -.42 + sq * .5); an = np.array([x * (.10 + .10 * fear), 0, b + .08 + .05 * fear * (1 - sm(f, SLAM, SLAM + 6))])
        P["eye" + s] = (hd + (x * .034, -.092, .012), hd + (x * .034, -.092, .026), .011, .011)
        P |= {"arm" + s: (sh, el, .062, .055), "fore" + s: (el, ha, .052, .042), "hand" + s: (ha, ha + (ha - el) * .22, .045, .04), "thigh" + s: (hip + (x * .08, 0, -.02), kn, .088, .07), "shin" + s: (kn, an, .066, .05), "shoe" + s: (an - (0, -.02, .03), an + (0, -.14, -.03), .05, .045)}
    for k, (p, q, r0, r1) in P.items(): setmesh(man[k], capsule(p, q, r0, r1))

# ---------- six ropes of five twisted strands
NP, NS, SEC = 260, 5, 5; X = np.linspace(-.20, .20, 6); TOP = 11.0; rng = np.random.RandomState(4); CUT = 2.35 + rng.uniform(-.45, .6, 6); PH = rng.uniform(0, TAU, 6)
def strand(P, r, turns, n=SEC):
    """five strands twisted round a path (m,3)"""
    d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; e1 = np.cross(d, (0, 1, 0)); e1 /= np.linalg.norm(e1, axis=1)[:, None] + 1e-9; e2 = np.cross(d, e1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); out = []
    for k in range(NS):
        a = L * turns + k * TAU / NS; c = P + r * (np.cos(a)[:, None] * e1 + np.sin(a)[:, None] * e2)
        for j in range(n): b = j * TAU / n; out.append(c + r * .66 * (math.cos(b) * e1 + math.sin(b) * e2))
    return np.stack(out, 1).reshape(NS, n, -1, 3) if False else np.array(out)  # (NS*n, m, 3)
def strand_faces(m, n=SEC):
    F = []
    for k in range(NS):
        for i in range(m - 1):
            for j in range(n): a, b = k * n + j, k * n + (j + 1) % n; F.append((a * m + i, b * m + i, b * m + i + 1, a * m + i + 1))
    return F
SF = strand_faces(NP); ropes = []
for i in range(6):
    m, b = metal(f"rope{i}", "#C3CEDA", .35, .10); pair = [obj(f"rope{i}{h}", (np.zeros((NS * SEC * NP, 3)), SF), m, smooth=True) for h in "lu"]; ropes.append((pair, b))
def rope_paths(i, t):
    x, z0 = X[i], 1.5; u = np.linspace(0, 1, NP)
    if t <= 0: return np.column_stack([np.full(NP, x), np.zeros(NP), z0 + (CUT[i] - z0) * u]), np.column_stack([np.full(NP, x), np.zeros(NP), CUT[i] + (TOP - CUT[i]) * u ** 2])
    s = np.sign(x); a = min(1.0, t * 1.9); L = CUT[i] - z0  # the lower stub whips aside and falls over
    bend = u * a * (1.25 + .35 * math.sin(PH[i])) + .5 * a * math.exp(-t * 1.2) * np.sin(u * 7 - t * 16 + PH[i]) * u; th = np.cumsum(np.full(NP, L / NP) * np.sin(bend)), np.cumsum(np.full(NP, L / NP) * np.cos(bend)); dy = math.sin(PH[i] * 2) * .45
    lo = np.column_stack([x + s * th[0], -dy * th[0], z0 + th[1]]); rise = .35 * a + 2.6 * t ** 1.6; z1 = CUT[i] + rise; w = (1 - u) ** 2 * np.exp(-u * 2)
    up = np.column_stack([x + .34 * a * w * np.sin(u * 26 - t * 15 + PH[i]) + s * .25 * a * w, .25 * a * w * np.cos(u * 21 - t * 13 + PH[i]), z1 + (max(TOP, z1 + 2) - z1) * u ** 2]); return lo, up

# ---------- the governor: a toothed wheel, two swinging weights, the jaws and its own thin rope
GX, GZ, GR = 1.80, 7.2, .34; RX = GX - GR  # RX: the strand that holds on to the lever of the car
wheel = link(bpy.data.objects.new("wheel", None), C); wheel.location = (GX, 0, GZ)
def upright(o): o.rotation_euler = (math.pi / 2, 0, 0); return o
rim = plate("rim", gear(28, GR + .055, .045), [ring(GR - .075, 64)], .05, .006, GOV, C); hub = plate("hub", ring(.085, 40), [ring(.03, 24)], .12, .006, STEEL, C)
for o in (rim, hub): o.parent = wheel; upright(o)
obj("spokes", struts([((.07 * math.cos(a), 0, .07 * math.sin(a)), ((GR - .06) * math.cos(a), 0, (GR - .06) * math.sin(a))) for a in np.arange(6) * TAU / 6], .016, 10), GOV, wheel)
fly = [obj(f"fly{k}", capsule((-.055, 0, 0), (.055, 0, 0), .043), JAW, wheel, smooth=True) for k in range(2)]
obj("housing", box((GX, .0, GZ), (1.0, .34, 1.0)), GLASS); obj("housinglines", struts(wire((GX, 0, GZ), (1.0, .34, 1.0)), .008), LINE); obj("bracket", box((GX, .22, GZ), (.2, .3, .12)), DARK)
jaws = [obj(f"jaw{k}", merge([box((s * .055, 0, 0), (.09, .13, .17))] + [box((s * .008, 0, z), (.018, .12, .018)) for z in (-.06, -.02, .02, .06)]), JAW) for k, s in enumerate((-1, 1))]
grope = obj("grope", struts([((RX, 0, -1.62), (RX, 0, GZ)), ((GX + GR, 0, -9), (GX + GR, 0, GZ))], .014, 10), STEEL)
A = np.linspace(0, math.pi, 25); obj("gropetop", struts([((GX + GR * math.cos(a), 0, GZ + GR * math.sin(a)), (GX + GR * math.cos(b), 0, GZ + GR * math.sin(b))) for a, b in zip(A, A[1:])], .014, 10), STEEL)
beads = Particles("beads", 120, C); BZ = np.arange(60) * .3

# ---------- the wedge brakes on both rails, the lever between them
BZ0 = -1.42; wedges = []
def prism(pts, y): n = len(pts); v = [(x, s * y, z) for s in (-1, 1) for x, z in pts]; return np.array(v), [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
for sx in (-1, 1):
    for sd in (-1, 1):  # both faces of the rail
        x0 = sx * 1.14; o = obj("block", prism([(x0 + sd * .115, BZ0 - .24), (x0 + sd * .24, BZ0 - .24), (x0 + sd * .24, BZ0 + .24), (x0 + sd * .075, BZ0 + .24)][::sd], .13), GLASS); v = np.array([o.data.vertices[i].co[:] for i in range(8)]); obj("blocklines", struts([(v[a], v[b]) for a, b in [(i, (i + 1) % 4) for i in range(4)] + [(4 + i, 4 + (i + 1) % 4) for i in range(4)] + [(i, i + 4) for i in range(4)]], .006), LINE)
        w = obj("wedge", merge([prism([(sd * .0, -.17), (sd * .085, -.17), (sd * .057, .17), (sd * .0, .17)][::sd], .085)] + [box((-sd * .002, 0, z), (.012, .16, .014)) for z in np.linspace(-.14, .14, 8)]), WEDGE); wedges.append((w, sx, sd))
obj("frame", box((0, 0, BZ0 - .02), (1.75, .10, .09)), DARK)
lever = obj("lever", merge([box((-.17, -.11, 0), (.40, .035, .05)), capsule((0, -.16, 0), (0, .0, 0), .032)]), AMB); axle = obj("axle", struts([((-1.14, -.11, BZ0 - .30), (1.14, -.11, BZ0 - .30))], .02, 12), AMB)
clip = obj("clip", box((0, 0, 0), (.07, .09, .10)), AMB)

# ---------- light, sparks
softbox(sc, (-4, -6, 5), (0, 0, 1), 3.5, 330, "#BFE0FF"); softbox(sc, (4.5, -4, 1), (0, 0, 0), 2.5, 170, "#FFD9A0"); softbox(sc, (3.5, -4, 9), (GX, 0, GZ), 1.5, 130, "#FFE0B0"); softbox(sc, (0, -.2, 1.1), (0, 0, -1), .9, 26, "#FFE3B0"); softbox(sc, (0, 2.5, 8), (0, 0, 2), 3, 130, "#5DA9FF")
hot = bpy.data.lights.new("hot", "POINT"); hot.color = lin("#FF9A3A"); hot.shadow_soft_size = .1; HOT = link(bpy.data.objects.new("hot", hot), C)
NSPK = 420; spk = Particles("sparks", NSPK, C); rs = np.random.RandomState(9); SV = rs.normal(size=(NSPK, 3)); SV /= np.linalg.norm(SV, axis=1)[:, None]; SPD, SLIFE, SOFF = rs.uniform(.5, 1.0, NSPK), rs.uniform(.35, 1.0, NSPK), rs.uniform(0, 1, NSPK)

def sparks(f):
    pos, size, col = np.zeros((NSPK, 3)), np.zeros(NSPK), np.tile(np.array(lin("#FFB347")) * 5, (NSPK, 1)); slide = sm(f, SLAM, SLAM + 3) * (1 - sm(f, GAP - 2, GAP + 8)); at = -9
    if f < BACK - 2: at, lead = 0, 9
    elif ALL + 4 <= f < ALL + 50: at, lead = ALL + 4, 0
    elif f > END - 9: at, lead = END - 9, 0
    if at >= 0:  # one burst where the ropes tear
        t = (f - at + lead) / 30; i = np.arange(NSPK) % 6; o = np.column_stack([X[i], np.zeros(NSPK), CUT[i]]); q = t / SLIFE; pos = o + SV * (SPD * 2.6)[:, None] * t - np.array([0, 0, 2.2]) * t * t; size = .013 * np.clip(1 - q, 0, 1) ** .5; col = col * np.clip(1.3 - q, 0, 1)[:, None]
    elif slide > 0:  # a steady stream off both rails
        q = (f / 30 / (SLIFE * .5) + SOFF) % 1; t = q * SLIFE * .5; sx = np.where(np.arange(NSPK) % 2, 1, -1); sd = np.where(np.arange(NSPK) // 2 % 2, 1, -1); o = np.column_stack([sx * 1.14 + sd * .03, -.05 + .1 * SOFF, np.full(NSPK, BZ0 + .1)])
        pos = o + np.column_stack([SV[:, 0] * .7 + sd * .25, -abs(SV[:, 1]) * 1.1, 1.6 + SV[:, 2]]) * (SPD * t)[:, None] * 1.3; size = .0062 * (1 - q) * slide
    spk.set(pos, size, col)

def update(f):
    z = scroll(f); shaft.location.z = (z + 40 * FL) % FL; t = torn(f); one = sm(f, ONE, ONE + 8) * (1 - sm(f, ALL - 2, ALL + 5)); v = speed(f)
    for i, (pair, b) in enumerate(ropes):
        for o, P in zip(pair, rope_paths(i, t if t <= 0 else max(.001, t - .05 * (i % 3) * (f > ALL)))): setmesh(o, (strand(P, .0165, 34).reshape(-1, 3),))
        keep = i == 3; b.inputs["Emission Color"].default_value = (*lin("#FFA51F" if keep and one > .02 else "#FF4B2E" if t > 0 else "#C3CEDA"), 1); b.inputs["Emission Strength"].default_value = 1.5 * one if keep and one > .02 else .55 * math.exp(-t * 1.5) + .05 if t > 0 else .10 * (1 - .8 * one)
    pose(f); sparks(f)
    # governor: turns with the shaft until the jaws close, then stands
    bite = sm(f, BITE - 3, BITE + 3); zg = scroll(min(f, BITE + 2)); wheel.rotation_euler = (0, -zg / GR, 0); fast = min(1.2, max(0, v) / 5.5) * (1 - bite * .55)
    for k, o in enumerate(fly): a = k * math.pi + .5; r = .135 + .10 * fast; o.location = (r * math.cos(a), -.06, r * math.sin(a)); o.rotation_euler = (0, -a + math.pi / 2 + .5 * fast, 0)
    for k, s in enumerate((-1, 1)): jaws[k].location = (RX + s * (.075 * (1 - bite) + .012), 0, GZ - .33)
    GOVb.inputs["Emission Strength"].default_value = .35 + 1.0 * fast * (1 - bite); JAWb.inputs["Emission Strength"].default_value = .45 + 2.6 * hit(f, BITE, 14) + .7 * bite
    p1 = np.column_stack([np.full(60, RX), np.full(60, -.012), -1.62 + (BZ + zg) % (GZ + 1.62)]); p2 = np.column_stack([np.full(60, GX + GR), np.full(60, -.012), GZ - (BZ + zg) % 18]); beads.set(np.concatenate([p1, p2]), .021, np.array(lin("#FFC65A")) * 2.2)
    # lever and wedges
    y = sm(f, YANK - 2, YANK + 12); up = sm(f, YANK + 6, SLAM + 3); grip = sm(f, SLAM, SLAM + 4); shake = grip * (1 - sm(f, GAP, STOP)) * .004 * math.sin(f * 2.6)
    back = sm(f, AGAIN, END - 14); y, up, grip = y * (1 - back), up * (1 - back), grip * (1 - back)
    ang = .22 - .62 * y; lever.location = (RX, 0, BZ0 - .30 + .15 * y); lever.rotation_euler = (0, ang, 0); clip.location = (RX, 0, BZ0 - .30 + .15 * y)
    for o, sx, sd in wedges: o.location = (sx * 1.14 + sd * (.0275 + .032 * (1 - up)) + shake, 0, BZ0 - .13 + .145 * up)
    WEDGEb.inputs["Emission Strength"].default_value = .45 + 1.5 * grip * (1 - .6 * sm(f, STOP, STOP + 30)); AMBb.inputs["Emission Strength"].default_value = .4 + 1.6 * hit(f, YANK, 7)
    burst = (f < BACK) * 60 * math.exp(-f / 14) + (f >= ALL + 4) * (f < ALL + 60) * 80 * math.exp(-(f - ALL - 4) / 7); slide = sm(f, SLAM, SLAM + 3) * (1 - sm(f, GAP - 2, GAP + 8)); HOT.location = (1.0, -.45, BZ0 + .15) if f >= SLAM - 20 and f < AGAIN else (0, -.5, 2.3); hot.energy = slide * (13 + 5 * math.sin(f * 1.9)) if SLAM - 20 <= f < AGAIN else burst + (f > END - 9) * 60 * sm(f, END - 9, END)

act.animate(cam, update)
