"""Krakatoa shots: shared pieces (EEVEE). World: z up, camera on -y looking at the island at the origin.
sky(stops, sun...)  gradient world; sea(...)  shader ocean with a shock ring; cone(...)  gullied volcano height field;
Puffs(n, seed)  opaque lumpy ash clouds; dome()  see-through shock shell; Bombs(n)  flying glowing rocks with trails."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../../templates/blender"))
from kit import *
from extras import *


def sky(sc, stops, ambient=0.8, tint="#9CC6D8", disc=None):
    """stops: [(elevation 0..1, colour)] seen by the camera and in reflections; ambient lights the scene."""
    t = NT(sc.world.node_tree)
    z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
    rp = t.n("ShaderNodeValToRGB", {0: t.math("MAXIMUM", z, 0.0)})
    e = rp.color_ramp.elements
    while len(e) < len(stops):
        e.new(0.5)
    for q, (p, c) in zip(e, stops):
        q.position, q.color = p, (*lin(c), 1)
    colr = rp.outputs[0]
    if disc:  # (direction, colour): low sun with a wide glow
        dv = Vector(disc[0]).normalized()
        dt = t.math("MAXIMUM", t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexCoord").outputs["Generated"], 1: tuple(dv)}, operation="DOT_PRODUCT").outputs["Value"], 0.0)
        gl = t.math("ADD", t.math("MULTIPLY", t.math("POWER", dt, 60.0), 0.55), t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: dt, 1: 0.99915, 2: 0.9994}).outputs[0], 5.0))
        colr = t.n("ShaderNodeMix", {"Factor": 1.0, "A": colr, "B": t.n("ShaderNodeVectorMath", {0: lin(disc[1]), "Scale": gl}, operation="SCALE").outputs[0]}, data_type="RGBA", blend_type="ADD").outputs["Result"]
    a = t.n("ShaderNodeBackground", {"Color": colr, "Strength": 1.0}).outputs[0]
    b = t.n("ShaderNodeBackground", {"Color": (*lin(tint), 1), "Strength": ambient}).outputs[0]
    lp = t.n("ShaderNodeLightPath")
    vis = t.math("MAXIMUM", lp.outputs["Is Camera Ray"], lp.outputs["Is Glossy Ray"])
    t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: vis, 1: b, 2: a}).outputs[0]})


def sun(sc, frm, watts, color, angle=2.0):
    ld = bpy.data.lights.new("sun", "SUN")
    ld.energy, ld.color, ld.angle = watts, lin(color), math.radians(angle)
    ob = link(bpy.data.objects.new("sun", ld), sc.collection)
    ob.location = frm
    aim(ob, (0, 0, 0))
    return ob


def sea(C, T, RING, deep, shallow, far, shore=6.2, rough=0.12, wave=1.0, emit=0.25, y0=-60, fogk=170.0, glow=None):
    """RING: Clock with the radius of the shock front on the water. far: haze colour at the horizon."""
    m, t = new_mat("sea")
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    flat = t.n("ShaderNodeVectorMath", {0: pos, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]
    r = t.n("ShaderNodeVectorMath", {0: flat}, operation="LENGTH").outputs["Value"]
    wob = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 0.55, "Detail": 4}).outputs[0]
    fine = t.n("ShaderNodeTexNoise", {"Vector": pos, "W": t.math("MULTIPLY", T.of(t), 0.8), "Scale": 2.6, "Detail": 5}, noise_dimensions="4D").outputs[0]
    d = t.math("SUBTRACT", t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", wob, 0.5), 1.3)), RING.of(t))  # <0: already hit
    front = t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", d, 0.55), 2.0), -1.0))
    wake = t.n("ShaderNodeMapRange", {0: d, 1: -9.0, 2: 0.0, 3: 0.0, 4: 1.0}).outputs[0]
    wake = t.math("MULTIPLY", wake, t.math("LESS_THAN", d, 0.0))
    calm = t.math("SUBTRACT", 1.0, t.math("MULTIPLY", wake, 0.8))
    edge = t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", wob, 0.5), 1.6))
    shore = shore.of(t) if isinstance(shore, Clock) else shore
    surf = t.n("ShaderNodeMapRange", {0: t.math("ADD", edge, t.math("MULTIPLY", t.math("SINE", t.math("MULTIPLY", T.of(t), 1.6)), 0.10)), 1: t.math("ADD", shore, 0.1), 2: t.math("ADD", shore, 0.75), 3: 1.0, 4: 0.0}).outputs[0]
    foam = t.math("MAXIMUM", t.math("MULTIPLY", front, 1.0), t.math("MULTIPLY", t.math("MULTIPLY", surf, 0.9), t.n("ShaderNodeMapRange", {0: fine, 1: 0.42, 2: 0.56}).outputs[0]))
    foam = t.math("MAXIMUM", foam, t.math("MULTIPLY", t.math("MULTIPLY", wake, 0.5), t.n("ShaderNodeMapRange", {0: fine, 1: 0.52, 2: 0.66}).outputs[0]))
    lag = t.n("ShaderNodeMapRange", {0: edge, 1: shore, 2: t.math("ADD", shore, 5.5)}).outputs[0]
    col = t.n("ShaderNodeMix", {"Factor": lag, "A": (*lin(shallow), 1), "B": (*lin(deep), 1)}, data_type="RGBA").outputs["Result"]
    col = t.n("ShaderNodeMix", {"Factor": foam, "A": col, "B": (0.92, 0.95, 0.95, 1)}, data_type="RGBA").outputs["Result"]
    co = t.n("ShaderNodeMapping", {"Vector": pos, "Scale": (0.55, 1.0, 1)}).outputs[0]
    w1 = t.n("ShaderNodeTexNoise", {"Vector": co, "W": t.math("MULTIPLY", T.of(t), 0.35), "Scale": 0.9, "Detail": 7, "Roughness": 0.62}, noise_dimensions="4D").outputs[0]
    bp = t.n("ShaderNodeBump", {"Height": w1, "Strength": t.math("MULTIPLY", calm, 0.55 * wave), "Distance": 0.55}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": t.math("ADD", rough, t.math("MULTIPLY", foam, 0.6)), "IOR": 1.33, "Normal": bp, "Emission Color": col, "Emission Strength": emit})
    t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], lin(far), fogk)})
    return mesh_obj("sea", [(-400, y0, 0), (400, y0, 0), (400, 700, 0), (-400, 700, 0)], [(0, 1, 2, 3)], C, m, smooth=False)


def height(P2, top=5.0, spread=3.1, seed=3, crater=0.75, depth=1.6, base=0.55):
    """Volcano height (z) over xy points: concave flanks, gullies, crater; below 0 = under the sea."""
    rr, an = np.hypot(P2[:, 0], P2[:, 1]), np.arctan2(P2[:, 1], P2[:, 0])
    P = np.column_stack([P2[:, 0], P2[:, 1], np.zeros(len(P2))])
    wob = smooth_noise(P * 0.5, seed, 1.0) * 0.25
    prof = (top + base) * np.exp(-((np.maximum(rr + wob, 0) / spread) ** 1.15)) - base
    g = np.zeros(len(P2))
    for k, a in ((9, .30), (17, .22), (31, .13), (53, .07)):
        g += a * (1 - 2 * np.abs(np.sin(an * k / 2 + 1.3 * smooth_noise(P * 0.35, seed + k, 1.0) + k)))
    h = prof + g * np.clip(rr / 1.8, 0, 1) * np.clip((prof + 0.2) / 2.0, 0, 1) * 0.75
    for k, a in ((2.2, .085), (4.6, .05), (9.5, .028), (19, .014)):
        h += a * np.abs(smooth_noise(P, int(k * 10) + seed, k)) * np.clip(prof + 0.6, 0.1, 1.6)
    return h - depth * np.clip(1 - rr / crater, 0, 1) ** 1.1


def grid(nx, ny, x0, x1, y0, y1):
    gx, gy = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny), indexing="ij")
    idx = np.arange(nx * ny).reshape(nx, ny)
    f = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
    return np.column_stack([gx.ravel(), gy.ravel()]), f


def rock(name, HEAT, top, green=True, vent=0.9, dark="#3A3032", mid="#8A6B58", glow_low=0.0, streams=1.0):
    """Ash-grey to rust slopes, jungle near the shore, lava streaks running from the vent. HEAT: Clock 0..1."""
    m, t = new_mat(name)
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    s = t.n("ShaderNodeSeparateXYZ", {0: pos})
    z = s.outputs[2]
    n1 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.7, "Detail": 7}).outputs[0]
    n2 = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 13.0, "Detail": 6}).outputs[0]
    col = t.n("ShaderNodeMix", {"Factor": t.n("ShaderNodeMapRange", {0: n1, 1: 0.35, 2: 0.65}).outputs[0], "A": (*lin(dark), 1), "B": (*lin(mid), 1)}, data_type="RGBA").outputs["Result"]
    if green:
        zz = t.math("ADD", z, t.math("MULTIPLY", t.math("SUBTRACT", n1, 0.5), 2.6))
        gcol = t.n("ShaderNodeMix", {"Factor": n2, "A": (*lin("#1F4A22"), 1), "B": (*lin("#7FA03C"), 1)}, data_type="RGBA").outputs["Result"]
        col = t.n("ShaderNodeMix", {"Factor": t.n("ShaderNodeMapRange", {0: zz, 1: 1.7, 2: 0.9}).outputs[0], "A": col, "B": gcol}, data_type="RGBA").outputs["Result"]
        col = t.n("ShaderNodeMix", {"Factor": t.n("ShaderNodeMapRange", {0: zz, 1: 0.14, 2: 0.02}).outputs[0], "A": col, "B": (*lin("#E8CF9A"), 1)}, data_type="RGBA").outputs["Result"]
    # lava: angular streaks, broken by noise, fading downhill
    ang = t.math("ARCTAN2", s.outputs[1], s.outputs[0])
    lv = t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", ang, 3.4), 1: t.math("MULTIPLY", z, 0.30), 2: 0.0}).outputs[0]
    st = t.n("ShaderNodeTexNoise", {"Vector": lv, "Scale": 2.2, "Detail": 3, "Distortion": 0.4}).outputs[0]
    st = t.n("ShaderNodeMapRange", {0: st, 1: 0.60, 2: 0.68}).outputs[0]
    up = t.n("ShaderNodeMapRange", {0: z, 1: top * (0.15 + glow_low), 2: top * 0.95}).outputs[0]
    k = t.math("MULTIPLY", t.math("MULTIPLY", st, t.math("POWER", up, 0.8)), t.math("MULTIPLY", HEAT.of(t), streams))
    rr = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: pos, 1: (1, 1, 0)}, operation="MULTIPLY").outputs[0]}, operation="LENGTH").outputs["Value"]
    k = t.math("MAXIMUM", k, t.math("MULTIPLY", t.n("ShaderNodeMapRange", {0: rr, 1: vent, 2: vent * 0.55}).outputs[0], HEAT.of(t)))
    em = t.n("ShaderNodeMix", {"Factor": k, "A": (1.0, 0.04, 0.002, 1), "B": (1.0, 0.22, 0.012, 1)}, data_type="RGBA").outputs["Result"]
    bp = t.n("ShaderNodeBump", {"Height": n2, "Strength": 0.7, "Distance": 0.09}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": 0.85, "Specular IOR Level": 0.2, "Normal": bp, "Emission Color": em, "Emission Strength": t.math("MULTIPLY", k, 1.9)})
    t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
    return m


def cloud_mat(name, light, dark, zc, HEAT, reach=2.6, fire=9.0, vent_z=4.0, fogcol=None, fogk=400.0, soft=0.6):
    """Ash cloud skin: pale outside, dark in the folds, lit from inside near the vent (at height vent_z)."""
    m, t = new_mat(name)
    g = t.n("ShaderNodeNewGeometry")
    n1 = t.n("ShaderNodeTexNoise", {"Vector": g.outputs["Position"], "Scale": 0.9, "Detail": 5}).outputs[0]
    n2 = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": 5.0, "Detail": 7, "Roughness": 0.62}).outputs[0]
    col = t.n("ShaderNodeMix", {"Factor": t.n("ShaderNodeMapRange", {0: n1, 1: 0.32, 2: 0.68}).outputs[0], "A": (*lin(dark), 1), "B": (*lin(light), 1)}, data_type="RGBA").outputs["Result"]
    dist = t.n("ShaderNodeVectorMath", {0: g.outputs["Position"], 1: (0, 0, vent_z)}, operation="DISTANCE").outputs["Value"]
    near = t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", dist, reach), 2.0), -1.0))
    k = t.math("MULTIPLY", t.math("MULTIPLY", near, HEAT.of(t)), t.n("ShaderNodeMapRange", {0: n2, 1: 0.40, 2: 0.66, 3: 0.03, 4: 1.0}).outputs[0])
    em = t.n("ShaderNodeMix", {"Factor": k, "A": (1.0, 0.03, 0.0, 1), "B": (1.0, 0.20, 0.004, 1)}, data_type="RGBA").outputs["Result"]
    bp = t.n("ShaderNodeBump", {"Height": n2, "Strength": 0.75, "Distance": 0.35}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": 1.0, "Specular IOR Level": 0.0, "Normal": bp, "Emission Color": em, "Emission Strength": t.math("MULTIPLY", k, fire)})
    sh = b.outputs[0]
    if soft:  # thin, see-through edges: smoke instead of stone
        dp = t.math("ABSOLUTE", t.n("ShaderNodeVectorMath", {0: g.outputs["Normal"], 1: g.outputs["Incoming"]}, operation="DOT_PRODUCT").outputs["Value"])
        a = t.n("ShaderNodeMapRange", {0: t.math("ADD", dp, t.math("MULTIPLY", t.math("SUBTRACT", n2, 0.5), 0.7)), 1: 0.02, 2: soft, 3: 0.0, 4: 1.0}, interpolation_type="SMOOTHSTEP").outputs[0]
        sh = t.n("ShaderNodeMixShader", {0: a, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: sh}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: fog(t, sh, lin(fogcol), fogk) if fogcol else sh})
    return m


class Puffs:
    """n lumpy balls. pose(i, loc, scale) each frame; scale <= 0.01 hides one."""
    KINDS = 6

    def __init__(self, n, mat, C, seed=1, sub=5):
        r = np.random.RandomState(seed)
        v, f = ico(sub)
        self.ms = []
        for k in range(self.KINDS):
            d = np.zeros(len(v))
            for q, a in ((2.2, .20), (4.5, .13), (9.0, .075), (17.0, .038)):
                d += a * (1 - 2.0 * np.abs(smooth_noise(v, seed * 100 + k * 10 + int(q), q, 10)) * 0.55)
            me = bpy.data.meshes.new(f"puff{k}")
            me.from_pydata((v * (0.78 + d)[:, None]).tolist(), [], f)
            me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
            me.materials.append(mat)
            self.ms.append(me)
        self.o = [link(bpy.data.objects.new(f"p{seed}_{i}", self.ms[i % self.KINDS]), C) for i in range(n)]
        self.rot0, self.spin = r.uniform(0, TAU, (n, 3)), r.uniform(-0.5, 0.5, (n, 3))
        self.n = n

    def pose(self, i, loc, s, sec):
        o = self.o[i]
        hide = s <= 0.01
        o.hide_render = hide
        if not hide:
            o.location, o.scale = loc, (s, s, s * 0.92)
            o.rotation_euler = self.rot0[i] + self.spin[i] * sec


def dome(C, STR, color=(0.75, 0.93, 1.0)):
    """Unit shock shell: clear in the middle, bright towards its rim. STR: Clock strength 0..1. Scale the object to the radius."""
    m, t = new_mat("dome", blended=True)
    g = t.n("ShaderNodeNewGeometry")
    dp = t.math("ABSOLUTE", t.n("ShaderNodeVectorMath", {0: g.outputs["Normal"], 1: g.outputs["Incoming"]}, operation="DOT_PRODUCT").outputs["Value"])
    rim = t.math("MULTIPLY", t.math("POWER", t.math("SUBTRACT", 1.0, dp, clamp=True), 4.0), 1.3)
    soft = t.math("MULTIPLY", t.math("POWER", t.math("SUBTRACT", 1.0, dp, clamp=True), 1.6), 0.34)
    nz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": 3.2, "Detail": 6}).outputs[0]
    a = t.math("MULTIPLY", t.math("ADD", rim, t.math("MULTIPLY", soft, t.math("MULTIPLY", nz, 1.8))), STR.of(t), clamp=True)
    em = t.n("ShaderNodeEmission", {"Color": (*color, 1), "Strength": 1.5}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: a, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: em}).outputs[0]})
    v, f = ico(6)
    ob = mesh_obj("dome", v, f, C, m)
    ob.visible_shadow = False
    return ob


class Bombs:
    """Rocks thrown out of the vent on ballistic arcs, each with a tapering trail: hot head, ash tail. life in seconds."""
    SEG, SIDE = 9, 6

    def __init__(self, n, C, vent, seed=5, speed=(7, 15), spread=1.0, g=6.0, size=(0.045, 0.13), life=2.6, trail=0.42, start=(-0.6, 5.0), loop=True):
        r = np.random.RandomState(seed)
        self.n, self.vent, self.g, self.life, self.trail, self.loop = n, np.array(vent, float), g, life, trail, loop
        a, e = r.uniform(0, TAU, n), np.radians(r.uniform(28, 86, n)) if spread >= 1 else np.radians(r.uniform(62, 88, n))
        s = r.uniform(*speed, n)
        self.v = np.column_stack([np.cos(a) * np.cos(e), 0.8 * np.sin(a) * np.cos(e), np.sin(e)]) * s[:, None]
        self.t0, self.w = r.uniform(*start, n), r.uniform(*size, n)
        m, t = new_mat("bomb")
        ag = t.n("ShaderNodeAttribute", attribute_name="age").outputs["Fac"]
        k = t.math("POWER", t.math("SUBTRACT", 1.0, ag, clamp=True), 2.2)
        col = t.n("ShaderNodeMix", {"Factor": k, "A": (1.0, 0.03, 0.0, 1), "B": (1.0, 0.25, 0.006, 1)}, data_type="RGBA").outputs["Result"]
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.09, 0.075, 0.075, 1), "Roughness": 1.0, "Emission Color": col, "Emission Strength": t.math("MULTIPLY", k, 1.9)})
        t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
        S, Q = self.SEG, self.SIDE
        F = [(i * S * Q + j * Q + q, i * S * Q + j * Q + (q + 1) % Q, i * S * Q + (j + 1) * Q + (q + 1) % Q, i * S * Q + (j + 1) * Q + q) for i in range(n) for j in range(S - 1) for q in range(Q)]
        self.ob = mesh_obj("bombs", np.zeros((n * S * Q, 3)), F, C, m)
        self.ob.data.attributes.new("age", "FLOAT", "POINT")
        self.prof = np.array([0.10, 0.75, 1.0, 0.85, 0.7, 0.55, 0.40, 0.24, 0.04])

    def pose(self, sec, gain=1.0):
        a = sec - self.t0
        if self.loop:
            a = np.where(a > 0, a % (self.life + 0.5), a)
        tt = np.clip(a[:, None] - np.linspace(0, 1, self.SEG)[None] * self.trail, 0, None)
        c = self.vent + self.v[:, None] * tt[..., None]
        c[..., 2] -= 0.5 * self.g * tt ** 2
        d = c[:, 0] - c[:, -1]
        d = d / (np.linalg.norm(d, axis=1)[:, None] + 1e-6)
        e1 = np.cross(d, (0.13, 1, 0.2))
        e1 /= np.linalg.norm(e1, axis=1)[:, None] + 1e-6
        e2 = np.cross(d, e1)
        on = (a > 0.02) & (a < self.life) & (c[:, 0, 2] > -0.4)
        w = (self.w * on * gain)[:, None] * self.prof
        q = np.linspace(0, TAU, self.SIDE, endpoint=False)
        v = c[:, :, None] + w[..., None, None] * (np.cos(q)[None, None, :, None] * e1[:, None, None] + np.sin(q)[None, None, :, None] * e2[:, None, None])
        me = self.ob.data
        me.vertices.foreach_set("co", v.astype(np.float32).ravel())
        me.attributes["age"].data.foreach_set("value", np.tile(np.repeat(np.linspace(0, 1, self.SEG), self.SIDE), self.n).astype(np.float32))
        me.update()


def column(P, sec, i, u, ang, q, rk, vent_z, tall=17.0, rate=0.05, w0=0.55, w1=5.2, lean=1.2, size=(0.55, 2.3)):
    """Rising, spreading ash column: puff i is reborn in the vent, climbs, swells and curls out."""
    k = ((u + sec * rate) % 1.0) ** 0.8
    w = w0 + 1.1 * k + w1 * max(0.0, (k - 0.30) / 0.7) ** 1.5
    a = ang + 0.12 * sec * (1 if q > 0.5 else -1)
    s = (size[0] + (size[1] - size[0]) * k ** 0.8) * rk * min(1.0, k / 0.05) * min(1.0, (1 - k) / 0.04 + 0.2)
    P.pose(i, (lean * k * k + math.cos(a) * q * w, 0.4 + math.sin(a) * q * w * 0.8, vent_z + tall * k), s, sec)
