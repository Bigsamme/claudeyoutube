"""Shared pieces for "oklo": a cut rock face (a height field looking at the camera, y = 0 is the cut) with pockets of glowing ore. x right, y into the rock, z up.
Helpers (noise, fast_mesh, Puffs, sunlight, ambient) are copied from night1/medsea/blender/medlib.py."""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../../templates/blender"))
from kit import *
from extras import *

sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
C4 = lambda c: (*lin(c), 1)


def rng(t, v, a, b, c=0.0, d=1.0):
    return t.n("ShaderNodeMapRange", {0: v, 1: a, 2: b, 3: c, 4: d}, interpolation_type="SMOOTHSTEP").outputs[0]


def mixc(t, k, a, b):
    s = lambda c: C4(c) if isinstance(c, str) else c
    return t.n("ShaderNodeMix", {"Factor": k, "A": s(a), "B": s(b)}, data_type="RGBA").outputs["Result"]


def vnoise(x, y, seed):
    """value noise, vectorised"""
    r = np.random.RandomState(seed).rand(256, 256)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = x - i, y - j
    a, b = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    q = lambda p, s: r[p % 256, s % 256]
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b


def fbm(x, y, seed, n=5, ridge=False):
    o, a, w = 0, 1.0, 0
    for k in range(n):
        c, s = math.cos(k * 1.1 + .6), math.sin(k * 1.1 + .6)
        q = vnoise((x * c - y * s) * 2 ** k + 7 * k, (x * s + y * c) * 2 ** k + 3 * k, seed + k)
        o = o + a * (1 - np.abs(2 * q - 1) if ridge else q)
        w += a
        a *= .52
    return o / w


def fast_mesh(name, V, nx, ny, C, mat, keep=None):
    idx = np.arange(nx * ny).reshape(ny, nx)
    F = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
    if keep is not None:
        F = F[keep.ravel()[F].any(1)]
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V)); me.vertices.foreach_set("co", V.astype(np.float32).ravel())
    me.loops.add(F.size); me.loops.foreach_set("vertex_index", F.ravel().astype(np.int32))
    me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, F.size, 4, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(F), bool))
    me.update(calc_edges=True)
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), C)


def sunlight(C, d, watts, color="#FFF2DC", angle=1.0):
    ld = bpy.data.lights.new("sun", "SUN")
    ld.energy, ld.color, ld.angle = watts, lin(color), math.radians(angle)
    ob = link(bpy.data.objects.new("sun", ld), C)
    ob.rotation_euler = Vector(d).to_track_quat("Z", "Y").to_euler()
    return ob


def ambient(sc, color, k, seen=None):
    """flat ambient light; seen: [(height 0..1, colour)] gradient shown to the camera"""
    t = NT(sc.world.node_tree)
    b = t.n("ShaderNodeBackground", {"Color": C4(color), "Strength": k}).outputs[0]
    if seen:
        zz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
        rp = t.n("ShaderNodeValToRGB", {0: t.math("MAXIMUM", zz, 0.0)})
        e = rp.color_ramp.elements
        while len(e) < len(seen):
            e.new(.5)
        for q, (p, c) in zip(e, seen):
            q.position, q.color = p, C4(c)
        a = t.n("ShaderNodeBackground", {"Color": rp.outputs[0], "Strength": 1.0}).outputs[0]
        b = t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: b, 2: a}).outputs[0]
    t.n("ShaderNodeOutputWorld", {0: b})


K_ = 5


class Puffs:
    """Camera-facing soft spray sprites, sorted far to near (from the Nyos film). set(pos, size, alpha, shade, spin, phase, cam, floor=z array or None)."""

    def __init__(self, name, n, coll, dark="#5E8F93", light="#FFFFFF", gain=1.0, light2d=(0.55, 0.83), rough=1.0, scale=1.25, fogc=None, fogk=90.0):
        self.n = n
        u = np.linspace(-1, 1, K_)
        gu, gv = np.meshgrid(u, u, indexing="ij")
        self.uv = np.column_stack([gu.ravel(), gv.ravel()])
        idx = np.arange(K_ * K_).reshape(K_, K_)
        f = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
        F_ = (f[None] + (np.arange(n) * K_ * K_)[:, None, None]).reshape(-1, 4)
        m, t = new_mat(name, blended=True)
        A = lambda s: t.n("ShaderNodeAttribute", attribute_name=s)
        uv = A("puv").outputs["Vector"]
        dat = t.n("ShaderNodeSeparateXYZ", {0: A("pdat").outputs["Vector"]}).outputs
        ph = A("pph").outputs["Fac"]
        off = t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", dat[2], 37.0), 1: t.math("MULTIPLY", dat[2], 91.0), 2: t.math("ADD", ph, t.math("MULTIPLY", dat[2], 13.0))}).outputs[0]
        p = t.n("ShaderNodeVectorMath", {0: uv, 1: off}, operation="ADD").outputs[0]
        p2 = t.n("ShaderNodeVectorMath", {0: p, 1: (light2d[0] * .16, light2d[1] * .16, 0)}, operation="ADD").outputs[0]
        ns = lambda q: t.n("ShaderNodeTexNoise", {"Vector": q, "Scale": scale, "Detail": 4.5, "Roughness": 0.6}).outputs[0]
        a_, b_ = ns(p), ns(p2)
        rad = t.n("ShaderNodeVectorMath", {0: uv}, operation="LENGTH").outputs["Value"]
        body = t.math("ADD", t.math("SUBTRACT", 0.92, rad), t.math("MULTIPLY", t.math("SUBTRACT", a_, 0.5), 1.9 * rough))
        al = rng(t, body, 0.05, 0.62)
        edge = rng(t, rad, 1.0, 0.72)
        al = t.math("MULTIPLY", t.math("MULTIPLY", al, edge), dat[0])
        loc = t.n("ShaderNodeVectorMath", {0: uv, 1: (light2d[0], light2d[1], 0)}, operation="DOT_PRODUCT").outputs["Value"]
        L = t.math("ADD", t.math("ADD", dat[1], t.math("MULTIPLY", loc, 0.20)), t.math("MULTIPLY", t.math("SUBTRACT", a_, b_), 1.7), clamp=True)
        em = t.n("ShaderNodeEmission", {"Color": mixc(t, L, dark, light), "Strength": gain}).outputs[0]
        if fogc:
            em = fog(t, em, fogc, fogk)
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: al, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: em}).outputs[0]})
        me = bpy.data.meshes.new(name)
        me.vertices.add(n * K_ * K_)
        me.loops.add(F_.size); me.loops.foreach_set("vertex_index", F_.ravel().astype(np.int32))
        me.polygons.add(len(F_)); me.polygons.foreach_set("loop_start", np.arange(0, F_.size, 4, dtype=np.int32))
        me.update(calc_edges=True)
        me.attributes.new("puv", "FLOAT_VECTOR", "POINT").data.foreach_set("vector", np.tile(np.column_stack([self.uv, np.zeros(K_ * K_)]), (n, 1)).astype(np.float32).ravel())
        me.attributes.new("pdat", "FLOAT_VECTOR", "POINT")
        me.attributes.new("pph", "FLOAT", "POINT")
        me.materials.append(m)
        self.me = me
        self.ob = link(bpy.data.objects.new(name, me), coll)
        self.ob.visible_shadow = False
        self.seed = np.random.RandomState(len(name) + n).rand(n)

    def set(self, pos, size, alpha, shade, spin, phase, cam, floor=None, squash=1.0):
        bpy.context.view_layer.update()
        mw = np.array(cam.matrix_world)
        right, up, back, loc = mw[:3, 0], mw[:3, 1], mw[:3, 2], mw[:3, 3]
        pos = np.asarray(pos, float)
        b = lambda q: np.broadcast_to(np.asarray(q, float), (self.n,))
        size, alpha, shade, spin, phase = map(b, (size, alpha, shade, spin, phase))
        dist = (loc - pos) @ back
        alpha = alpha * sst(0.4, 1.6, dist / np.maximum(size, 1e-3))
        o = np.argsort(-dist)
        pos, size, alpha, shade, spin, phase, seed = pos[o], size[o], alpha[o], shade[o], spin[o], phase[o], self.seed[o]
        c, s = np.cos(spin), np.sin(spin)
        U, V = self.uv[:, 0], self.uv[:, 1]
        x = (U[None] * c[:, None] - V[None] * s[:, None]) * size[:, None]
        y = (U[None] * s[:, None] + V[None] * c[:, None]) * size[:, None] * squash
        v = pos[:, None] + x[..., None] * right + y[..., None] * up
        a = np.repeat(alpha[:, None], K_ * K_, 1)
        if floor is not None:
            fl = np.broadcast_to(np.asarray(floor, float), (self.n,))[o]
            a = a * sst(-0.05, .5, (v[..., 2] - fl[:, None]) / np.maximum(size[:, None], 1e-3))
        self.me.vertices.foreach_set("co", v.astype(np.float32).ravel())
        d = np.stack([a, np.repeat(shade[:, None], K_ * K_, 1), np.repeat(seed[:, None], K_ * K_, 1)], -1)
        self.me.attributes["pdat"].data.foreach_set("vector", d.astype(np.float32).ravel())
        self.me.attributes["pph"].data.foreach_set("value", np.repeat(phase, K_ * K_).astype(np.float32))
        self.me.update()


def pose(cam, loc, tgt, fov=None, roll=0):
    cam.location = loc
    aim(cam, tgt)
    if roll:
        cam.rotation_euler.rotate_axis("Z", math.radians(roll))
    if fov:
        cam.data.angle_y = math.radians(fov)


def attr(ob, name, v):
    ob.data.attributes.new(name, "FLOAT", "POINT").data.foreach_set("value", np.asarray(v, np.float32).ravel())


def seg_dist(X, Z, pts):
    """distance to a polyline and how far along it (0..1) the nearest point is"""
    pts = np.array(pts, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    D, U = np.full(X.shape, 1e9), np.zeros(X.shape)
    for i in range(len(pts) - 1):
        a, d = pts[i], pts[i + 1] - pts[i]
        u = np.clip(((X - a[0]) * d[0] + (Z - a[1]) * d[1]) / (d @ d), 0, 1)
        q = np.hypot(X - a[0] - u * d[0], Z - a[1] - u * d[1])
        m = q < D
        D, U = np.where(m, q, D), np.where(m, (L[i] + u * (L[i + 1] - L[i])) / L[-1], U)
    return D, U


def wiggle(a, b, n, amp, seed):
    r = np.random.RandomState(seed); a, b = np.array(a, float), np.array(b, float)
    t = np.linspace(0, 1, n + 1); d = b - a; p = np.array((-d[1], d[0])) / np.linalg.norm(d)
    return a + t[:, None] * d + (r.uniform(-amp, amp, n + 1) * np.sin(np.pi * np.clip(t, .08, .92)))[:, None] * p


def add(t, *a):
    o = a[0]
    for q in a[1:]:
        o = t.math("ADD", o, q)
    return o


def scale(t, c, k):
    return t.n("ShaderNodeVectorMath", {0: c, "Scale": k}, operation="SCALE").outputs[0]


def face_mat(GL, HOT, SEEP, bands, layer=.8, seepcol="#2FB8E8"):
    """Layered cut rock. Attributes: ore (1 inside a pocket), halo (0..1 light round it), crk (1 on a crack), run (0..1 along the crack), wetc (1 on cracks that carry water), deep (1 = in the shadow of a hollow).
    GL glow, HOT leftover heat, SEEP how far water has come along the cracks."""
    m, t = new_mat("face")
    A = lambda s: t.n("ShaderNodeAttribute", attribute_name=s).outputs["Fac"]
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    s = t.n("ShaderNodeSeparateXYZ", {0: pos}).outputs
    big = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .22, "Detail": 4}).outputs[0]
    fine = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 2.2, "Detail": 9, "Roughness": .68}).outputs[0]
    lay = t.n("ShaderNodeTexNoise", {"W": add(t, t.math("MULTIPLY", s[2], layer), t.math("MULTIPLY", big, 3.0), t.math("MULTIPLY", s[0], .06)), "Scale": 1.0, "Detail": 4, "Roughness": .6}, noise_dimensions="1D").outputs[0]
    rp = t.n("ShaderNodeValToRGB", {0: t.math("ADD", lay, t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .3))})
    e = rp.color_ramp.elements
    while len(e) < len(bands):
        e.new(.5)
    for q, (p, c) in zip(e, zip(np.linspace(.3, .7, len(bands)), bands)):
        q.position, q.color = p, C4(c)
    col = scale(t, rp.outputs[0], rng(t, fine, .3, .7, .7, 1.2))
    ore, halo, crk, run, wetc = A("ore"), A("halo"), A("crk"), A("run"), A("wetc")
    vor = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeVectorMath", {0: pos, 1: scale(t, t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 1.4, "Detail": 3}).outputs[1], .5)}, operation="ADD").outputs[0], "Scale": 1.7}, feature="DISTANCE_TO_EDGE").outputs[0]
    vein = rng(t, vor, .16, .0)
    col = mixc(t, t.math("MULTIPLY", ore, .93), col, mixc(t, fine, "#10161C", "#3A4A4E"))
    col = scale(t, col, t.math("SUBTRACT", 1.0, t.math("MULTIPLY", A("deep"), .74)))
    dark = t.math("MULTIPLY", crk, .8)
    col = mixc(t, dark, col, "#0C0806")
    wet = t.math("MULTIPLY", wetc, t.math("MULTIPLY", rng(t, t.math("SUBTRACT", SEEP.of(t), run), -.02, .05), 1.0))
    col = mixc(t, t.math("MULTIPLY", wet, .8), col, seepcol)
    g = GL.of(t)
    blue = t.math("MULTIPLY", g, add(t, t.math("MULTIPLY", ore, t.math("ADD", t.math("MULTIPLY", vein, 4.2), t.math("MULTIPLY", fine, 1.0))), t.math("MULTIPLY", t.math("POWER", halo, 2.2), t.math("MULTIPLY", rng(t, fine, .3, .7, .35, 1), .9)), t.math("MULTIPLY", t.math("MULTIPLY", crk, halo), 3.0)))
    hot = t.math("MULTIPLY", HOT.of(t), add(t, t.math("MULTIPLY", ore, t.math("MULTIPLY", vein, 1.6)), t.math("MULTIPLY", t.math("POWER", halo, 3.0), .16)))
    em = t.n("ShaderNodeVectorMath", {0: scale(t, C4(BLUE)[:3], blue), 1: scale(t, C4("#FF8410")[:3], hot)}, operation="ADD").outputs[0]
    em = t.n("ShaderNodeVectorMath", {0: em, 1: scale(t, C4(seepcol)[:3], t.math("MULTIPLY", wet, .5))}, operation="ADD").outputs[0]
    bp = t.n("ShaderNodeBump", {"Height": t.math("ADD", fine, t.math("MULTIPLY", lay, .8)), "Strength": .7, "Distance": .22}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": t.math("SUBTRACT", .88, t.math("MULTIPLY", wet, .6)), "Specular IOR Level": .25, "Normal": bp, "Emission Color": em, "Emission Strength": 1.0}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: b})
    return m


BLUE = "#0A5CFF"


def blue_light(C, loc, r=.8, color="#3FA0FF"):
    ld = bpy.data.lights.new("blue", "POINT"); ld.color, ld.shadow_soft_size, ld.energy = lin(color), r, 0
    ob = link(bpy.data.objects.new("blue", ld), C); ob.location = loc
    return ld
