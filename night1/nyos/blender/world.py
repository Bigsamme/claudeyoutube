"""Shared Lake Nyos set for all plates: crater lake, rim with a low notch on +x, valley running down from it, trees, sky, soft puffs.

world(day)       builds everything, returns a dict-like object W with sc, C, T (Clock, seconds), sun, cam
Puffs(n, ...)    camera-facing soft smoke sprites, sorted far to near each frame, lit by a fake light and faded where they touch the ground
height(x, y)     ground height; valley(x) = centre line y; gas_path helpers below
1 unit = about 100 m (trees and houses are drawn larger than life).
"""
import os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_, "../../../templates/blender"))
from kit import *
from extras import *

sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
LX, LY = 5.2, 8.0


def n2(x, y, seed, k, terms=12):
    return smooth_noise(np.column_stack([x, y, np.zeros_like(x)]), seed, k, terms)


def valley(x):
    return 2.0 * np.sin((np.asarray(x, float) - 6.5) * 0.24) * sst(6, 14, np.asarray(x, float))


def floor_z(x):
    x = np.asarray(x, float)
    return 0.12 - 2.6 * sst(5.8, 10.2, x) - 0.17 * np.maximum(x - 7, 0)


def raw_height(x, y):
    th = np.arctan2(y / LY, x / LX)
    d = np.hypot(x / LX, y / LY) * (1 + 0.035 * np.sin(3 * th + 1) + 0.03 * np.sin(7 * th) + 0.015 * np.sin(13 * th + 2))
    rim = 1.7 + 0.9 * np.cos(th - 2.6) + 0.45 * np.sin(4 * th + 0.6) + 0.9 * np.exp(-((th - 1.75) / 0.5) ** 2) - 0.75 * np.exp(-((np.abs(th + 1.57)) / 0.5) ** 2)
    rid = 1 - np.abs(n2(x, y, 5, 0.42))
    hills = 1.3 * n2(x, y, 3, 0.16) + 0.9 * rid + 0.35 * n2(x, y, 8, 1.1)
    far = np.maximum(y - 12, 0) * 0.17 * (0.75 + 0.35 * n2(x, y, 21, 0.10)) + np.maximum(np.abs(x) - 10, 0) * 0.05
    out = rim * sst(0.985, 1.42, d) + sst(1.25, 2.2, d) * (hills * 0.8 + 0.1) + far + 0.10 * n2(x, y, 9, 3.2) * sst(1.02, 1.25, d)
    z = np.where(d < 1, -(1 - np.minimum(d, 1)) * 4.0, out + 0.02)
    # valley cut
    dy = (y - valley(x)) / (1.5 + 0.055 * np.maximum(x - 6, 0) + 0.25 * n2(x, y, 31, 0.5))
    wall = 1 - np.exp(-(dy ** 2) * 0.55)
    v = floor_z(x) + wall * (4.0 + 0.11 * np.maximum(x - 6, 0) + 0.9 * n2(x, y, 14, 0.5)) + 0.07 * n2(x, y, 9, 3.2)
    k = sst(4.9, 7.2, x) * sst(0.97, 1.05, d)
    m = np.minimum(v, np.maximum(out, v * 0.55 + out * 0.45))
    return z * (1 - k) + m * k


X0, X1, Y0, Y1, NX, NY = -34.0, 62.0, -30.0, 66.0, 800, 800
_gx, _gy = np.meshgrid(np.linspace(X0, X1, NX), np.linspace(Y0, Y1, NY), indexing="ij")
HGT = raw_height(_gx.ravel(), _gy.ravel()).reshape(NX, NY)


def height(x, y):
    u = np.clip((np.asarray(x, float) - X0) / (X1 - X0) * (NX - 1), 0, NX - 1.001)
    v = np.clip((np.asarray(y, float) - Y0) / (Y1 - Y0) * (NY - 1), 0, NY - 1.001)
    i, j = u.astype(int), v.astype(int)
    a, b = u - i, v - j
    return (HGT[i, j] * (1 - a) + HGT[i + 1, j] * a) * (1 - b) + (HGT[i, j + 1] * (1 - a) + HGT[i + 1, j + 1] * a) * b


def grid_mesh(name, v, nx, ny, coll, mat):
    idx = np.arange(nx * ny).reshape(nx, ny)
    f = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(v)); me.vertices.foreach_set("co", v.astype(np.float32).ravel())
    me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, 4, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    me.update(calc_edges=True)
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), coll)


class World:
    pass


MOON = Vector((0.165, 0.97, 0.165)).normalized()


def world(day=False, samples=24, clear=False):
    w = World()
    w.day = day
    sc, C = w.sc, w.C = setup("EEVEE", samples=int(os.environ.get("SPP", samples)), look="AgX - Medium High Contrast", exposure=0.25 if day else 0.2, size=(1080, 1920))
    sc.eevee.use_raytracing = True
    T = w.T = Clock()
    # --- sky
    t = NT(sc.world.node_tree)
    dr = t.n("ShaderNodeTexCoord").outputs["Generated"]
    z = t.n("ShaderNodeSeparateXYZ", {0: dr}).outputs[2]
    rp = t.n("ShaderNodeValToRGB", {0: t.math("MAXIMUM", z, 0.0)})
    e = rp.color_ramp.elements
    stops = [(0, "#CFE9F7"), (.10, "#9CD0F2"), (.32, "#4E9FE0"), (1, "#1E62B8")] if day else [(0, "#5D86B4"), (.10, "#35608F"), (.32, "#173A6B"), (1, "#081A3C")]
    e.new(.5); e.new(.6)
    for q, (p, c) in zip(e, stops):
        q.position, q.color = p, (*lin(c), 1)
    col = rp.outputs[0]
    vs = lambda a, k: t.n("ShaderNodeVectorMath", {0: a, "Scale": k}, operation="SCALE").outputs[0]
    va = lambda a, b: t.n("ShaderNodeVectorMath", {0: a, 1: b}, operation="ADD").outputs[0]
    if day:
        cl = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": dr, "Scale": (2.2, 2.2, 7)}).outputs[0], "Scale": 1.6, "Detail": 7, "Roughness": 0.58}).outputs[0]
        k = t.n("ShaderNodeMapRange", {0: cl, 1: 0.50, 2: 0.70, 3: 0.0, 4: 0.85}, interpolation_type="SMOOTHSTEP").outputs[0]
        col = t.n("ShaderNodeMix", {"Factor": k, "A": col, "B": (1, 1, 1, 1)}, data_type="RGBA").outputs["Result"]
    else:
        md = t.n("ShaderNodeVectorMath", {0: dr, 1: MOON}, operation="DOT_PRODUCT").outputs["Value"]
        halo = t.math("ADD", t.math("MULTIPLY", t.math("POWER", t.math("MAXIMUM", md, 0.0), 26.0), 0.22), t.math("MULTIPLY", t.math("POWER", t.math("MAXIMUM", md, 0.0), 420.0), 0.9))
        col = va(col, vs(t.n("ShaderNodeCombineXYZ", {0: 0.55, 1: 0.75, 2: 1.0}).outputs[0], halo))
        vo = t.n("ShaderNodeTexVoronoi", {"Vector": dr, "Scale": 70.0})
        st = t.math("MULTIPLY", t.math("LESS_THAN", vo.outputs["Distance"], 0.055), t.math("POWER", t.n("ShaderNodeSeparateXYZ", {0: vo.outputs["Color"]}).outputs[0], 3.0))
        st = t.math("MULTIPLY", st, t.n("ShaderNodeMapRange", {0: z, 1: 0.08, 2: 0.4}).outputs[0])
        col = va(col, vs(t.n("ShaderNodeCombineXYZ", {0: 0.9, 1: 0.95, 2: 1.0}).outputs[0], t.math("MULTIPLY", st, 2.5)))
    t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeBackground", {"Color": col, "Strength": 1.0 if day else 0.75}).outputs[0]})
    fogc = lin("#A9CFE6") if day else tuple(0.75 * v for v in lin("#3F6A9A"))
    w.fogk = 75.0 if day else 60.0

    # --- ground: grass, darker woods, red earth and rock where it is steep
    m, t = new_mat("ground")
    P = t.n("ShaderNodeNewGeometry").outputs["Position"]
    nb = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": 0.55, "Detail": 6}).outputs[0]
    ns = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": 7.0, "Detail": 6, "Roughness": 0.65}).outputs[0]
    rp = t.n("ShaderNodeValToRGB", {0: t.math("ADD", t.math("MULTIPLY", nb, 0.65), t.math("MULTIPLY", ns, 0.35))})
    e = rp.color_ramp.elements
    e.new(.5)
    for q, (p, c) in zip(e, [(.36, "#2F5A24"), (.50, "#5E8A34"), (.64, "#9AA84C")]):
        q.position, q.color = p, (*lin(c), 1)
    nzz = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Normal"]}).outputs[2]
    steep = t.n("ShaderNodeMapRange", {0: t.math("ADD", nzz, t.math("MULTIPLY", t.math("SUBTRACT", ns, 0.5), 0.35)), 1: 0.72, 2: 0.56}).outputs[0]
    rockc = t.n("ShaderNodeMix", {"Factor": ns, "A": (*lin("#5B3A2A"), 1), "B": (*lin("#A58468"), 1)}, data_type="RGBA").outputs["Result"]
    gc = t.n("ShaderNodeMix", {"Factor": steep, "A": rp.outputs[0], "B": rockc}, data_type="RGBA").outputs["Result"]
    pz = t.n("ShaderNodeSeparateXYZ", {0: P}).outputs[2]
    bp = t.n("ShaderNodeBump", {"Height": ns, "Strength": 0.75, "Distance": 0.14}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": gc, "Roughness": 0.95, "Specular IOR Level": 0.15, "Normal": bp})
    t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], fogc, w.fogk)})
    grid_mesh("ground", np.column_stack([_gx.ravel(), _gy.ravel(), HGT.ravel()]), NX, NY, C, m)

    # --- water
    m, t = new_mat("water")
    P = t.n("ShaderNodeNewGeometry").outputs["Position"]
    nz1 = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {"Vector": P, "Scale": (1, 1.7, 1)}).outputs[0], "W": t.math("MULTIPLY", T.of(t), 0.5), "Scale": 2.6, "Detail": 5}, noise_dimensions="4D").outputs[0]
    nz2 = t.n("ShaderNodeTexNoise", {"Vector": P, "W": t.math("MULTIPLY", T.of(t), 1.3), "Scale": 11.0, "Detail": 3}, noise_dimensions="4D").outputs[0]
    w.stir = Clock(); w.lit = Clock(); w.wave = Clock()
    r0 = t.n("ShaderNodeVectorMath", {0: P}, operation="LENGTH").outputs["Value"]
    rings = t.math("MULTIPLY", t.math("SINE", t.math("SUBTRACT", t.math("MULTIPLY", r0, 7.0), t.math("MULTIPLY", T.of(t), 9.0))), t.math("MULTIPLY", w.stir.of(t), t.math("EXPONENT", t.math("MULTIPLY", r0, -0.32))))
    hh = t.math("ADD", t.math("ADD", nz1, t.math("MULTIPLY", nz2, 0.25)), rings)
    bp = t.n("ShaderNodeBump", {"Height": hh, "Strength": 0.22 if day else 0.30, "Distance": 0.10}).outputs[0]
    base = (0.010, 0.075, 0.115, 1) if day else (0.004, 0.018, 0.045, 1)
    # the white cloud mirrored in the water (soft sprites are not ray traced), a streak toward the viewer
    sx, sy, _ = t.n("ShaderNodeSeparateXYZ", {0: P}).outputs
    jx = t.math("ADD", sx, t.math("MULTIPLY", t.math("SUBTRACT", nz1, 0.5), 3.0))
    sm = t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("ABSOLUTE", t.math("DIVIDE", jx, 2.6)), 2.0), -1.0))
    sm = t.math("MULTIPLY", sm, t.n("ShaderNodeMapRange", {0: sy, 1: -8.0, 2: 1.0, 3: 0.12, 4: 1.0}).outputs[0])
    sm = t.math("MULTIPLY", t.math("MULTIPLY", sm, w.lit.of(t)), t.n("ShaderNodeMapRange", {0: nz2, 1: 0.35, 2: 0.65, 3: 0.35, 4: 1.0}).outputs[0])
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": 0.06, "IOR": 1.33, "Specular IOR Level": 0.6, "Normal": bp, "Emission Color": (*lin("#A9CFF2"), 1), "Emission Strength": sm})
    t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], fogc, w.fogk * 1.6)})
    a = np.linspace(0, TAU, 128, endpoint=False)
    disc = [(0, 0, 0)] + [(1.08 * LX * math.cos(q) if math.cos(q) < .95 else 1.02 * LX * math.cos(q), 1.08 * LY * math.sin(q), 0) for q in a]
    mesh_obj("water", disc, [(0, 1 + i, 1 + (i + 1) % 128) for i in range(128)], C, m, smooth=False)

    # --- trees
    r = np.random.RandomState(4)
    tv, tf = ico(2)
    parts, tcols = [], []
    for c, s in (((0, 0, .85), .52), ((.34, .1, .66), .36), ((-.32, -.06, .70), .38), ((.02, .30, .60), .34), ((.05, -.30, .62), .34)):
        q = tv * (1 + 0.16 * smooth_noise(tv, int(s * 100), 3.5, 6))[:, None]
        parts.append((q * (s, s, s * .72) + np.array(c), tf))
    parts.append((np.array([(.05 * math.cos(q), .05 * math.sin(q), zz) for zz in (-.15, .6) for q in np.arange(5) * TAU / 5]), [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)]))
    v, f = merge(parts)
    m, t = new_mat("leaf")
    rnd = t.n("ShaderNodeObjectInfo").outputs["Random"]
    lc = t.n("ShaderNodeMix", {"Factor": rnd, "A": (*lin("#21461D"), 1), "B": (*lin("#55802C"), 1)}, data_type="RGBA").outputs["Result"]
    nn = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeNewGeometry").outputs["Position"], "Scale": 26.0, "Detail": 3}).outputs[0]
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": lc, "Roughness": 0.9, "Specular IOR Level": 0.1, "Normal": t.n("ShaderNodeBump", {"Height": nn, "Strength": 0.9, "Distance": 0.05}).outputs[0]})
    t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], fogc, w.fogk)})
    src = mesh_obj("tree", v, f, C, m)
    src.location = (0, 0, -80)
    N = 60000
    px, py = r.uniform(-24, 48, N), r.uniform(-17, 42, N)
    hz = height(px, py)
    sl = np.hypot(height(px + .2, py) - hz, height(px, py + .2) - hz) / .2
    dens = sst(0.1, 1.1, n2(px, py, 77, 0.6) + 0.35 * n2(px, py, 78, 2.0)) * 0.55 + 0.03
    lake = np.hypot(px / LX, py / LY)
    fl = np.abs(py - valley(px)) < 1.1 + 0.03 * np.maximum(px - 6, 0)
    ok = (r.rand(N) < dens) & (sl < 0.95) & (lake > 1.09) & ~((px > 4.5) & fl & (r.rand(N) > 0.10))
    px, py, hz = px[ok], py[ok], hz[ok]
    w.trees = np.column_stack([px, py, hz])
    scatter("trees", w.trees, r.uniform(0.17, 0.40, len(px)), r.uniform(0, TAU, len(px)), src, C)

    if not day:
        houses(w, C, fogc)

    # --- light
    ld = bpy.data.lights.new("sun", "SUN")
    ld.angle = math.radians(1.5)
    if day:
        ld.energy, ld.color = 4.2, (1, 0.93, 0.82)
        dirn = Vector((0.55, -0.45, 0.62))
    else:
        ld.energy, ld.color = 2.1, (0.62, 0.79, 1.0)
        dirn = Vector((0.50, 0.42, 0.62))
        mm, t = new_mat("moon")
        nm = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": 1.7, "Detail": 5}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1, .97, .88, 1), "Strength": t.n("ShaderNodeMapRange", {0: nm, 1: .38, 2: .62, 3: 1.9, 4: 3.6}).outputs[0]}).outputs[0]})
        v, f = ico(4)
        w.moon = mesh_obj("moon", v * 4.6, f, C, mm)
        w.moon.location = MOON * 150
        w.moon.visible_shadow = False
    w.sun = link(bpy.data.objects.new("sun", ld), C)
    w.sun.rotation_euler = dirn.to_track_quat("Z", "Y").to_euler()
    w.stir.set(0); w.lit.set(0); T.set(0)
    w.cam = camera(sc, (0, -19, 7), (0, 3, 2), fov=50)
    w.cam.data.clip_end = 400
    bloom(sc, 1.1, 6)
    return w


def houses(w, C, fogc):
    """A few village houses with lit windows on the far slopes, seen from HOOK_CAM (camera on -y)."""
    r = np.random.RandomState(7)
    pts = []
    for cx, cy, n in ((-6.4, 9.6, 6), (5.6, 11.0, 6), (-1.0, 13.5, 5), (8.2, 5.5, 4), (-9.0, 4.5, 4)):
        k = 0
        for _ in range(400):
            x, y = cx + r.normal(0, 1.0), cy + r.normal(0, 0.9)
            sl = math.hypot(float(height(x + .3, y) - height(x, y)), float(height(x, y + .3) - height(x, y))) / .3
            if sl < 0.55 and math.hypot(x / LX, y / LY) > 1.15 and all(math.hypot(x - a, y - b) > .6 for a, b in pts):
                pts.append((x, y)); k += 1
                if k == n:
                    break
    wv, wf, rv, rf, lv, lf = [], [], [], [], [], []
    for x, y in pts:
        z, s = float(height(x, y)) - .05, r.uniform(.24, .32)
        ring = lambda q, zz: [(x + q * s * math.cos(a), y + q * s * math.sin(a), z + zz * s) for a in np.arange(12) * TAU / 12]
        o = len(wv); wv += ring(1, 0) + ring(1, 1.1); wf += [(o + i, o + (i + 1) % 12, o + 12 + (i + 1) % 12, o + 12 + i) for i in range(12)]
        o = len(rv); rv += ring(1.4, .95) + [(x, y, z + 2.3 * s)]; rf += [(o + i, o + (i + 1) % 12, o + 12) for i in range(12)]
        for dx in (-.45, .45):
            o = len(lv); lv += [(x + (dx + a) * s, y - 1.03 * s, z + b * s) for a, b in ((-.26, .3), (.26, .3), (.26, .85), (-.26, .85))]; lf.append((o, o + 1, o + 2, o + 3))
    for nme, v, f, c in (("hwall", wv, wf, "#8A6248"), ("hroof", rv, rf, "#6A5638")):
        m, t = new_mat(nme)
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*lin(c), 1), "Roughness": 0.95})
        t.n("ShaderNodeOutputMaterial", {0: fog(t, b.outputs[0], fogc, w.fogk)})
        mesh_obj(nme, v, f, C, m, smooth=False)
    m, t = new_mat("hlight")
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeEmission", {"Color": (1, .62, .24, 1), "Strength": 5.0}).outputs[0]})
    mesh_obj("hlight", lv, lf, C, m, smooth=False)


def scatter(name, pts, size, rot, src, coll):
    me = bpy.data.meshes.new(name)
    me.from_pydata(pts.tolist(), [], [])
    me.attributes.new("psize", "FLOAT", "POINT").data.foreach_set("value", np.asarray(size, np.float32))
    me.attributes.new("prot", "FLOAT", "POINT").data.foreach_set("value", np.asarray(rot, np.float32))
    ob = link(bpy.data.objects.new(name, me), coll)
    g = bpy.data.node_groups.new(name, "GeometryNodeTree")
    g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    t = NT(g)
    gi = t.n("NodeGroupInput")
    s = t.n("GeometryNodeObjectInfo", {"Object": src, "As Instance": True}).outputs["Geometry"]
    at = lambda n: t.n("GeometryNodeInputNamedAttribute", {"Name": n}, data_type="FLOAT").outputs[0]
    ro = t.n("ShaderNodeCombineXYZ", {2: at("prot")}).outputs[0]
    inst = t.n("GeometryNodeInstanceOnPoints", {"Points": gi.outputs[0], "Instance": s, "Rotation": ro, "Scale": at("psize")}).outputs[0]
    t.n("NodeGroupOutput", {0: inst})
    ob.modifiers.new("gn", "NODES").node_group = g
    return ob


K = 5  # sprite grid


class Puffs:
    """set(pos, size, alpha, shade, spin, phase, cam): shade 0..1 = how much light each puff gets; colours set per material. ground=True fades them where they meet the terrain."""

    def __init__(self, name, n, coll, dark="#27456F", light="#F2F8FF", gain=1.0, light2d=(0.55, 0.83), rough=1.0, scale=1.25, fogc=None, fogk=90.0):
        self.n = n
        u = np.linspace(-1, 1, K)
        gu, gv = np.meshgrid(u, u, indexing="ij")
        self.uv = np.column_stack([gu.ravel(), gv.ravel()])
        idx = np.arange(K * K).reshape(K, K)
        f = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
        F_ = (f[None] + (np.arange(n) * K * K)[:, None, None]).reshape(-1, 4)
        m, t = new_mat(name, blended=True)
        m.use_backface_culling = False
        m.show_transparent_back = True if hasattr(m, "show_transparent_back") else None
        A = lambda s: t.n("ShaderNodeAttribute", attribute_name=s)
        uv = A("puv").outputs["Vector"]
        dat = t.n("ShaderNodeSeparateXYZ", {0: A("pdat").outputs["Vector"]}).outputs  # alpha, shade, seed
        ph = A("pph").outputs["Fac"]
        off = t.n("ShaderNodeCombineXYZ", {0: t.math("MULTIPLY", dat[2], 37.0), 1: t.math("MULTIPLY", dat[2], 91.0), 2: t.math("ADD", ph, t.math("MULTIPLY", dat[2], 13.0))}).outputs[0]
        p = t.n("ShaderNodeVectorMath", {0: uv, 1: off}, operation="ADD").outputs[0]
        p2 = t.n("ShaderNodeVectorMath", {0: p, 1: (light2d[0] * .16, light2d[1] * .16, 0)}, operation="ADD").outputs[0]
        ns = lambda q: t.n("ShaderNodeTexNoise", {"Vector": q, "Scale": scale, "Detail": 4.5, "Roughness": 0.56}).outputs[0]
        a_, b_ = ns(p), ns(p2)
        rad = t.n("ShaderNodeVectorMath", {0: uv}, operation="LENGTH").outputs["Value"]
        body = t.math("ADD", t.math("SUBTRACT", 0.92, rad), t.math("MULTIPLY", t.math("SUBTRACT", a_, 0.5), 1.9 * rough))
        al = t.n("ShaderNodeMapRange", {0: body, 1: 0.05, 2: 0.62}, interpolation_type="SMOOTHSTEP").outputs[0]
        edge = t.n("ShaderNodeMapRange", {0: rad, 1: 1.0, 2: 0.72}, interpolation_type="SMOOTHSTEP").outputs[0]
        al = t.math("MULTIPLY", t.math("MULTIPLY", al, edge), dat[0])
        loc = t.n("ShaderNodeVectorMath", {0: uv, 1: (light2d[0], light2d[1], 0)}, operation="DOT_PRODUCT").outputs["Value"]
        L = t.math("ADD", t.math("ADD", dat[1], t.math("MULTIPLY", loc, 0.20)), t.math("MULTIPLY", t.math("SUBTRACT", a_, b_), 1.7), clamp=True)
        col = t.n("ShaderNodeMix", {"Factor": L, "A": (*lin(dark), 1), "B": (*lin(light), 1)}, data_type="RGBA").outputs["Result"]
        em = t.n("ShaderNodeEmission", {"Color": col, "Strength": gain}).outputs[0]
        if fogc:
            em = fog(t, em, fogc, fogk)
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: al, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: em}).outputs[0]})
        me = bpy.data.meshes.new(name)
        nv = n * K * K
        me.vertices.add(nv)
        me.loops.add(F_.size); me.loops.foreach_set("vertex_index", F_.ravel().astype(np.int32))
        me.polygons.add(len(F_)); me.polygons.foreach_set("loop_start", np.arange(0, F_.size, 4, dtype=np.int32))
        me.update(calc_edges=True)
        me.attributes.new("puv", "FLOAT_VECTOR", "POINT").data.foreach_set("vector", np.tile(np.column_stack([self.uv, np.zeros(K * K)]), (n, 1)).astype(np.float32).ravel())
        me.attributes.new("pdat", "FLOAT_VECTOR", "POINT")
        me.attributes.new("pph", "FLOAT", "POINT")
        me.materials.append(m)
        self.me = me
        self.ob = link(bpy.data.objects.new(name, me), coll)
        self.ob.visible_shadow = False
        self.seed = np.random.RandomState(len(name) + n).rand(n)

    def set(self, pos, size, alpha, shade, spin, phase, cam, ground=True, soft=0.45, squash=1.0, water=True):
        bpy.context.view_layer.update()
        mw = np.array(cam.matrix_world)
        right, up, back, loc = mw[:3, 0], mw[:3, 1], mw[:3, 2], mw[:3, 3]
        pos = np.asarray(pos, float)
        b = lambda q: np.broadcast_to(np.asarray(q, float), (self.n,))
        size, alpha, shade, spin, phase = map(b, (size, alpha, shade, spin, phase))
        dist = (loc - pos) @ back
        alpha = alpha * sst(0.4, 1.6, dist / np.maximum(size, 1e-3))  # never slap the lens
        o = np.argsort(-dist)
        pos, size, alpha, shade, spin, phase, seed = pos[o], size[o], alpha[o], shade[o], spin[o], phase[o], self.seed[o]
        c, s = np.cos(spin), np.sin(spin)
        U, V = self.uv[:, 0], self.uv[:, 1]
        # the quad stays upright (so the light stays put); spin only jitters it a little
        x = (U[None] * c[:, None] - V[None] * s[:, None]) * size[:, None]
        y = (U[None] * s[:, None] + V[None] * c[:, None]) * size[:, None] * squash
        v = pos[:, None] + x[..., None] * right + y[..., None] * up
        a = np.repeat(alpha[:, None], K * K, 1)
        if ground:
            g = height(v[..., 0], v[..., 1])
            if water:
                g = np.maximum(g, np.where(np.hypot(v[..., 0] / LX, v[..., 1] / LY) < 1.05, 0, -99))
            a = a * sst(-0.05, soft, (v[..., 2] - g) / size[:, None])
        self.me.vertices.foreach_set("co", v.astype(np.float32).ravel())
        d = np.stack([a, np.repeat(shade[:, None], K * K, 1), np.repeat(seed[:, None], K * K, 1)], -1)
        self.me.attributes["pdat"].data.foreach_set("vector", d.astype(np.float32).ravel())
        self.me.attributes["pph"].data.foreach_set("value", np.repeat(phase, K * K).astype(np.float32))
        self.me.update()


HOOK_CAM = ((0.0, -20.5, 8.4), (0.0, 3.0, 3.3), 52)  # frame 0 of the film and the last frame of the calm plate


def pose(cam, loc, tgt, fov=None):
    cam.location = loc
    aim(cam, tgt)
    if fov:
        cam.data.angle_y = math.radians(fov)


def hx(p, i):
    """repeatable random 0..1 per particle and generation"""
    return np.modf(np.abs(np.sin((p + 1) * 12.9898 + i * 78.233) * 43758.5453))[0]


# ---------- gas running from the lake through the notch and down the valley
class River:
    def __init__(self, w, n, L0=2.0, L1=46.0, **kw):
        r = np.random.RandomState(12)
        self.n, self.L0, self.L1 = n, L0, L1
        self.s0, self.q, self.h, self.k = r.rand(n), r.uniform(-1, 1, n), r.rand(n), r.uniform(0.7, 1.3, n)
        self.p = Puffs("river", n, w.C, **kw)
        self.sp = r.uniform(-.5, .5, n)

    def update(self, sec, front, speed, cam, thick=1.0, alpha=0.75, size=1.0, dens=1.0):
        s = self.L0 + ((self.s0 + sec * speed * self.k * 0.9 / (self.L1 - self.L0)) % 1) * (self.L1 - self.L0)
        wid = 1.0 + 0.045 * np.maximum(s - 6, 0) + 2.4 * sst(6.0, 3.0, s)
        wob = 0.25 * np.sin(s * 1.3 + self.k * 9 + sec * 1.1)
        x, y = s, valley(s) + (self.q * wid + wob)
        near = np.clip((front - s) / 2.6, 0, 1)
        sz = size * self.k * (0.50 + 0.022 * np.maximum(s - 6, 0)) * (0.35 + 0.65 * near)
        g = np.maximum(height(x, y), np.where(s < 5.2, 0, -99))
        sz = sz * (1 + 0.8 * np.exp(-((s - 5.8) / 1.2) ** 2))
        lift = (0.08 + 0.62 * self.h ** 1.6 * (1 - 0.6 * self.q ** 2)) * thick
        z = g + lift * (0.4 + 0.6 * near) + 0.62 * np.exp(-((s - 5.8) / 1.3) ** 2)
        a = alpha * np.clip((front - s) / 0.8, 0, 1) * sst(self.L0, self.L0 + 1.5, s) * sst(self.L1, self.L1 - 5, s)
        sh = 0.30 + 0.62 * self.h ** 1.3 * (0.75 + 0.25 * self.q) + 0.06 * np.sin(self.k * 40)
        self.p.set(np.column_stack([x, y, z]), sz, a, sh, self.sp, sec * 0.55 + self.k * 7, cam, squash=0.8)
