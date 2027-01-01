"""A block of the ocean cut open over the Challenger Deep, and Mount Everest that can be moved up and down in it. Kilometres, z = 0 is the sea surface, camera on -y.
World().pose(base, f): base = height of the mountain's sea-level foot (-10.935: it stands on the floor of the trench)."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from kraklib import *
from rig import Act, Hold
DEEP, TOP, HANG, FRONT, RAD = -10.935, 8.849, 2.7, -6.9, 6.6
HOLDS = {"hanging_everest": Hold((0, 0, 4.0), 50, az=0, up=5, fov=40), "whole_view": Hold((0, 0, -1.2), 45, az=0, up=5, fov=40),
         "trench_floor": Hold((0, 0, -6.0), 27, az=0, up=4, fov=40), "sinking_summit": Hold((0, 0, -2.6), 23, az=0, up=4, fov=40),
         "summit_top": Hold((0, 0, -1.55), 9.5, az=0, up=1.5, fov=40), "new_peak": Hold((0, 0, -4.4), 24, az=0, up=5, fov=40)}


def ridged(x, y, seed, k, octs=6):
    """folded sine noise with sharp crests, 0..1"""
    r = np.random.RandomState(seed); s = np.zeros_like(x); a, tot = 1.0, 0.0; w = 1.0
    for _ in range(octs):
        n = np.zeros_like(x)
        for _ in range(7):
            t = r.uniform(0, TAU); q = k * r.uniform(.7, 1.35); n += np.sin(q * (x * math.cos(t) + y * math.sin(t)) + r.uniform(0, TAU))
        v = (1 - np.minimum(1, np.abs(n) / 2.1)) ** 1.6; s += a * v * w; tot += a; w = np.clip(v * 1.6, .25, 1); a *= .52; k *= 2.03
    return s / tot


def grid(nx, ny, x0, x1, y0, y1):
    X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny)); i = np.arange(nx * ny).reshape(ny, nx)
    return X, Y, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)


def fast_mesh(name, v, f, C, mat, smooth=True):
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set("co", np.asarray(v, np.float32).ravel()); me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, f.shape[1], dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", [smooth] * len(f)); me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), C)


def carve(h, cell, steps=26, K=.055, fixed=None):
    """lets rivers and glaciers cut a height field (implicit stream power law): real branching ridges and gullies"""
    n = h.shape[0]; h = h.ravel().copy(); nb = [(dy * n + dx, math.hypot(dx, dy) * cell) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy]; I = np.arange(n * n); yy, xx = np.divmod(I, n); inner = (yy > 0) & (yy < n - 1) & (xx > 0) & (xx < n - 1)
    for _ in range(steps):
        best, rec, dist = np.zeros(n * n), I.copy(), np.ones(n * n)
        for o, d in nb:
            j = np.where(inner, I + o, I); g = (h - h[j]) / d; m = g > best; best[m] = g[m]; rec[m] = j[m]; dist[m] = d
        order = np.argsort(-h); A = [cell * cell] * (n * n); R_ = rec.tolist()
        for i in order.tolist():
            r = R_[i]
            if r != i: A[r] += A[i]
        F = (K * np.sqrt(np.array(A)) / dist).tolist(); H_ = h.tolist()
        for i in order[::-1].tolist():
            r = R_[i]
            if r != i: H_[i] = (H_[i] + F[i] * H_[r]) / (1 + F[i])
        h = np.array(H_)
    return h.reshape(n, n)


def everest(n=620):
    """carved once, then read from the temp folder"""
    import tempfile; c = os.path.join(tempfile.gettempdir(), f"everest_v2_{n}.npz")
    if not os.path.exists(c): np.savez(c, *shape(n))
    d = np.load(c); return [d[f"arr_{i}"] for i in range(6)]


def shape(n):
    X, Y, f = grid(n, n, -RAD, RAD, -RAD, RAD); r = np.hypot(X, Y); th = np.arctan2(Y, X)
    wx, wy = X + .35 * np.sin(Y * 1.3 + 1), Y + .35 * np.sin(X * 1.1)
    # three great ridges (west, south-east, north) and three broad faces between them
    ridge = np.max([np.exp(-((np.angle(np.exp(1j * (th - a - .10 * np.sin(r * 1.7 + i * 2)))) / w) ** 2)) for i, (a, w) in enumerate(((math.radians(196), .34), (math.radians(-38), .30), (math.radians(80), .36)))], 0)
    reach = RAD * (.80 + .20 * ridge); q = np.clip(r / reach, 0, 1); h = (1 - q) ** 1.02 * .74 + (1 - q) ** 2.3 * .26
    big, small = ridged(wx, wy, 5, 1.05), ridged(wx, wy, 11, 3.4, 5); amp = np.clip(r / 1.5, 0, 1) * (1 - q ** 5)
    h = TOP * h + amp * (1.85 * (big - .42) + .55 * (small - .4))
    # the lower shoulder of a neighbour to the right, as in every photo of the mountain
    d = np.hypot(X - 2.55, Y + .7); h = np.maximum(h, 7.0 - 1.75 * d + .5 * (small - .4)); d = np.hypot(X + 2.7, Y + 1.2); h = np.maximum(h, 5.7 - 1.6 * d + .5 * (small - .4))
    top = np.unravel_index(np.argmin(r), r.shape); h *= 1.0; k = np.exp(-(r / .55) ** 2); h = h * (1 - k) + k * (TOP - 1.5 * r); h = np.minimum(h, TOP - .9 * r)
    cell = 2 * RAD / (n - 1); h = carve(np.maximum(h, 0) + .25 * small * np.clip(r, 0, 1), cell); h = np.maximum(h, 0)
    for _ in range(2): h[1:-1, 1:-1] = .6 * h[1:-1, 1:-1] + .1 * (h[:-2, 1:-1] + h[2:, 1:-1] + h[1:-1, :-2] + h[1:-1, 2:])
    h *= TOP / h[r < 1.2].max(); iy, ix = np.unravel_index(np.argmax(np.where(r < 1.2, h, 0)), h.shape); h = np.minimum(h, TOP)
    edge = RAD * (.93 + .05 * np.sin(5 * th) + .02 * np.sin(13 * th + 1)); under = -.25 - 1.5 * np.clip(1 - r / edge, 0, 1) ** .7 * (.55 + .8 * ridged(X, Y, 3, 1.3, 4))
    return X, Y, f, np.maximum(h, .02), under, r < edge


class World:
    def __init__(s, hook=True):
        s.sc, s.C = setup("EEVEE", samples=24, look="AgX - Medium High Contrast", exposure=.45, size=(1080, 1920)); C = s.C; s.T, s.RC, s.K = Clock(), Clock(), Clock()
        sky(s.sc, [(0, "#D6EEF7"), (.04, "#9AD0F0"), (.14, "#3F9BE0"), (.32, "#1160B8")], ambient=.95, tint="#A9CFE6"); sun(s.sc, (-22, -30, 34), 4.6, "#FFF1D8", 1.2)
        # ---- the mountain
        X, Y, f, h, un, ins = everest(); keep = ins.ravel()[f].all(1); n = X.size; top = np.stack([X, Y, h], -1).reshape(-1, 3); bot = np.stack([X, Y, un], -1).reshape(-1, 3); F = f[keep]
        e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]); key = np.sort(e, 1); _, ix, c = np.unique(key[:, 0] * n + key[:, 1], return_index=True, return_counts=True); rim = e[ix[c == 1]]
        side = np.stack([rim[:, 1], rim[:, 0], rim[:, 0] + n, rim[:, 1] + n], 1); fa = np.concatenate([F, F[:, ::-1] + n, side]); s.mount = fast_mesh("everest", np.concatenate([top, bot]), fa, C, s.rock())
        # ---- the sea floor: a wide drowned plain, the trench runs into the picture
        X, Y, f = grid(420, 260, -40, 40, FRONT, 44); bend = 1.6 * np.sin(Y / 11 + .4) * np.clip((Y - 6) / 10, 0, 1); a = np.abs(X - bend); k = np.clip((a - 6.4) / 4.6, 0, 1); wall = k * k * (3 - 2 * k) * 5.2 + np.clip(a - 11, 0, 40) * .05
        rough = ridged(X, Y, 21, .8, 6); Z = DEEP + wall + (rough - .35) * (.12 + 1.35 * np.clip(k * 2.2, 0, 1)); m = s.floor(); fast_mesh("floor", np.stack([X, Y, Z], -1).reshape(-1, 3), f, C, m)
        s.fz, s.fx = Z[0], X[0]; nx = len(s.fx); v = np.concatenate([np.stack([s.fx, np.full(nx, FRONT), s.fz], 1), np.stack([s.fx, np.full(nx, FRONT), np.full(nx, -30.0)], 1)]); i = np.arange(nx - 1); fast_mesh("cut", v, np.stack([i, i + 1, i + 1 + nx, i + nx], 1)[:, ::-1], C, s.strata(), False)
        # ---- water: black-blue wall far behind, a clear pane in front, the surface on top
        fast_mesh("back", [(-60, 43, -14), (60, 43, -14), (60, 43, 0), (-60, 43, 0)], np.array([[0, 1, 2, 3]]), C, s.wall())
        s.PX = np.linspace(-40, 40, 500); s.pane = fast_mesh("pane", np.concatenate([np.stack([s.PX, 0 * s.PX + FRONT + .01, 0 * s.PX], 1), np.stack([s.PX, 0 * s.PX + FRONT + .01, np.interp(s.PX, s.fx, s.fz)], 1)]), np.stack([np.arange(499), np.arange(499) + 1, np.arange(499) + 501, np.arange(499) + 500], 1), C, s.glass(), False); s.pane.visible_shadow = False
        X, Y, f = grid(500, 330, -40, 40, 0, 1); Y = FRONT + (Y ** 1.7) * 90; s.SX, s.SY = X, Y; s.surf = fast_mesh("sea", np.stack([X, Y, 0 * X], -1).reshape(-1, 3), f, C, s.sea()); s.surf.visible_shadow = False
        # ---- ship, spray, falling stones, mud
        w, _, _ = pbr("hull", "#B7342A", .5); d, _, _ = pbr("deck", "#F6F4EC", .5); v, q = merge([box((0, 0, .035), (.42, .075, .07))]); s.ship = mesh_obj("ship", v, q, C, w, False); v, q = merge([box((-.14, 0, .11), (.07, .066, .1)), box((.03, 0, .085), (.2, .06, .035))]); mesh_obj("house", v, q, C, d, False, s.ship)
        s.spray, s.mud = Particles("spray", 5200, C, lit=True), None; r = np.random.RandomState(4); s.r = {k: r.uniform(0, 1, (5200, 6)) for k in "sm"}
        mm, t = new_mat("mud"); nn = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": 3.0, "Detail": 7}).outputs[0]; bb = t.n("ShaderNodeBsdfPrincipled", {"Base Color": t.n("ShaderNodeMix", {"Factor": nn, "A": (*lin("#4A5560"), 1), "B": (*lin("#8C9AA2"), 1)}, data_type="RGBA").outputs["Result"], "Roughness": 1.0, "Specular IOR Level": 0.0, "Normal": t.n("ShaderNodeBump", {"Height": nn, "Strength": .12, "Distance": .1}).outputs[0]}).outputs[0]; t.n("ShaderNodeOutputMaterial", {"Surface": s.drown(t, bb, .70, 3.0)}); s.mud = Puffs(190, mm, C, 7, 4)
        cm, t = new_mat("cloud"); t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeMixShader", {0: .55, 1: t.n("ShaderNodeBsdfPrincipled", {"Base Color": (1, 1, 1, 1), "Roughness": 1.0}).outputs[0], 2: t.n("ShaderNodeEmission", {"Color": (*lin("#DDF0FA"), 1)}).outputs[0]}).outputs[0]}); s.cloud = Puffs(70, cm, C, 9, 4); cr = np.random.RandomState(2)
        for i in range(70): g = i % 7; k = cr.uniform(size=4); s.cloud.pose(i, ((-46, -27, -14, 10, 24, 38, 50)[g] + (k[0] - .5) * 13, 100 + 14 * k[1], 7 + (3, 8, 1, 2, 9, 1.5, 6)[g] + 2.6 * k[2]), 1.4 + 2.7 * k[3], 0)
        v, q = ico(2); s.stones = [mesh_obj(f"st{i}", v * (.75 + .45 * r.uniform(size=(len(v), 1))), q, C, s.mount.data.materials[0], False) for i in range(26)]; s.sr = r.uniform(0, 1, (26, 6))
        s.cam = camera(s.sc, (0, -40, 0), (0, 0, 0)); s.cam.data.clip_end = 400; bloom(s.sc, 1.2, 5)
        hs = np.sort(everest(160)[3].ravel()); s.prof = lambda z: math.sqrt(max(0.0, float(np.mean(hs > z))) * (2 * RAD) ** 2 / math.pi)  # mean radius of the mountain at a height

    # -- materials. Everything under water fades to the colour the sea has at its depth
    def drown(s, t, shader, most=.80, k=2.6):
        z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]; d = t.math("MAXIMUM", t.math("MULTIPLY", z, -1.0), 0.0)
        fac = t.math("MULTIPLY", t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("DIVIDE", d, -k))), most); em = t.n("ShaderNodeEmission", {"Color": s.tone(t, d), "Strength": 1.0}).outputs[0]
        return t.n("ShaderNodeMixShader", {0: fac, 1: shader, 2: em}).outputs[0]

    def tone(s, t, d):
        rp = t.n("ShaderNodeValToRGB", {0: t.math("DIVIDE", d, 11.0)}); e = rp.color_ramp.elements
        for _ in range(4): e.new(.5)
        for q, (p, c) in zip(e, ((0, "#3FB4D4"), (.05, "#1F86B4"), (.14, "#0C4A75"), (.32, "#072743"), (.62, "#04121F"), (1, "#02070D"))): q.position, q.color = p, (*lin(c), 1)
        return rp.outputs[0]

    def rock(s):
        m, t = new_mat("everest"); o = t.n("ShaderNodeTexCoord").outputs["Object"]; z = t.n("ShaderNodeSeparateXYZ", {0: o}).outputs[2]; nz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[2]
        n1 = t.n("ShaderNodeTexNoise", {"Vector": o, "Scale": 1.7, "Detail": 9, "Roughness": .62}).outputs[0]; st = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": o, "Scale": (1.1, 1.1, 3.2), "Rotation": (.25, .35, .3)}).outputs[0], "Scale": 1.4, "Detail": 6}).outputs[0]
        rp = t.n("ShaderNodeValToRGB", {0: t.math("ADD", t.math("MULTIPLY", st, .65), t.math("MULTIPLY", n1, .35))}); e = rp.color_ramp.elements; e[0].position, e[0].color, e[1].position, e[1].color = .36, (*lin("#2E2A29"), 1), .64, (*lin("#8A7A69"), 1)
        band = t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: t.math("ABSOLUTE", t.math("SUBTRACT", t.math("ADD", z, t.math("MULTIPLY", n1, .3)), 8.3)), 1: .08, 2: .2, 3: .75, 4: 0.0}).outputs[0], 1.0)  # the Yellow Band under the summit
        c = t.n("ShaderNodeMix", {"Factor": band, "A": rp.outputs[0], "B": (*lin("#C79A55"), 1)}, data_type="RGBA").outputs["Result"]
        line = t.math("ADD", t.math("MULTIPLY", t.math("SUBTRACT", z, 4.2), .085), t.math("ADD", nz, t.math("MULTIPLY", t.math("SUBTRACT", n1, .5), 1.0))); snow = t.n("ShaderNodeMapRange", {0: line, 1: .34, 2: .46}).outputs[0]; snow = t.math("MULTIPLY", snow, t.n("ShaderNodeMapRange", {0: z, 1: 2.2, 2: 4.2}).outputs[0])
        c = t.n("ShaderNodeMix", {"Factor": snow, "A": c, "B": (.93, .955, 1, 1)}, data_type="RGBA").outputs["Result"]; bp = t.n("ShaderNodeBump", {"Height": t.math("ADD", n1, t.math("MULTIPLY", st, .6)), "Strength": .55, "Distance": .12}).outputs[0]
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .82, "Normal": bp, "Emission Color": (*lin("#8EC3E8"), 1), "Emission Strength": t.math("MULTIPLY", snow, .05)}).outputs[0]; t.n("ShaderNodeOutputMaterial", {"Surface": s.drown(t, b, .80, 2.6)}); return m

    def floor(s):
        m, t = new_mat("floor"); p = t.n("ShaderNodeNewGeometry").outputs["Position"]; n1 = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": .9, "Detail": 9}).outputs[0]; c = t.n("ShaderNodeMix", {"Factor": n1, "A": (*lin("#2B3A4C"), 1), "B": (*lin("#7F9DB0"), 1)}, data_type="RGBA").outputs["Result"]
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .95, "Normal": t.n("ShaderNodeBump", {"Height": n1, "Strength": .7, "Distance": .3}).outputs[0]}).outputs[0]; t.n("ShaderNodeOutputMaterial", {"Surface": s.drown(t, b, .93, 2.8)}); return m

    def strata(s):
        m, t = new_mat("cut"); p = t.n("ShaderNodeNewGeometry").outputs["Position"]; x = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": p, "Scale": (.3, .1, 2.4)}).outputs[0], "Scale": 1.1, "Detail": 7}).outputs[0]
        rp = t.n("ShaderNodeValToRGB", {0: x}); e = rp.color_ramp.elements
        for _ in range(3): e.new(.5)
        for q, (a, c) in zip(e, ((.30, "#15181E"), (.42, "#2A2E36"), (.5, "#3A4049"), (.57, "#23272F"), (.68, "#5A5046"))): q.position, q.color = a, (*lin(c), 1)
        t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeEmission", {"Color": rp.outputs[0], "Strength": .8}).outputs[0]}); return m

    def wall(s):
        m, t = new_mat("wall"); z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]; t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeEmission", {"Color": s.tone(t, t.math("MULTIPLY", z, -1.0)), "Strength": 1.0}).outputs[0]}); return m

    def glass(s):
        m, t = new_mat("pane", blended=True); z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]; d = t.math("MAXIMUM", t.math("MULTIPLY", z, -1.0), 0.0); a = t.n("ShaderNodeMapRange", {0: d, 1: 0.0, 2: 5.0, 3: .30, 4: .16}).outputs[0]
        lip = t.n("ShaderNodeMapRange", {0: d, 1: .02, 2: .12, 3: .85, 4: 0.0}).outputs[0]; c = t.n("ShaderNodeMix", {"Factor": lip, "A": s.tone(t, d), "B": (.75, .95, 1, 1)}, data_type="RGBA").outputs["Result"]
        t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeMixShader", {0: t.math("MAXIMUM", a, lip), 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: t.n("ShaderNodeEmission", {"Color": c}).outputs[0]}).outputs[0]}); return m

    def sea(s):
        m, t = new_mat("sea"); p = t.n("ShaderNodeNewGeometry").outputs["Position"]; r = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: p, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]}, operation="LENGTH").outputs["Value"]
        wob = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 1.1, "Detail": 6}).outputs[0]; fine = t.n("ShaderNodeTexNoise", {"Vector": p, "W": t.math("MULTIPLY", s.T.of(t), .6), "Scale": 3.4, "Detail": 6}, noise_dimensions="4D").outputs[0]
        d = t.math("SUBTRACT", t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", wob, .5), 2.2)), s.RC.of(t)); foam = t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: t.math("ADD", d, t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), 2.4)), 1: .5, 2: 1.5, 3: 1.0, 4: 0.0}).outputs[0], s.K.of(t))
        c = t.n("ShaderNodeMix", {"Factor": t.n("ShaderNodeMapRange", {0: r, 1: 6, 2: 50}).outputs[0], "A": (*lin("#0F6C97"), 1), "B": (*lin("#5FAFD2"), 1)}, data_type="RGBA").outputs["Result"]; c = t.n("ShaderNodeMix", {"Factor": foam, "A": c, "B": (.95, .98, 1, 1)}, data_type="RGBA").outputs["Result"]
        w = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": p, "Scale": (1, 1.9, 1)}).outputs[0], "W": t.math("MULTIPLY", s.T.of(t), .5), "Scale": 1.8, "Detail": 7}, noise_dimensions="4D").outputs[0]
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": t.math("ADD", .16, t.math("MULTIPLY", foam, .7)), "Normal": t.n("ShaderNodeBump", {"Height": w, "Strength": .4, "Distance": .2}).outputs[0], "Emission Color": c, "Emission Strength": t.math("MULTIPLY", foam, .25)}).outputs[0]
        gl = t.n("ShaderNodeMapRange", {0: t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", w, .5), 16.0)), 1: -6.0, 2: 17.0, 3: .8, 4: 0.0}).outputs[0]
        under = t.n("ShaderNodeEmission", {"Color": t.n("ShaderNodeMix", {"Factor": gl, "A": (*lin("#11648F"), 1), "B": (*lin("#9BE3F2"), 1)}, data_type="RGBA").outputs["Result"]}).outputs[0]; b = t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeNewGeometry").outputs["Backfacing"], 1: b, 2: under}).outputs[0]
        fz = t.n("ShaderNodeMapRange", {0: r, 1: 25, 2: 85, 3: 0.0, 4: .95}).outputs[0]; t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeMixShader", {0: fz, 1: b, 2: t.n("ShaderNodeEmission", {"Color": (*lin("#CFE9F4"), 1)}).outputs[0]}).outputs[0]}); return m

    def pose(s, base, f, touch=None, land=None, gone=None, fall=True):
        """touch, gone, land: seconds since the foot met the water, the summit went under, the foot met the floor (None: not yet)"""
        t = f / 30; s.T.set(t); s.mount.location = (0, 0, base); s.mount.rotation_euler = (0, 0, 0)
        rc = s.prof(-base) if base < 0 and touch is not None else 0.0; k = 0 if touch is None else (1.0 if gone is None else math.exp(-gone / 2.2)); s.RC.set(rc if gone is None else 1.6 + 2.5 * min(1, gone)); s.K.set(min(1, k))
        def swell(x, y):
            r = np.hypot(x, y); z = .035 * np.sin(1.1 * x + 1.3 * t) * np.sin(.8 * y - t)
            if touch is not None:
                for j in range(3): q = r - 5.6 - 3.4 * touch + 2.6 * j; z = z + .42 * np.exp(-touch / 3) * (1 - .25 * j) * np.exp(-(q / .75) ** 2)
                z = z + .30 * k * np.exp(-((r - rc) / .8) ** 2)
            return z
        z = swell(s.SX, s.SY); s.surf.data.vertices.foreach_set("co", np.stack([s.SX, s.SY, z], -1).astype(np.float32).ravel()); s.surf.data.update()
        v = np.concatenate([np.stack([s.PX, 0 * s.PX + FRONT + .01, swell(s.PX, 0 * s.PX + FRONT)], 1), np.stack([s.PX, 0 * s.PX + FRONT + .01, np.interp(s.PX, s.fx, s.fz)], 1)]); s.pane.data.vertices.foreach_set("co", v.astype(np.float32).ravel()); s.pane.data.update()
        sx = 6.6 + .02 * t; s.ship.location = (sx, -4.6, float(swell(np.array([sx]), np.array([-4.6]))[0])); s.ship.rotation_euler = (0, 0, .25)
        q = s.r["s"]; n = len(q)
        if touch is None or (gone is not None and gone > 2.6): s.spray.set(np.zeros((n, 3)) - 90, 0, (0, 0, 0))
        else:
            life = .75 + .7 * q[:, 1]; a = (touch / life + q[:, 0]) % 1; on = (touch > q[:, 0] * .0) & (touch - a * life >= 0) & ((gone is None) | (a * life > (gone or 0))); an = q[:, 2] * TAU; hgt = (.5 + 1.9 * q[:, 3] ** 2) * min(1, .5 + rc / 5); rr = (rc if gone is None else .4) + .1 + a * (.5 + 1.5 * q[:, 4])
            s.spray.set(np.stack([rr * np.cos(an), rr * np.sin(an), .1 + hgt * 4 * a * (1 - a)], 1), np.where(on, (.02 + .06 * q[:, 5]) * (1 - a * .6), 0), (.86, .93, .97))
        for i in range(s.mud.n):
            q = s.r["m"][i]
            if land is None: s.mud.pose(i, (0, 0, -90), 0, 0); continue
            a = 1 - math.exp(-land * 1.7); an = -math.pi * q[2] if i % 4 else TAU * q[2]; rr = 5.6 + a * (.3 + 2.8 * q[0]); s.mud.pose(i, (rr * math.cos(an), max(rr * math.sin(an), FRONT + .9), DEEP - .15 + a * (.1 + 2.0 * q[3] ** 2)), (.22 + .62 * q[4]) * min(1, land * 5) * (.55 + .45 * a), land)
        for o, g in zip(s.stones, s.sr):
            u = ((t * .42 + g[0]) % 1) if fall else 0; o.hide_render = not fall or base < 1.2; an = g[1] * TAU; rr = 1.2 + 4.6 * g[2]; o.location = (rr * math.cos(an), rr * math.sin(an), base - .7 - u * u * 6); o.scale = (.05 + .13 * g[3],) * 3; o.rotation_euler = (g[4] * 6 + 5 * u, g[5] * 6 + 4 * u, 0); o.hide_render = o.hide_render or o.location.z < 0
