"""Shared pieces for "medsea". Terrain comes from blender/cache/*.bin (node night1/medsea/blender/gen.mjs).
Units: 1 = 100 km east/north of 13E 37N; heights are exaggerated (Z units per km).
Land(...)  coloured relief mesh with the Mediterranean dry; Water(...)  sea skin that follows a level clock; Puffs  soft spray sprites."""
import json, os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../../templates/blender"))
from kit import *
from extras import *

sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
KX, KY = .876, 1.112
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


def load(name):
    g = json.load(open(f"{HERE_}/cache/{name}.json"))
    a = np.fromfile(f"{HERE_}/cache/{name}.bin", np.float32).reshape(2, g["ny"], g["nx"])
    return g, a[0], a[1]


def sample(g, A, lo, la, near=False):
    x = np.clip((lo - g["lo0"]) / (g["lo1"] - g["lo0"]) * (g["nx"] - 1), 0, g["nx"] - 1.001)
    y = np.clip((la - g["la0"]) / (g["la1"] - g["la0"]) * (g["ny"] - 1), 0, g["ny"] - 1.001)
    if near:
        return A[np.rint(y).astype(int), np.rint(x).astype(int)]
    i, j = x.astype(int), y.astype(int)
    u, v = x - i, y - j
    return (A[j, i] * (1 - u) + A[j, i + 1] * u) * (1 - v) + (A[j + 1, i] * (1 - u) + A[j + 1, i + 1] * u) * v


def grad(v, stops):
    p = [s[0] for s in stops]
    c = np.array([lin(s[1]) for s in stops])
    return np.stack([np.interp(v, p, c[:, k]) for k in range(3)], -1)


def Land(C, box, nx, ny, z=.12, src="map", scale=1.0, LEV=None, green=True):
    """box: lon0, lon1, lat0, lat1. Returns (object, lon grid, lat grid, height km, kind)."""
    g, H, K = load(src)
    lo, la = np.meshgrid(np.linspace(box[0], box[1], nx), np.linspace(box[2], box[3], ny))
    h, k = sample(g, H, lo, la), sample(g, K, lo, la, True)
    f = scale
    n = fbm(lo * 3.2 * f, la * 4.0 * f, 5, 6, True) - .55
    n2 = fbm(lo * 9 * f, la * 11 * f, 25, 4) - .5
    if src == "map":
        up = np.clip(h, 0, 3)
        h = np.where(h > 0, h + n * up * 1.25 + n2 * up * .35 + .03 * n, h)
        dd = np.clip(-h, 0, 3)
        rough = np.exp(-((dd - 1.1) / .8) ** 2)
        h = np.where(h <= 0, h + (n * .55 + n2 * .22) * np.minimum(dd * .8, .75) * (.35 + rough), h)
    else:
        h = np.where(h > 0, h * (1.1 + 1.5 * n + .22 * n2), h * (1 + .4 * n))
    wat = (k >= 2) & (h < 0)
    m1 = fbm(lo * .9, la * 1.1, 60, 4)
    m2 = fbm(lo * 5 * f, la * 6 * f, 70, 4)
    aq = np.clip((la + (m1 - .5) * 9 - 31) / 13, 0, 1) if src == "map" else np.clip(.62 + (m1 - .5) * .8 + (la - 36) * .25, 0, 1)
    col = grad(aq, [(0, "#EBC584"), (.25, "#DDB571"), (.45, "#B9A65A"), (.65, "#8CA24B"), (1, "#5F8F45")])
    col = col * (.78 + .5 * m2[..., None])
    hi = sst(.5, 1.5, h + (m2 - .5) * .8)[..., None]
    col = col * (1 - hi) + grad(m2, [(.3, "#A5764A"), (.7, "#D2A777")]) * hi
    sn = (sst(1.7, 2.5, h + (m2 - .5) * .7) * sst(37, 41, la))[..., None]
    col = col * (1 - sn) + np.array(lin("#FFFFFF")) * sn
    bed = grad(-h + (m2 - .5) * .35, [(0, "#E5C48A"), (.25, "#CFA265"), (.75, "#C08F57"), (1.1, "#DDC39A"), (1.45, "#F8F1E2"), (2.1, "#FFFFFF"), (3.3, "#E4F6F4")])
    bed = bed * (.86 + .28 * m2[..., None])
    sea = grad(-h, [(0, "#7FE0DC"), (.15, "#3DB9D3"), (.9, "#1C86BE"), (2.8, "#0E5698")])
    col = np.where((h > 0)[..., None], col, np.where((k == 1)[..., None], bed, sea))
    zz = np.where(wat, 0, h) * z
    V = np.column_stack([((lo - 13) * KX).ravel(), ((la - 37) * KY).ravel(), zz.ravel()])
    if src != "map":
        V[:, 0], V[:, 1] = ((lo + 5.55) * KX).ravel() * 100, ((la - 35.96) * KY).ravel() * 100
    m, t = new_mat("land")
    cc = t.n("ShaderNodeAttribute", attribute_name="tint").outputs["Color"]
    kd = t.n("ShaderNodeAttribute", attribute_name="wet").outputs["Fac"]
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": (28.0 if src == "map" else .8), "Detail": 6, "Roughness": .62}).outputs[0]
    bp = t.n("ShaderNodeBump", {"Height": nz, "Strength": .32 if src == "map" else .2, "Distance": (.02 if src == "map" else .4)}).outputs[0]
    ro = rng(t, kd, 0, 1, .92, .34)
    if LEV is not None:  # just-uncovered bed is dark and glossy
        bz = t.n("ShaderNodeAttribute", attribute_name="bed").outputs["Fac"]
        d = t.math("SUBTRACT", bz, LEV.of(t))
        w = t.math("MULTIPLY", rng(t, d, .55, .0), t.math("LESS_THAN", bz, 0.0))
        cc = mixc(t, t.math("MULTIPLY", w, .45), cc, "#5C6B66")
        ro = t.math("SUBTRACT", ro, t.math("MULTIPLY", w, .55), clamp=True)
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": cc, "Roughness": ro, "Specular IOR Level": .3, "Normal": bp})
    t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]})
    ob = fast_mesh("land", V, nx, ny, C, m)
    me = ob.data
    me.attributes.new("tint", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.concatenate([col, np.ones((*col.shape[:2], 1))], -1).astype(np.float32).ravel())
    me.attributes.new("wet", "FLOAT", "POINT").data.foreach_set("value", wat.astype(np.float32).ravel())
    me.attributes.new("bed", "FLOAT", "POINT").data.foreach_set("value", np.where(k == 1, h, .5).astype(np.float32).ravel())
    return ob, lo, la, h, k


def Water(C, V, nx, ny, h, k, LEV, T):
    """Sea skin over the Mediterranean cells: move ob.location.z = level * z yourself; colour and edge follow LEV (km)."""
    m, t = new_mat("sea", blended=True)
    bz = t.n("ShaderNodeAttribute", attribute_name="bed").outputs["Fac"]
    pos = t.n("ShaderNodeNewGeometry").outputs["Position"]
    fn = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 5.0, "Detail": 5}).outputs[0]
    d = t.math("SUBTRACT", LEV.of(t), bz)
    col = mixc(t, rng(t, d, .0, .5), "#7DE8DC", "#22A9CF")
    col = mixc(t, rng(t, d, .4, 2.6), col, "#0B5FA8")
    foam = t.math("MULTIPLY", rng(t, d, .11, .0), rng(t, fn, .35, .6, .45, 1))
    col = mixc(t, foam, col, "#FFFFFF")
    al = t.math("MULTIPLY", rng(t, d, .0, .02), rng(t, d, .0, .7, .82, .97))
    co = t.n("ShaderNodeVectorMath", {0: pos, 1: t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", T.of(t), -.35), 1: t.math("MULTIPLY", T.of(t), .1)}).outputs[0]}, operation="ADD").outputs[0]
    w = t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 9.0, "Detail": 6, "Roughness": .6}).outputs[0]
    bp = t.n("ShaderNodeBump", {"Height": w, "Strength": .22, "Distance": .06}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": .16, "IOR": 1.33, "Normal": bp, "Emission Color": col, "Emission Strength": .22}).outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: al, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: b}).outputs[0]})
    W_ = V.copy(); W_[:, 2] = 0
    ob = fast_mesh("sea", W_, nx, ny, C, m, keep=(k == 1) & (h < .05))
    ob.data.attributes.new("bed", "FLOAT", "POINT").data.foreach_set("value", np.where((k == 1), h, np.maximum(h, .0)).astype(np.float32).ravel())
    ob.visible_shadow = False
    return ob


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
