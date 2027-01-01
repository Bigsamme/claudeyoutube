"""The cut-open underground city, one set for three acts. Units are metres, the cut face is y = 0, the ground z = 0, the lowest floor z = -85."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); sys.path[:0] = [os.path.join(R, "templates", "blender")]
from kit import *
from extras import box, merge, struts, bloom
from rig import Act, Hold
_rev = revolve
def revolve(p, n=96): return _rev(p, n=n)[:2]
rg = np.random.default_rng(11)
N, STEP, TOP = 18, 81.4 / 17, -3.6
floor = lambda k: TOP - (k - 1) * STEP                       # level 1..18
DOORX, HOUSE = 3.5, 7.5                                       # the basement's left wall, the middle of the house
SHAFTS = [(-13.4, 78), (16.0, 83), (-1.2, 60), (24.0, 44)]

# ---------------------------------------------------------------- the rooms: boxes with round tops, joined as one distance field
ROOM4 = [(-20, -15.5, 3.0), (-14.5, -9, 3.1), (-8, -1.5, 3.1), (-.5, 5, 3.1), (6.2, 14.5, 4.0)]  # chisel room, kitchen, stable, wine press, church
rooms, stairs, halls = [], [], []                             # (level, x0, x1, height)
for k in range(1, N + 1):
    if k == 1: rooms += [(1, -1.7, 2.9, 2.75), (1, -7.6, -3.0, 2.7), (1, -17, -9.4, 2.6), (1, 13, 21, 2.6)]; halls += [(1, -3.4, -1.3), (1, -9.8, -7.2)]; continue
    if k == 2: rooms += [(k, -18.9, -10.6, 3.0), (k, -9.4, -1.8, 3.1), (k, .2, 8, 3.2), (k, 9.6, 21, 3.2)]; halls += [(k, -26.5, -18.3), (k, -11, -9), (k, -2.2, .6), (k, 7.6, 10)]; continue
    if k == 4: rooms += [(k, *q) for q in ROOM4]; halls += [(k, -15.9, -14.1), (k, -9.4, -7.6), (k, -1.9, -.1), (k, 4.6, 6.6), (k, 14.1, 17)]; rooms.append((k, 16.6, 25, 2.9)); continue
    if k == N: rooms += [(k, -14, 13, 3.9), (k, -25, -16.5, 2.9), (k, 15, 25, 2.9)]; halls += [(k, -17, -13.5), (k, 12.5, 15.5)]; continue
    x = -26.5 + rg.uniform(0, 2.5) + (3 if k > 14 else 0)
    while x < 22:
        w = rg.uniform(5, 10.5); w = min(w, 27 - x); rooms.append((k, x, x + w, rg.uniform(2.8, 3.6)))
        g = rg.uniform(1.0, 2.4)
        if x + w + g < 23 and rg.random() < .75: halls.append((k, x + w - .4, x + w + g + .4))
        x += w + g
for k in range(1, N):
    a = -8.5 if k % 2 else -4.0; b = -4.0 if k % 2 else -8.5; stairs.append((a, floor(k), b, floor(k + 1)))
    if k > 3 and k % 3 == 0: stairs.append((9.5, floor(k), 13.5, floor(k + 1)))
stairs.append((-31.5, .2, -24.6, floor(2)))  # the way in from the plain
D = .11; xs, zs = np.arange(-35, 29, D), np.arange(-88, 1.0, D); X, Z = np.meshgrid(xs, zs)
sd = np.full(X.shape, 9.0)
def hull(x0, x1, z0, h, r):
    cx, hw = (x0 + x1) / 2, (x1 - x0) / 2; q = np.maximum(np.abs(X - cx) - (hw - r), 0); up = np.maximum(Z - (z0 + h - r), 0)
    side = np.where(Z > z0 + h - r, np.hypot(q, up) - r, np.abs(X - cx) - hw); return np.maximum(side, z0 - Z)
for k, a, b, h in rooms: sd = np.minimum(sd, hull(a, b, floor(k), h, min(1.5, h * .55, (b - a) / 2 - .1)))
for k, a, b in halls: sd = np.minimum(sd, hull(a, b, floor(k), 2.75 if a < -26 else 1.85, .6))
for ax, az, bx, bz in stairs:
    d = np.array([bx - ax, bz - az]); L = d @ d; t = np.clip(((X - ax) * d[0] + (Z - az - .95) * d[1]) / L, 0, 1); sd = np.minimum(sd, np.maximum(np.hypot(X - ax - t * d[0], Z - az - .95 - t * d[1]) - .85, bz - Z))
for x, deep in SHAFTS: sd = np.minimum(sd, np.maximum(np.abs(X - x) - .5, np.maximum(-deep - Z, Z - 3)))
wob = .1 * np.sin(X * 1.9 + 3 * np.sin(Z * .7)) * np.sin(Z * 2.3 + X * .6) + .05 * np.sin(X * 5.1 + Z * 3.3); 
sd = sd + wob * .7; sd = np.minimum(sd, np.maximum(np.abs(X - 3.15) - .55, np.maximum(floor(1) + .1 - Z, Z - floor(1) - 2.45)))  # the gap the stones close
basement = hull(DOORX, 11.4, TOP + .15, 2.9, .12); sd = np.where(np.abs(basement) < 1.0, np.minimum(np.where(X < DOORX + .3, sd, 9), basement), np.minimum(sd, basement))
for px in (-8, -2.5, 3, 8): sd = np.maximum(sd, .55 + .25 * np.abs(Z - floor(N) - 1.7) - np.abs(X - px)) if False else np.where((np.abs(X - px) < 3) & (Z < floor(N) + 4.4), np.maximum(sd, (.5 + .16 * (Z - floor(N) - 1.6) ** 2) - np.abs(X - px)), sd)

def loops(F):
    """marching squares: closed contours of F = 0, F < 0 is air"""
    E, h, w = {}, *F.shape; s = F < 0
    code = s[:-1, :-1] * 1 + s[:-1, 1:] * 2 + s[1:, 1:] * 4 + s[1:, :-1] * 8
    T = {1: [(3, 0)], 2: [(0, 1)], 3: [(3, 1)], 4: [(1, 2)], 5: [(3, 2), (1, 0)], 6: [(0, 2)], 7: [(3, 2)], 8: [(2, 3)], 9: [(2, 0)], 10: [(0, 3), (2, 1)], 11: [(2, 1)], 12: [(1, 3)], 13: [(1, 0)], 14: [(0, 3)]}
    key = lambda i, j, e: [("h", i, j), ("v", i, j + 1), ("h", i + 1, j), ("v", i, j)][e]
    def at(k):
        t, i, j = k; a = F[i, j]; b = F[i, j + 1] if t == "h" else F[i + 1, j]; u = a / (a - b) if a != b else .5
        return (xs[j] + (u * D if t == "h" else 0), zs[i] + (0 if t == "h" else u * D))
    for i, j in zip(*np.nonzero((code > 0) & (code < 15))):
        for a, b in T[int(code[i, j])]: E[key(i, j, a)] = key(i, j, b)
    out = []
    while E:
        a, b = E.popitem(); L = [a]
        while b != a and b in E: L.append(b); b = E.pop(b)
        if len(L) > 12: out.append(np.array([at(p) for p in L]))
    return out

def thin(P, eps=.018):
    """fewer points on straight parts"""
    keep = [0]
    for i in range(1, len(P) - 1):
        a, b = P[keep[-1]], P[i + 1]; d = b - a; n = np.hypot(*d) or 1
        if np.any(np.abs((P[keep[-1]:i + 1, 0] - a[0]) * d[1] - (P[keep[-1]:i + 1, 1] - a[1]) * d[0]) / n > eps): keep.append(i)
    return P[keep]

SKYC = ("#0B1633", "#24406F", "#C97B5C", "#FFC58A")
hill = lambda x: .25 * np.sin(x * .13) + .12 * np.sin(x * .37 + 1) - .1 * np.exp(-((x - 7.5) / 8) ** 2)

class City:
    def __init__(s, spp=40):
        s.sc, s.c = setup("EEVEE", samples=int(os.environ.get("SPP", spp)), look="AgX - Medium High Contrast", exposure=.35); s.sc.eevee.use_raytracing = False
        s.world(); s.rock(); s.surface(); s.house(); s.lamps(); s.man(); s.folk()
        s.cam = camera(s.sc, (0, -200, -40), (0, 0, -40)); s.cam.data.clip_end = 2000; s.cam.data.clip_start = .5
        bloom(s.sc, 1.1, 6)
    def world(s):
        t = NT(s.sc.world.node_tree); g = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
        r = t.n("ShaderNodeValToRGB", {0: t.math("MULTIPLY_ADD", g, 2.2, .3)}); e = r.color_ramp.elements
        for i, (p, c) in enumerate([(.27, SKYC[3]), (.36, SKYC[2]), (.6, SKYC[1]), (1, SKYC[0])]):
            q = e[i] if i < 2 else e.new(p); q.position = p; q.color = (*lin(c), 1)
        lp = t.n("ShaderNodeLightPath").outputs["Is Camera Ray"]; t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {0: r.outputs[0], 1: t.math("MULTIPLY_ADD", lp, .55, .4)}).outputs[0]})
        s.keys = [(o, o.data.energy) for o in (softbox(s.sc, *a) for a in [((-60, -120, 60), (0, 0, -35), 70, 125000, "#8FAEE8"), ((90, -60, 40), (0, 0, -10), 50, 34000, "#FFB37A")])]
    def stone(s):
        """tuff: cool layered brown on the cut face, honey inside"""
        m, t = new_mat("tuff"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; q = t.n("ShaderNodeSeparateXYZ", {0: P}); y, z = q.outputs[1], q.outputs[2]
        n1 = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": .16, "Detail": 6.0}).outputs[0]; n2 = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": 1.7, "Detail": 8.0, "Roughness": .7}).outputs[0]
        lay = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", q.outputs[0], .02), 1: 0.0, 2: t.math("MULTIPLY_ADD", n1, 1.6, t.math("MULTIPLY", z, .38))}).outputs[0], "Scale": 1.0, "Detail": 3.0}).outputs[0]
        r = t.n("ShaderNodeValToRGB", {0: t.math("MULTIPLY_ADD", n2, .35, t.math("MULTIPLY", lay, .75))}); e = r.color_ramp.elements
        for i, (p, c) in enumerate([(.34, "#3B302C"), (.48, "#6A5140"), (.56, "#8C6B4E"), (.7, "#4F4038")]): w = e[i] if i < 2 else e.new(p); w.position = p; w.color = (*lin(c), 1)
        inn = t.n("ShaderNodeValToRGB", {0: n2}); e = inn.color_ramp.elements; e[0].position, e[0].color, e[1].position, e[1].color = .3, (*lin("#B08455"), 1), .7, (*lin("#E9C48C"), 1)
        k = t.n("ShaderNodeMapRange", {0: y, 1: .03, 2: .3}, clamp=True).outputs[0]; mx = t.n("ShaderNodeMix", {0: k, 6: r.outputs[0], 7: inn.outputs[0]}, data_type="RGBA").outputs[2]
        chis = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeVectorMath", {0: P, 1: (3.0, 3.0, 9.0)}, operation="MULTIPLY").outputs[0], "Scale": 1.0, "Detail": 3.0}).outputs[0]
        fine = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": 9.0, "Detail": 6.0, "Roughness": .75}).outputs[0]; peb = t.n("ShaderNodeTexVoronoi", {"Vector": P, "Scale": 2.6}).outputs[0]
        b = t.n("ShaderNodeBump", {"Height": t.math("ADD", t.math("ADD", n2, t.math("MULTIPLY", chis, .6)), t.math("ADD", t.math("MULTIPLY", fine, .55), t.math("MULTIPLY", peb, .35))), "Strength": .9, "Distance": .16}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": mx, "Roughness": .95, "Normal": b, "Specular IOR Level": .1}).outputs[0]}); return m
    def rock(s):
        s.tuff = s.stone(); cu = bpy.data.curves.new("rock", "CURVE"); cu.dimensions, cu.fill_mode, cu.extrude, cu.bevel_depth, cu.bevel_resolution = "2D", "BOTH", 2.5, .05, 1
        F = sd.copy(); F[-1, :] = 9; F[0, :] = 9; F[:, 0] = F[:, -1] = 9; F[zs > .5] = np.where(np.abs(F[zs > .5]) < 9, 1, 1)
        for x, _ in SHAFTS: pass
        ex = np.linspace(-70, 70, 180); edge = np.array([*[(x, hill(x)) for x in ex], (70, -130), (-70, -130)])
        L = [thin(p) for p in loops(np.where(Z > hill(X) - .35, 1.0, F))]
        for P in [edge, *L]:
            sp = cu.splines.new("POLY"); sp.points.add(len(P) - 1); sp.points.foreach_set("co", np.c_[P, np.zeros(len(P)), np.ones(len(P))].ravel()); sp.use_cyclic_u = True
        ob = link(bpy.data.objects.new("rock", cu), s.c); ob.rotation_euler = (math.pi / 2, 0, 0); ob.location = (0, 2.5, 0); cu.materials.append(s.tuff)
        s.back = mesh_obj("back", [(-70, 4.95, -130), (70, 4.95, -130), (70, 4.95, -.5), (-70, 4.95, -.5)], [(0, 1, 2, 3)], s.c, s.tuff, smooth=False)
        # doorways and niches cut into the back walls
        dark = pbr("dark", "#120B08", .95)[0]; nic = pbr("niche", "#7A5836", .95)[0]; V = {0: [], 1: []}
        for k, a, b, h in rooms:
            for x in np.arange(a + 1.2, b - 1, 2.1):
                kind = rg.integers(0, 4); w, hh, z0 = ((.5, 1.75, 0) if kind == 0 else (.32, .6, 1.05)); 
                if kind > 2: continue
                arc = [(x - w, floor(k) + z0), (x + w, floor(k) + z0), *[(x + w * math.cos(u), floor(k) + z0 + hh - w + w * math.sin(u)) for u in np.linspace(0, math.pi, 9)]]
                V[0 if kind == 0 else 1].append(([(p, 4.9, q) for p, q in arc], [tuple(range(len(arc)))]))
        for i, m in ((0, dark), (1, nic)):
            if V[i]: mesh_obj("niches", *merge(V[i]), s.c, m, smooth=False)
        st = pbr("step", "#9A754C", .95)[0]; parts = []
        for ax, az, bx, bz in stairs:
            for u in np.linspace(.06, .94, 11): parts.append(box((ax + (bx - ax) * u, 2.6, az + (bz - az) * u - .14), (.5, 4.6, .34)))
        mesh_obj("steps", *merge(parts), s.c, st, smooth=False)
    def surface(s):
        gx, gy = np.linspace(-260, 260, 150), 5 + 420 * np.linspace(0, 1, 90) ** 2.2; A, B = np.meshgrid(gx, gy); rr = np.random.default_rng(3); H = hill(A) + 0
        for _ in range(26): kx, ky, p = rr.normal(0, .03), rr.normal(0, .03), rr.uniform(0, 6); H += .5 * np.sin(A * kx + B * ky + p) * np.clip((B - 5) / 60, 0, 1)
        H += np.clip((B - 150) / 270, 0, 1) ** 1.5 * (12 + 9 * np.sin(A * .021 + 1) + 5 * np.sin(A * .05))
        A2 = np.vstack([gx, A]); B2 = np.vstack([np.zeros_like(gx), B]); H2 = np.vstack([hill(gx), H]); n = len(gx); m = len(A2)
        m1, t = new_mat("ground"); P = t.n("ShaderNodeNewGeometry").outputs["Position"]; r = t.n("ShaderNodeValToRGB", {0: t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": .35, "Detail": 7.0}).outputs[0]}); e = r.color_ramp.elements
        e[0].position, e[0].color, e[1].position, e[1].color = .35, (*lin("#97784C"), 1), .65, (*lin("#DDBB80"), 1); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": r.outputs[0], "Roughness": 1.0}).outputs[0]})
        mesh_obj("ground", np.c_[A2.ravel(), B2.ravel(), H2.ravel()], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(m - 1) for i in range(n - 1)], s.c, m1)
        cone = pbr("cone", "#B98F6B", 1)[0]
        for _ in range(34):
            y = rr.uniform(45, 230); x = rr.uniform(-.42, .42) * (y + 200) * .5; h = rr.uniform(6, 17); 
            if abs(x - 8) < 9 or (-78 < x < -34 and y < 112): continue
            V, Fc = revolve([(.02, h), (.10 * h, h * .93), (.13 * h, h * .82), (.09 * h, h * .78), (.16 * h, h * .45), (.24 * h, h * .1), (.3 * h, -3), (.01, -3)], n=22); V = np.array(V); V[:, 0] *= 1 + .12 * np.sin(V[:, 2] * 1.3); ob = mesh_obj("cone", V, Fc, s.c, cone); ob.location = (x, y, 0)
        grass = pbr("shrub", "#5E6A3A", 1)[0]
        for _ in range(60):
            v, f = ico(2); x = rr.uniform(-40, 40); q = rr.uniform(.12, .45)
            if abs(x - HOUSE) < 6: continue
            ob = mesh_obj("shrub", np.array(v) * (q * 1.4, q, q * .8), f, s.c, grass); y = rr.uniform(.6, 25); ob.location = (x, y, hill(x) + .1)
        for x, _ in SHAFTS:  # the collars of the shafts
            wall = pbr("collar", "#A88E6C", 1)[0]
            for q in (-.72, .72): mesh_obj("collar", *box((x + q, .9, hill(x) + .28), (.4, 1.7, .7)), s.c, wall, smooth=False)
            mesh_obj("hole", *box((x, .5, hill(x) - .22), (1.02, 1.3, .52)), s.c, pbr("pit", "#0A0706", 1)[0], smooth=False)
    def house(s):
        w, t, b = pbr("wall", "#D8C6A4", .95); no = t.n("ShaderNodeTexBrick", {"Vector": t.n("ShaderNodeCombineXYZ", {0: t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[0], 1: t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]}).outputs[0], "Color1": (*lin("#D9C7A6"), 1), "Color2": (*lin("#BFA782"), 1), "Mortar": (*lin("#8E7759"), 1), "Scale": 1.5, "Mortar Size": .012}); t.t.links.new(no.outputs[0], b.inputs["Base Color"])
        roof, wood = pbr("roof", "#A4492E", .9)[0], pbr("wood", "#5B3A24", .8)[0]; g = hill(HOUSE); X0, X1, Y0, Y1, H = 3.2, 11.8, .5, 6.5, 3.4
        gable = [(X0, Y0, g - .3), (X1, Y0, g - .3), (X1, Y0, g + H), (X0, Y0, g + H), (X0, Y1, g - .3), (X1, Y1, g - .3), (X1, Y1, g + H), (X0, Y1, g + H)]
        mesh_obj("walls", gable, [(0, 1, 2, 3), (5, 4, 7, 6), (1, 5, 6, 2), (4, 0, 3, 7)], s.c, w, smooth=False)
        z1, zr = g + H, g + H + 2.1; ym = 3.5; o = .55; mesh_obj("roof", [(X0 - o, Y0 - o, z1 - .3), (X1 + o, Y0 - o, z1 - .3), (X1 + o, ym, zr), (X0 - o, ym, zr), (X1 + o, Y1 + o, z1 - .3), (X0 - o, Y1 + o, z1 - .3), (X0 - o, Y0 - o, z1 - .5), (X1 + o, Y0 - o, z1 - .5)], [(0, 1, 2, 3), (3, 2, 4, 5), (6, 7, 1, 0)], s.c, roof, smooth=False)
        tiles = [box((x, (Y0 - o + ym) / 2, (z1 - .3 + zr) / 2 + .04), (.09, 1, 1)) for x in ()]
        mesh_obj("chim", *box((10.2, 4, zr - .2), (.7, .7, 1.6)), s.c, w, smooth=False)
        s.glow, tt = new_mat("window"); s.win = Clock(); tt.n("ShaderNodeOutputMaterial", {0: tt.n("ShaderNodeEmission", {"Color": (*lin("#FFB45A"), 1), "Strength": s.win.of(tt)}).outputs[0]}); s.win.set(3)
        for x in (5.0, 9.9): 
            mesh_obj("pane", *box((x, .47, g + 1.95), (1.15, .05, 1.2)), s.c, s.glow, smooth=False)
            mesh_obj("frame", *merge([box((x, .42, g + 1.95), (.07, .1, 1.2)), box((x, .42, g + 1.95), (1.15, .1, .07)), box((x, .42, g + 1.3), (1.5, .3, .12)), box((x - .62, .42, g + 1.95), (.1, .12, 1.35)), box((x + .62, .42, g + 1.95), (.1, .12, 1.35)), box((x, .42, g + 2.6), (1.35, .12, .1))]), s.c, wood, smooth=False)
        mesh_obj("door", *box((7.45, .44, g + 1.0), (1.05, .12, 2.15)), s.c, wood, smooth=False)
        # the basement: whitewash, shelf, bulb
        z = TOP + .15; lime = pbr("lime", "#CFC9BB", .95)[0]
        mesh_obj("bback", *box((7.45, 4.8, z + 1.45), (7.9, .1, 2.9)), s.c, lime, smooth=False); mesh_obj("bfloor", *box((7.45, 2.4, z + .03), (7.9, 4.9, .06)), s.c, pbr("bf", "#7C7468", .95)[0], smooth=False)
        rb = np.random.default_rng(5); s.stones = []; sm = [pbr("wst%d" % i, c, .95)[0] for i, c in enumerate(["#B9AE9A", "#A3977F", "#C9BFAC"])]
        for i in range(8):
            for j in range(5):
                for q in range(2):
                    o = mesh_obj("stone", *box((0, 0, 0), (.36 + rb.uniform(-.03, .03), .98 + rb.uniform(-.03, .03), .3)), s.c, sm[rb.integers(0, 3)], smooth=False); m = o.modifiers.new("b", "BEVEL"); m.width = .035
                    s.stones.append((o, np.array((2.98 + .38 * q, .45 + j * 1.0 + .5 * (i % 2) - .25, floor(1) + .3 + i * .315)), rb.uniform(-1, 1, 6)))
        s.wall(0)
        mesh_obj("shelf", *merge([box((9.9, 4.2, z + .9), (2.2, .9, .08)), box((9.9, 4.2, z + 1.6), (2.2, .9, .08)), box((8.85, 4.2, z + .95), (.08, .8, 1.9)), box((10.95, 4.2, z + .95), (.08, .8, 1.9))]), s.c, wood, smooth=False)
        jar = [(.01, .5), (.09, .5), (.08, .42), (.17, .28), (.15, .05), (.1, 0), (.01, 0)]
        for i, x in enumerate((9.2, 9.7, 10.3)): o1 = mesh_obj("jar", *revolve(jar, n=16), s.c, pbr("clay", "#A65A35", .7)[0]); o1.location = (x, 4.1, z + (.94 if i % 2 else 1.64))
        L = bpy.data.lights.new('probe', 'POINT'); L.energy, L.color, L.shadow_soft_size = 0, lin('#FFD9A8'), .3; s.probe = link(bpy.data.objects.new('probe', L), s.c)
        s.bulb, _, bb = pbr("bulb", "#FFFFFF", .5, Emission_Color=(*lin("#FFD9A0"), 1), Emission_Strength=9.0); v, f = ico(2); mesh_obj("bulb", np.array(v) * .09 + (6.4, 1.6, z + 2.35), f, s.c, s.bulb)
        L = bpy.data.lights.new("bulb", "POINT"); L.energy, L.color, L.shadow_soft_size = 170, lin("#FFD3A0"), .1; o2 = link(bpy.data.objects.new("bulbl", L), s.c); o2.location = (6.4, 1.6, z + 2.2)
    def wall(s, t):
        """t: seconds since the blow, 0 = it stands. The middle falls out into the dark"""
        for o, p, q in s.stones:
            mid = math.hypot((p[1] - 1.6) / 1.9, (p[2] - floor(1) - 1.25) / 1.15) < 1 or p[1] < 1.2; g = max(0.0, t - .05 * abs(q[5])) if mid else 0; v = np.array((-2.6 - 1.6 * abs(q[0]), .5 * q[1], 1.0 + 1.3 * q[2])); z0 = floor(1) + .15
            T = (v[2] + math.sqrt(v[2] ** 2 + 19.6 * max(0, p[2] - z0))) / 9.8 if mid else 1; u = min(g, T); w = p + v * u - np.array((0, 0, 4.9 * u * u)); w[0] += -.35 * (1 - math.exp(-3 * max(0, g - T))); o.location = w; o.rotation_euler = tuple(q[3:6] * 5 * u)
    def lamps(s):
        s.L = []; v, f = ico(1); v = np.array(v); col = lin("#FF9A3C")
        for k, a, b, h in rooms:
            n = max(1, round((b - a) / 5.5))
            for i in range(n):
                x = a + (b - a) * (i + .5) / n; z = floor(k) + min(1.9, h * .62); m, t = new_mat("flame"); ck = Clock(); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (*lin("#FFC46B"), 1), "Strength": ck.of(t)}).outputs[0]})
                mesh_obj("flame", v * (.09, .09, .15) + (x, 4.4, z), f, s.c, m); l = bpy.data.lights.new("lamp", "POINT"); l.color, l.shadow_soft_size, l.use_shadow, l.use_custom_distance, l.cutoff_distance = col, .25, False, True, 5.2
                o = link(bpy.data.objects.new("lamp", l), s.c); o.location = (x, 2.0, z); s.L.append((k, x, l, ck, 70 + 26 * h, rg.uniform(0, 6)))
    def light(s, f, on, dim=1.0):
        """on(level, x) = 0..1; the light from outside sinks with the lamps"""
        q0 = max(on(k, x) for k in (1, 9, 18) for x in (0,)); [setattr(o.data, "energy", e * mix(dim, 1, q0)) for o, e in s.keys]
        for k, x, l, ck, e, p in s.L:
            q = max(0.0, min(1.0, on(k, x))); w = q * (1 + .06 * math.sin(f * .5 + p) + .04 * math.sin(f * 1.13 + 2 * p)); l.energy = e * w; ck.set(16 * w + .02)
    def folk(s):
        cl = [pbr("c%d" % i, c, .9)[0] for i, c in enumerate(["#8A2F2A", "#2F4F6B", "#C98B34", "#5C6B3A", "#6B4A63", "#D7C6A6"])]; skin = pbr("skin", "#C88E68", .7)[0]
        v, f = ico(2); v = np.array(v); s.me = []
        for c in cl:
            robe = revolve([(.01, 1.46), (.09, 1.45), (.2, 1.36), (.17, 1.0), (.21, .6), (.27, .03), (.01, .02)], n=14); arms = struts([((.17, 0, 1.33), (.27, -.12, .95)), ((.27, -.12, .95), (.12, -.3, 1.0)), ((-.17, 0, 1.33), (-.27, -.12, .95)), ((-.27, -.12, .95), (-.1, -.3, 1.0))], .055)
            hood = (v * (.125, .13, .15) + (0, .02, 1.63), f); o = mesh_obj("body", *merge([robe, arms, hood]), s.c, c); fc = mesh_obj("face", *merge([(v * (.095, .1, .125) + (0, -.05, 1.6), f)]), s.c, skin); s.me.append((o.data, fc.data)); o.hide_render = fc.hide_render = True
        wool, leg = pbr("wool", "#E6DDC8", 1)[0], pbr("leg", "#3A2B22", 1)[0]
        sh = mesh_obj("sheep", *merge([(v * (.42, .23, .27) + (0, 0, .6), f), (v * (.2, .18, .2) + (.3, 0, .68), f)]), s.c, wool); hd = mesh_obj("sheeph", *merge([(v * (.16, .1, .12) + (.52, 0, .78), f), *[struts([((x, y, .5), (x, y, 0))], .035) for x in (-.25, .25) for y in (-.1, .1)]]), s.c, leg); sh.hide_render = hd.hide_render = True; s.P = []
        def put(ms, x, y, z, turn, k=1.0):
            for me in ms: o = link(bpy.data.objects.new("p", me), s.c); o.location, o.rotation_euler, o.scale = (x, y, z), (0, 0, turn), (k, k, k); s.P.append((o, x, z, turn, rg.uniform(0, 6)))
        for i, (k, a, b, h) in enumerate(rooms):
            if k == 1 or (k == 4 and a < 15) or (k == 2 and a < -10): continue
            if (i % 6 == 3) and k < 9:
                for x in np.arange(a + 1, b - .8, 1.15): put((sh.data, hd.data), x, rg.uniform(1, 3), floor(k), rg.uniform(-.6, .6) + (math.pi if rg.random() < .5 else 0))
                continue
            for x in np.arange(a + .9, b - .7, 1.35 if k == N else 1.8):
                if rg.random() < .72: put(s.me[rg.integers(0, 6)], x + rg.uniform(-.4, .4), rg.uniform(.7, 3.4), floor(k), rg.uniform(-1.6, 1.6), rg.uniform(.82, 1.05) if rg.random() < .8 else .6)
            if False: pass
            jarm = s.__dict__.get("jar") or s.__dict__.setdefault("jar", mesh_obj("jj", *revolve([(.01, .75), (.12, .75), (.1, .64), (.25, .42), (.22, .08), (.12, 0), (.01, 0)], n=16), s.c, pbr("clay2", "#9C5533", .75)[0]))
            for x in rg.uniform(a + .6, b - .6, 3): o = link(bpy.data.objects.new("j", jarm.data), s.c); o.location = (x, 4.2, floor(k)); o.scale = [rg.uniform(.7, 1.3)] * 3
        s.jar.hide_render = True; s.furnish(put, sh, hd, cl, skin)
        # the last people on the road
        s.walk = []
        for i in range(13): 
            ms = s.me[i % 6]; q = [link(bpy.data.objects.new("w", me), s.c) for me in ms]; b = mesh_obj("sack", v * (.24, .2, .26) + (0, .24, 1.2), f, s.c, cl[5]); s.walk.append((q + [b], i * 1.25 + rg.uniform(-.2, .2), rg.uniform(.7, 2.4), rg.uniform(.85, 1.05) if i % 4 else .62))
    def crowd(s, f, living=True, road=None):
        for o, x, z, turn, p in s.P: o.hide_render = not living; o.rotation_euler[2] = turn + .22 * math.sin(f * .05 + p); o.location[0] = x + .1 * math.sin(f * .031 + 2 * p)
        for o in [s.cutr, *s.cutr.children_recursive, *s.tread, *s.chips, s.ofire]: o.hide_render = not living
        s.oven.energy = 34 * living
        for q, dx, y, k in s.walk:
            for o in q:
                o.hide_render = road is None
                if road is not None: x = -2 + dx - 10 - road; o.location = (x, y, hill(x) + .05 + .05 * abs(math.sin(f * .28 + dx * 3))); o.scale = (k,) * 3; o.rotation_euler = (0, .05 * math.sin(f * .28 + dx * 3), -math.pi / 2)
    def worker(s, at, col=("#E9E4D8", "#3B4458", "#2A1B14"), tool="sledge", flip=False, size=1.0, helmet=False):
        """a person with arms that swing (or push), facing -x; returns pose(k): 0 raised, 1 on the wall"""
        v, f = ico(2); v = np.array(v); root = link(bpy.data.objects.new("worker", None), s.c); root.location = at; root.scale = (size,) * 3; root.rotation_euler = (0, 0, math.pi if flip else 0)
        sk, sh, tr, hr = pbr("ms", "#D49A74", .7)[0], pbr("mshirt", col[0], .9)[0], pbr("mt", col[1], .9)[0], pbr("mh", col[2], .9 if not helmet else .35, .8 * helmet)[0]; P = lambda n, m, mt, par=root: mesh_obj(n, *m, s.c, mt, parent=par); y = -.03
        P("legs", merge([struts([((-.28, -.1, .06), (-.14, -.09, .48)), ((-.14, -.09, .48), (.02, -.06, .92)), ((.3, .1, .06), (.2, .1, .5)), ((.2, .1, .5), (.05, .06, .92))], .085, 12), (v * (.17, .16, .13) + (.03, 0, .92), f), (v * (.09, .09, .09) + (-.14, -.09, .48), f), (v * (.09, .09, .09) + (.2, .1, .5), f)]), tr)
        P("boots", merge([(v * (.16, .07, .07) + (-.33, -.1, .06), f), (v * (.16, .07, .07) + (.26, .1, .06), f)]), pbr("boot", "#2A1B14", .9)[0])
        T = P("torso", merge([(v * (.17, .2, .33) + (0, 0, .3), f), (v * (.12, .22, .11) + (0, 0, .5), f)]), sh); T.location = (.03, 0, .92)
        P("mhead", merge([(v * (.1, .09, .13) + (-.03, 0, .77), f), (v * (.03, .02, .03) + (-.135, 0, .755), f), struts([((0, 0, .55), (-.02, 0, .7))], .05)]), sk, T); P("mhair", (v * ((.105, .1, .11) if not helmet else (.125, .12, .13)) + (.012, 0, .83), f), hr, T)
        A = P("marm", struts([((0, -.2, 0), (-.27, -.14, -.05)), ((-.27, -.14, -.05), (-.5, -.02, .06)), ((0, .2, 0), (-.27, .14, -.05)), ((-.27, .14, -.05), (-.42, .02, .0))], .05, 10), sh, T); A.location = (0, 0, .5)
        P("hands", merge([(v * .055 + (-.52, -.02, .07), f), (v * .055 + (-.44, .02, 0), f)]), sk, A)
        if tool:
            L, w = (1.12, (.13, .13, .32)) if tool == "sledge" else (.8, (.06, .06, .5)); P("handle", struts([((-.3, 0, -.06), (-L, 0, .34 * L / 1.12))], .025), pbr("hw", "#8A5C34", .7)[0], A); h = P("hammer", box((0, 0, 0), w), pbr("hs", "#4A4F57", .35, .8)[0], A); h.location = (-L, 0, .34 * L / 1.12); h.rotation_euler = (0, -.45, 0)
        def pose(k): A.rotation_euler = (0, mix(1.25, -.42, k), 0); T.rotation_euler = (0, mix(.12, -.3, k), 0)
        pose(0); return pose, root
    def man(s): s.swing, s.manr = s.worker((4.95, 1.5, TOP + .2))
    def host(s, on):
        for o in [s.manr, *s.manr.children_recursive]: o.hide_render = not on
    def furnish(s, put, sheep, sheeph, cl, skin):
        """level 4, room by room; level 2, the tunnel with the stone door; the riders"""
        z = floor(4); v, f = ico(2); v = np.array(v); y0 = 4.85; stone = pbr("cutstone", "#C79F6C", .95)[0]; clay = pbr("clay3", "#A8613A", .8)[0]; wood = pbr("wood2", "#6B4527", .85)[0]; M = lambda m, mt, n="prop": mesh_obj(n, *m, s.c, mt, smooth=False); S = lambda m, mt, n="prop": mesh_obj(n, *m, s.c, mt)
        def glow(name, col, k): m, t = new_mat(name); t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (*lin(col), 1), "Strength": k}).outputs[0]}); return m
        fire = glow("fire", "#FF8A2A", 4.0)
        s.cut, s.cutr = s.worker((-18.75, 1.6, z), ("#8C5A33", "#5A4636", "#2A1B14"), "pick"); s.chips = [mesh_obj("chip", *box((0, 0, 0), (q, q * .8, q * .7)), s.c, stone, smooth=False) for q in rg.uniform(.04, .12, 26)]; s.chipv = rg.uniform(-1, 1, (26, 4))
        for _ in range(16): q = rg.uniform(.1, .3); o = M(box((0, 0, 0), (q, q, q * .7)), stone); o.location = (-19.4 + rg.uniform(-.2, .8), rg.uniform(.5, 4), z + q * .3); o.rotation_euler = (rg.uniform(0, 1), rg.uniform(0, 1), rg.uniform(0, 3))
        # kitchen: a domed oven, a table, pots
        S(revolve([(.01, 1.35), (.35, 1.28), (.75, .95), (.92, .5), (.95, 0), (.01, 0)], n=26), clay).location = (-13.3, 3.4, z); S((v * (.27, .1, .24) + (-13.3, 2.5, z + .33), f), fire); s.ofire = s.c.objects[-1]; L = bpy.data.lights.new("ov", "POINT"); s.oven = L; L.energy, L.color, L.use_shadow = 34, lin("#FF7A2A"), False; link(bpy.data.objects.new("ov", L), s.c).location = (-13.3, 1.7, z + .5)
        M(merge([box((-10.6, 3, z + .72), (1.7, .9, .08)), *[box((-10.6 + a, 3 + b, z + .35), (.08, .08, .7)) for a in (-.75, .75) for b in (-.35, .35)]]), wood)
        for a, b, k in ((-11.1, 3, .32), (-10.6, 3.1, .42), (-10.1, 2.9, .28)): S(revolve([(.3, .55), (.5, .3), (.42, 0), (.01, 0), (.01, .06), (.36, .08), (.44, .3), (.26, .55)], n=18), clay).location = (a, b, z + .77 - .0); bpy.context.view_layer.update()
        put(s.me[0], -12.1, 1.9, z, .9); put(s.me[2], -10.3, 1.6, z, -.4); put(s.me[5], -9.7, 2.2, z, -1.2, .62)
        # stable: a trough, a cow, sheep
        M(merge([box((-4.8, 4.1, z + .35), (4.6, .1, .55)), box((-4.8, 3.5, z + .35), (4.6, .1, .55)), box((-4.8, 3.8, z + .12), (4.6, .6, .12))]), stone); M(box((-4.8, 3.8, z + .5), (4.4, .5, .1)), pbr("hay", "#D9B24A", 1)[0])
        cow, dk = pbr("cow", "#8A5232", .9)[0], pbr("cowd", "#2E1C12", .9)[0]; C = (-3.4, 2.1, z)
        for m, mt in ((merge([(v * (.85, .38, .45) + (0, 0, 1.05), f), (v * (.36, .22, .3) + (-.85, 0, 1.25), f), (v * (.3, .16, .18) + (-1.2, 0, 1.22), f), struts([((x, y, 1.0), (x, y, .05)) for x in (-.55, .6) for y in (-.2, .2)], .09, 10)]), cow), (merge([(v * (.12, .14, .13) + (-1.46, 0, 1.17), f), struts([((-1.05, -.12, 1.42), (-1.1, -.34, 1.6)), ((-1.05, .12, 1.42), (-1.1, .34, 1.6)), ((.84, 0, 1.2), (.95, 0, .5))], .035)]), dk)): S(m, mt).location = C
        for x, y, a in ((-7.1, 2.2, .3), (-6.2, 1.3, 2.9), (-5.3, 2.5, .8), (-6.6, 3, 1.2), (-2.3, 1.2, 2.6)): put((sheep.data, sheeph.data), x, y, z, a)
        put(s.me[3], -7.6, 1.6, z, 1.2)
        # wine press: a raised basin with a spout, a vat below, somebody treading
        M(merge([box((1.2, 2.6, z + .45), (2.4, 2.4, .9)), box((1.2, 1.45, z + 1.05), (2.4, .12, .35)), box((.05, 2.6, z + 1.05), (.12, 2.4, .35)), box((2.35, 2.6, z + 1.05), (.12, 2.4, .35))]), stone); wine = pbr("wine", "#7A1230", .25)[0]; M(box((1.2, 2.6, z + 1.06), (2.2, 2.2, .1)), wine)
        M(box((2.62, 1.9, z + .72), (.1, .16, .66)), wine); S(revolve([(.42, .5), (.5, .5), (.46, 0), (.01, 0), (.01, .1), (.38, .4)], n=24), clay).location = (2.85, 1.9, z); S(revolve([(.4, .4), (.01, .41), (.01, .38)], n=24), wine).location = (2.85, 1.9, z)
        s.tread = [link(bpy.data.objects.new("tr", me), s.c) for me in s.me[1]]; put(s.me[4], 3.9, 1.7, z, -1.3)
        for x in (3.6, 4.2, 4.7): o = link(bpy.data.objects.new("j", s.jar.data), s.c); o.location = (x, 3.6, z); o.scale = [1.3] * 3
        # church: a cross in an arched niche, pillars, an altar, candles, a congregation
        nic = pbr("apse", "#8F6238", .95)[0]; arc = [(9.0, z + .02), (11.7, z + .02), *[(10.35 + 1.35 * math.cos(u), z + 2.0 + 1.35 * math.sin(u)) for u in np.linspace(0, math.pi, 17)]]; mesh_obj("apse", [(p, 4.9, q) for p, q in arc], [tuple(range(len(arc)))], s.c, nic, smooth=False)
        gl = pbr("cross", "#F6D79A", .8, Emission_Color=(*lin("#FFC66B"), 1), Emission_Strength=.12)[0]; M(merge([box((10.35, 4.8, z + 2.1), (.26, .12, 1.9)), box((10.35, 4.8, z + 2.45), (1.15, .12, .26))]), gl)
        M(merge([box((10.35, 4.2, z + .45), (1.7, .7, .9)), box((10.35, 4.2, z + .93), (1.95, .85, .1))]), stone)
        for x in (7.7, 13.0): S(revolve([(.42, 4.2), (.42, 3.0), (.26, 2.75), (.26, .4), (.4, .25), (.4, 0), (.01, 0), (.01, 4.2)], n=20), stone).location = (x, 3.6, z)
        for x in (9.75, 10.0, 10.7, 10.95): S(struts([((x, 4.1, z + .98), (x, 4.1, z + 1.25))], .03), pbr("wax", "#F4E9CF", .7)[0]); S((v * (.035, .035, .07) + (x, 4.1, z + 1.33), f), fire)
        for i in range(9): put(s.me[i % 6], 8.3 + (i % 5) * 1.0 + .3 * (i // 5), 1.0 + 1.2 * (i // 5), z, math.pi + rg.uniform(-.2, .2), rg.uniform(.8, 1))
        # level 2: the door. Rock leaves a gap 1.7 m wide at the front; the wheel waits behind it
        z = floor(2); M(merge([box((-19.2, 3.7, z + 1.4), (.7, 2.8, 3.0)), box((-19.2, 1.2, z + 2.45), (.7, 2.6, .8))]), s.tuff, "frame"); wh = revolve([(.17, -.24), (.95, -.24), (1.02, -.16), (1.02, .16), (.95, .24), (.17, .24)], n=48); V = np.array(wh[0]); V = np.c_[V[:, 2], V[:, 0], V[:, 1]]; V += np.c_[.007 * np.sin(V[:, 1] * 7 + V[:, 2] * 5), 0 * V[:, 0], 0 * V[:, 0]]; s.wheel = mesh_obj("wheel", V, wh[1], s.c, pbr("millstone", "#A99C8A", .95)[0]); s.wheel.modifiers.new("e", "EDGE_SPLIT")
        s.wheelm = mesh_obj("wmark", *merge([box((.25, .55 * math.cos(u), .55 * math.sin(u)), (.04, .16, .16)) for u in np.arange(6) * math.pi / 3]), s.c, pbr("mk", "#6E6252", 1)[0], smooth=False); s.wheelm.parent = s.wheel; s.door(0)
        s.push = [s.worker((-18.1, 3.3, z), ("#2F4F6B", "#5A4636", "#2A1B14"), None), s.worker((-17.5, 2.4, z), ("#8A2F2A", "#4A3B30", "#2A1B14"), None)]
        for _, o in s.push: o.rotation_euler = (0, 0, .95)
        put(s.me[4], -15.8, 2.2, z, -1.2); put(s.me[2], -14.9, 1.5, z, -1.4, .62); put(s.me[1], -14.3, 2.6, z, -1.3); put(s.me[3], -12.4, 2.0, z, -1.0)
        s.sold = [s.worker((-20.2 - .95 * i, 1.0 + .75 * (i % 2), z), ("#5B2020", "#33302E", "#8F959C"), None, flip=True, helmet=True) for i in range(4)]
        s.torch = []
        for i in range(3): x = -20.75 - 1.35 * i; S(struts([((x, .5, z + 1.1), (x + .05, .5, z + 1.62))], .03), wood); o = S((v * (.08, .08, .15) + (x + .05, .5, z + 1.72), f), fire); L = bpy.data.lights.new("to", "POINT"); L.energy, L.color, L.use_shadow = 55, lin("#FF8A3A"), False; q = link(bpy.data.objects.new("to", L), s.c); q.location = (x, .4, z + 1.75); s.torch.append((o, L))
        # riders
        hm = [pbr("h%d" % i, c, .8)[0] for i, c in enumerate(("#4A2E1E", "#2A211D", "#7A5236"))]; s.ride = []
        horse = merge([(v * (.8, .3, .36) + (0, 0, 1.2), f), (v * (.2, .15, .5) + (.72, 0, 1.6), f), (v * (.34, .12, .15) + (1.0, 0, 1.98), f), struts([((-.75, 0, 1.35), (-1.15, 0, .75))], .07)]); leg = struts([((0, 0, 0), (.06, 0, -.5)), ((.06, 0, -.5), (-.06, 0, -1.0))], .07)
        for i in range(17):
            m = hm[i % 3]; h = mesh_obj("horse", *horse, s.c, m); L = [mesh_obj("leg", *leg, s.c, m, parent=h) for _ in range(4)]
            for q, (x, y) in zip(L, ((.55, .16), (.55, -.16), (-.55, .16), (-.55, -.16))): q.location = (x, y, 1.08)
            for me in s.me[(i * 5) % 6]: o = link(bpy.data.objects.new("rd", me), s.c); o.parent = h; o.location = (-.05, 0, .95); o.rotation_euler = (0, 0, math.pi / 2)
            if i % 2 == 0: mesh_obj("tpole", *struts([((.2, -.25, 1.9), (.25, -.3, 2.95))], .035), s.c, wood, parent=h); mesh_obj("tf", v * (.16, .16, .3) + (.25, -.3, 3.15), f, s.c, fire, parent=h)
            s.ride.append((h, L, rg.uniform(-7, 7), i * 1.45 + rg.uniform(-.5, .5), rg.uniform(0, 6)))
        s.flee = [([link(bpy.data.objects.new("fl", me), s.c) for me in (s.me[i % 6] if i % 5 != 3 else (sheep.data, sheeph.data))], i * 1.15 + rg.uniform(-.2, .2), rg.uniform(.9, 2.6), i % 5 == 3, rg.uniform(.85, 1.05) if i % 4 else .62) for i in range(20)]
        s.raid(None); s.gate(False); s.work(0)
    def work(s, f):
        """the chisel, the falling chips, the treading"""
        u = (f % 22) / 22; s.cut(clamp01((u - .55) / .2) if u < .8 else 1 - (u - .8) / .2)
        for o, (a, b, c, d) in zip(s.chips, s.chipv):
            t = ((f + 22 * (1 + d) * .02 - 16.5) % 22) / 30; o.location = (-19.7 + (.6 + .5 * a) * t * 1.6, 1.6 + b * .5 * (1 + t), max(floor(4) + .05, floor(4) + 1.25 + c * .3 + 1.4 * t * (1 + c) - 4.9 * t * t)); o.rotation_euler = (9 * t * a, 9 * t * b, 0)
        for i, o in enumerate(s.tread): o.location = (1.2 + .25 * math.sin(f * .07), 2.6, floor(4) + 1.02 + .07 * abs(math.sin(f * .2))); o.rotation_euler = (0, .04 * math.sin(f * .2), .4 * math.sin(f * .05))
    def door(s, k, shake=0.0):
        """0: the wheel waits behind the rock, 1: it closes the gap"""
        y = mix(3.5, 1.12, k); s.wheel.location = (-18.55 + shake, y, floor(2) + 1.03); s.wheel.rotation_euler = ((y - 1.12) / 1.02, 0, 0)
    def gate(s, on, f=0, push=0.0):
        for _, o in s.sold + s.push:
            for q in [o, *o.children_recursive]: q.hide_render = not on
        for o, L in s.torch: o.hide_render = not on; L.energy = 55 * (1 + .2 * math.sin(f * .7)) * on
    def raid(s, f, t=0.0, down=0.0):
        """t: seconds the riders have ridden; down: how far (m) the villagers have run towards the hole"""
        for h, L, side, back, p in s.ride:
            for o in [h, *h.children_recursive]: o.hide_render = f is None
            if f is None: continue
            d = 10.5 * t - back + 4; a = np.array((-64.0, 92.0)); e = np.array((-46.0, 26.0)); u = (e - a) / np.linalg.norm(e - a); n = np.array((-u[1], u[0])); P = a + u * d + n * side * .8; w = f * .62 + p; h.location = (P[0], P[1], .35 + .16 * math.sin(w)); h.rotation_euler = (0, .07 * math.sin(w + 1), math.atan2(u[1], u[0]))
            for i, q in enumerate(L): q.rotation_euler = (0, .75 * math.sin(w + (0, .5, 2.6, 3.1)[i]), 0)
        for os_, dx, y, beast, k in s.flee:
            d = down - dx; x = -13 - d
            for o in os_:
                o.hide_render = f is None or d < -12
                if f is None: continue
                g = max(0.0, -30.2 - x); xx = max(x, -30.2) if g <= 0 else -30.2 + g * .64; zz = hill(xx) + .02 if g <= 0 else .2 - (g * .64 + 1.0) * (floor(2) - .2) / -6.9 * 1.0
                if zz < floor(2) + .3: o.hide_render = True
                o.location = (xx, y, zz + .09 * abs(math.sin(f * .45 + dx * 3))); o.scale = (k,) * 3; r = math.pi if beast else -math.pi / 2; o.rotation_euler = (0, .1 * math.sin(f * .45 + dx), r if g <= 0 else r + math.pi)

HOLDS = {"whole_city": Hold((0, 0, -31.5), 210, az=-7, up=3, fov=30), "basement_wall": Hold((4.4, 1.2, -2.0), 17.5, az=5, up=3, fov=30),
         "stairs_down": Hold((-8.6, 1, -5), 26, az=5, up=2, fov=36), "middle_levels": Hold((-5, 1, -44), 32, az=2, up=1, fov=36), "lowest_hall": Hold((-1, 1, -82.5), 30, az=-3, up=3, fov=36),
         "shaft": Hold((-10, 0, -32), 70, az=-3, up=2, fov=34), "surface_road": Hold((-13.5, 1, 1.2), 34, az=-4, up=4, fov=30), "dark_room": Hold((.7, 1, -2.2), 17.5, az=9, up=3, fov=30), "second_room": Hold((-5.0, 1, -2.3), 18.5, az=7, up=3, fov=30),
         "chisel_wall": Hold((-18.4, 1.5, floor(4) + 1.35), 19, az=8, up=4, fov=30), "stable": Hold((-4.9, 1.5, floor(4) + 1.4), 20, az=2, up=5, fov=30), "church": Hold((10.35, 1.5, floor(4) + 1.75), 21, az=-3, up=5, fov=30), "full_city": Hold((0, 0, -31.5), 200, az=-7, up=3, fov=30),
         "empty_plain": Hold((-40, 20, 7), 62, az=-3, up=5, fov=34), "riders": Hold((-50.5, 41, 2.7), 20, az=6, up=4, fov=38), "hole_in_ground": Hold((-28.5, 1, -1.0), 26, az=-3, up=11, fov=34), "stone_door": Hold((-19.0, 1.3, floor(2) + 1.15), 11, az=33, up=9, fov=36), "soldiers": Hold((-21.2, 1.1, floor(2) + 1.15), 10.5, az=17, up=7, fov=36),
         "house_window": Hold((6.6, .5, .9), 34, az=-3, up=3, fov=30)}
def act(name): return Act("night1/derinkuyu", name, HOLDS)
def cues(scene):
    """frame inside the scene when a phrase starts"""
    import json; t = json.load(open(os.path.join(R, "night1/derinkuyu/src/timing.json"), encoding="utf8")); W = t["words"]; n = [w["t"].lower().strip(".,?") for w in W]; a = t["cuts"][scene]
    def c(p):
        q = p.split(); i = next(i for i in range(len(n)) if n[i:i + len(q)] == q and W[i]["s"] >= a - 3); return W[i]["s"] - a
    return c
