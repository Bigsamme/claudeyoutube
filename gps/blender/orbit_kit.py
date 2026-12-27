"""Orbit scenes: a procedural Earth, its sky, and a GPS satellite. Shared by shot_a.py and shot_c.py. EEVEE, 1920x1080.

scene(samples, exposure)                    empty 16:9 scene with a soft bloom -> (sc, coll)
Earth(coll, R, sun, center, half, size, ...)   globe patch painted by earth_bake, shaded by its own small light model, so it is
                                            noise-free and fast. Axes: +Z of .ob is the point `center` (lon, lat). Parent or rotate .ob freely;
                                            call .pose() after moving it. sun = unit vector in world space.
Sky(sc, sun, ...)                           world: navy to cobalt backdrop, atmosphere glow around the globe, and a separate world that only
                                            reflections see (bright Earth below, dark space, warm sun side). .pose(cam, center, R) each frame.
stars(coll, n, cam_far)                     faint soft stars; parent to nothing, they sit at a fixed distance
satellite(coll) -> (root, wings)            GPS satellite, body about 1.2 units, 6.6 across the wings. Root empty: -Z points at Earth, wings along X.
                                            wings: two empties, turn them about X to follow the sun (cells face +Z).
screen(sc, cam, p)                          pixel position of a world point at 1920x1080
write_track(name, tracks)                   gps/src/anchors/<name>.json
"""
import json
import os
import sys

HERE_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE_, os.path.join(HERE_, "../../templates/blender")]
from kit import *
from bpy_extras.object_utils import world_to_camera_view

import earth_bake


def scene(samples=48, exposure=0.0, look="AgX - Medium High Contrast", bloom=-0.80):
    sc, C = setup("EEVEE", samples=samples, look=look, exposure=exposure)
    r = sc.render
    r.resolution_x, r.resolution_y = 1920, 1080
    r.image_settings.compression = 30
    sc.eevee.ray_tracing_options.resolution_scale = "2"
    sc.use_nodes = True
    r.compositor_device = "GPU"
    t = NT(sc.node_tree)
    rl = t.n("CompositorNodeRLayers")
    gl = t.n("CompositorNodeGlare", {"Image": rl.outputs[0]}, glare_type="BLOOM", quality="HIGH", threshold=1.2, size=7, mix=bloom)
    t.n("CompositorNodeComposite", {0: gl.outputs[0]})
    return sc, C


def vm(t, op, a, b=None, scale=None):
    i = {0: a}
    if b is not None:
        i[1] = b
    if scale is not None:
        i["Scale"] = scale
    nd = t.n("ShaderNodeVectorMath", i, operation=op)
    return nd.outputs["Value" if op in ("DOT_PRODUCT", "LENGTH", "DISTANCE") else "Vector"]


def mixc(t, f, a, b):
    return t.n("ShaderNodeMix", {"Factor": f, "A": (*a, 1) if isinstance(a, tuple) else a, "B": (*b, 1) if isinstance(b, tuple) else b}, data_type="RGBA").outputs["Result"]


def sstep(t, x, a, b):
    return t.n("ShaderNodeMapRange", {"Value": x, "From Min": a, "From Max": b}, interpolation_type="SMOOTHSTEP").outputs[0]


def image(name, a):
    im = bpy.data.images.new(name, a.shape[1], a.shape[0], alpha=True, float_buffer=True, is_data=True)
    im.alpha_mode = "CHANNEL_PACKED"
    im.pixels.foreach_set(np.asarray(a, np.float32).ravel())
    im.update()
    im.pack()
    return im


class Earth:
    def __init__(self, C, R, sun, center=(-10, 25), half=40, size=4096, spin=0, grid=500, haze=1.0, glint=1.0, light=1.0, night=0.012, sun_local=None, **bake):
        """sun_local: sun in the globe's own axes, for the painted cloud shadows (default: same as sun)."""
        S, K = earth_bake.bake(center, half, size, tuple(float(x) for x in (sun_local if sun_local is not None else sun)), spin, **bake)
        if os.environ.get("PAINT"):  # only fill the cache, no rendering
            print("painted")
            sys.exit()
        a = np.linspace(-1, 1, grid)
        u, v = np.meshgrid(a, a)
        q = np.sqrt(u * u + v * v) + 1e-9
        rho = np.minimum(q * math.radians(half), math.pi * 0.999)
        P = np.stack([u * np.sin(rho) / q, v * np.sin(rho) / q, np.cos(rho)], -1).reshape(-1, 3)
        i = np.arange(grid * grid).reshape(grid, grid)
        f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        me = bpy.data.meshes.new("earth")
        me.vertices.add(len(P))
        me.vertices.foreach_set("co", (P * R).astype(np.float32).ravel())
        me.loops.add(f.size)
        me.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
        me.polygons.add(len(f))
        me.polygons.foreach_set("loop_start", np.arange(0, f.size, 4, dtype=np.int32))
        me.update(calc_edges=True)
        me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
        uv = np.stack([(u + 1) / 2, (v + 1) / 2], -1).reshape(-1, 2)[f.ravel()]
        me.uv_layers.new(name="uv").data.foreach_set("uv", uv.astype(np.float32).ravel())
        self.ob, self.R = link(bpy.data.objects.new("earth", me), C), R
        self.ob.visible_shadow = False

        m, t = new_mat("earth")
        geo = t.n("ShaderNodeNewGeometry")
        self.c = t.n("ShaderNodeCombineXYZ")
        N = vm(t, "NORMALIZE", vm(t, "SUBTRACT", geo.outputs["Position"], self.c.outputs[0]))
        V = geo.outputs["Incoming"]
        L = tuple(float(x) for x in unit3(sun))
        uvn = t.n("ShaderNodeUVMap", uv_map="uv").outputs[0]
        ts, tk = (t.n("ShaderNodeTexImage", {0: uvn}, image=image(n, a), interpolation="Cubic", extension="EXTEND") for n, a in (("surf", S), ("cloud", K)))
        ks = t.n("ShaderNodeSeparateColor", {0: tk.outputs[0]})
        cover, clit, shade, rough = ks.outputs[0], ks.outputs[1], ks.outputs[2], tk.outputs["Alpha"]
        water = ts.outputs["Alpha"]
        mu, nv = vm(t, "DOT_PRODUCT", N, L), t.math("MAXIMUM", vm(t, "DOT_PRODUCT", N, V), 0.0)
        day = t.math("MULTIPLY", sstep(t, mu, -0.10, 0.22), t.math("ADD", t.math("MAXIMUM", mu, 0.0), 0.06))
        # sunlight reddens a little as it comes in low
        tint = mixc(t, sstep(t, mu, 0.0, 0.42), (1.0, 0.66, 0.42), (1.0, 0.965, 0.90))
        direct = t.math("MULTIPLY", day, 3.1 * light)
        sky = t.math("ADD", t.math("MULTIPLY", sstep(t, mu, -0.22, 0.5), 0.34 * light), night)
        lit = vm(t, "ADD", vm(t, "SCALE", tint, scale=t.math("MULTIPLY", direct, shade)), vm(t, "SCALE", (0.35, 0.60, 1.0), scale=sky))
        ground = vm(t, "MULTIPLY", ts.outputs[0], lit)
        # sun glint on water: a broad lobe with a tighter core, broken up by patches of rougher sea
        hv = t.math("MAXIMUM", vm(t, "DOT_PRODUCT", N, vm(t, "NORMALIZE", vm(t, "ADD", V, L))), 0.0)
        lobes = t.math("ADD", t.math("MULTIPLY", t.math("POWER", hv, 95.0), 0.17), t.math("MULTIPLY", t.math("POWER", hv, 480.0), 0.85))
        gl = t.math("MULTIPLY", t.math("MULTIPLY", lobes, water), t.math("MULTIPLY", shade, t.math("ADD", 0.35, t.math("MULTIPLY", rough, 1.3))))
        ground = vm(t, "ADD", ground, vm(t, "SCALE", (1.0, 0.86, 0.66), scale=t.math("MULTIPLY", gl, 1.5 * glint)))
        cloud = vm(t, "ADD", vm(t, "SCALE", tint, scale=t.math("MULTIPLY", t.math("MULTIPLY", direct, clit), 0.36)), vm(t, "SCALE", (0.42, 0.62, 1.0), scale=t.math("MULTIPLY", sky, 0.42)))
        col = mixc(t, cover, ground, cloud)
        # air between us and the ground: thicker toward the limb, blue, lit by the sun
        path_ = t.math("DIVIDE", 1.0, t.math("ADD", nv, 0.055))
        amt = t.math("SUBTRACT", 1.0, t.math("EXPONENT", t.math("MULTIPLY", t.math("SUBTRACT", path_, 0.55), -0.105 * haze)))
        air = mixc(t, sstep(t, nv, 0.0, 0.16), (0.34, 0.62, 1.0), (0.07, 0.21, 0.60))
        airl = t.math("MULTIPLY", sstep(t, mu, -0.16, 0.45), 1.15 * light)
        col = mixc(t, amt, col, vm(t, "SCALE", air, scale=airl))
        t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeEmission", {"Color": col}).outputs[0]})
        me.materials.append(m)
        self.pose()

    def pose(self):
        for i, x in enumerate(self.ob.matrix_world.translation):
            self.c.inputs[i].default_value = x


def unit3(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


class Sky:
    """top/low: backdrop colours; thick: atmosphere height as a share of the globe's radius."""

    def __init__(self, sc, sun, top="#08163A", low="#143272", thick=0.0085, glow=1.0, strength=1.0, up=(0, 0, 1), earthshine=1.0, key=None, fill=None):
        t = self.t = NT(sc.world.node_tree)
        L = tuple(float(x) for x in unit3(sun))
        d = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}, operation="NORMALIZE").outputs[0]
        self.rel, self.rad = t.n("ShaderNodeCombineXYZ"), t.n("ShaderNodeValue")  # camera relative to the globe's centre
        rel, R = self.rel.outputs[0], self.rad.outputs[0]
        b = vm(t, "LENGTH", vm(t, "CROSS_PRODUCT", rel, d))
        ahead = t.math("GREATER_THAN", t.math("MULTIPLY", vm(t, "DOT_PRODUCT", rel, d), -1.0), 0.0)
        h = t.math("DIVIDE", t.math("SUBTRACT", t.math("DIVIDE", b, R), 1.0), thick)  # height of the ray's closest point, in scale heights
        h = t.math("MAXIMUM", h, 0.0)
        close = vm(t, "NORMALIZE", vm(t, "ADD", rel, vm(t, "SCALE", d, scale=t.math("MULTIPLY", vm(t, "DOT_PRODUCT", rel, d), -1.0))))
        sunny = sstep(t, vm(t, "DOT_PRODUCT", close, L), -0.18, 0.55)
        e = lambda k, a: t.math("MULTIPLY", t.math("EXPONENT", t.math("MULTIPLY", h, -k)), a)
        air = vm(t, "ADD", vm(t, "ADD", vm(t, "SCALE", (0.34, 0.62, 1.0), scale=e(3.4, 1.15)), vm(t, "SCALE", (0.05, 0.22, 0.90), scale=e(1.05, 0.75))), vm(t, "SCALE", (0.012, 0.06, 0.32), scale=e(0.13, 0.20)))
        air = vm(t, "SCALE", air, scale=t.math("MULTIPLY", t.math("MULTIPLY", sunny, ahead), glow))
        wy = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Window"]}).outputs[1]
        back = vm(t, "SCALE", mixc(t, sstep(t, wy, 1.05, 0.0), lin(top), lin(low)), scale=strength)
        cam = t.n("ShaderNodeBackground", {"Color": vm(t, "ADD", back, air)})
        # what metal sees
        up = tuple(float(x) for x in unit3(up))
        alt = vm(t, "DOT_PRODUCT", d, up)
        n = t.n("ShaderNodeTexNoise", {"Vector": d, "Scale": 3.2, "Detail": 3}).outputs[0]
        ea = t.math("MULTIPLY", sstep(t, alt, -0.42, -0.78), t.math("ADD", 0.45, t.math("MULTIPLY", sstep(t, n, 0.42, 0.62), 1.15)))
        limb = t.math("EXPONENT", t.math("MULTIPLY", t.math("POWER", t.math("MULTIPLY", t.math("ADD", alt, 0.55), 9.0), 2.0), -1.0))
        side = t.math("POWER", t.math("MAXIMUM", vm(t, "DOT_PRODUCT", d, L), 0.0), 26.0)
        env = vm(t, "ADD", vm(t, "SCALE", (0.55, 0.74, 1.0), scale=t.math("MULTIPLY", ea, 0.95 * earthshine)), vm(t, "SCALE", (0.45, 0.70, 1.0), scale=t.math("MULTIPLY", limb, 1.0 * earthshine)))
        env = vm(t, "ADD", vm(t, "ADD", env, vm(t, "SCALE", (1.0, 0.86, 0.66), scale=t.math("MULTIPLY", side, 3.5))), (0.05, 0.075, 0.15))
        K = tuple(float(x) for x in unit3(key if key is not None else sun))
        soft = t.math("POWER", t.math("MAXIMUM", vm(t, "DOT_PRODUCT", d, K), 0.0), 5.0)
        env = vm(t, "ADD", env, vm(t, "SCALE", (1.0, 0.88, 0.72), scale=t.math("MULTIPLY", soft, 1.5)))
        if fill is not None:  # a large soft card for metal turned away from the key
            soft2 = t.math("POWER", t.math("MAXIMUM", vm(t, "DOT_PRODUCT", d, tuple(float(x) for x in unit3(fill))), 0.0), 22.0)
            env = vm(t, "ADD", env, vm(t, "SCALE", (1.0, 0.92, 0.80), scale=t.math("MULTIPLY", soft2, 1.6)))
        ref = t.n("ShaderNodeBackground", {"Color": env})
        t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: ref.outputs[0], 2: cam.outputs[0]}).outputs[0]})
        sc.world.cycles.sampling_method = "NONE"

    def pose(self, cam, center, R):
        for i, x in enumerate(Vector(cam) - Vector(center)):
            self.rel.inputs[i].default_value = x
        self.rad.outputs[0].default_value = R


def stars(C, n, dist, seed=3, px=1.15, bright=0.55, keep=None):
    """px: size in pixels at 35 degrees vertical field of view. keep(dirs) -> mask."""
    r = np.random.RandomState(seed)
    d = r.normal(size=(n, 3))
    d /= np.linalg.norm(d, axis=1)[:, None]
    if keep is not None:
        d = d[keep(d)]
    k = r.uniform(0, 1, len(d)) ** 5
    p = Particles("stars", len(d), C)
    warm = r.uniform(0, 1, len(d))[:, None]
    col = (np.array([0.62, 0.78, 1.0]) * (1 - warm) + np.array([1.0, 0.90, 0.76]) * warm) * (bright * (0.35 + 1.5 * k))[:, None]
    p.set(d * dist, dist / 1713 * px * (0.75 + 0.75 * k), col)
    p.ob.visible_shadow = False
    return p


# ---------- satellite ----------
def box(C, size, loc, mat, parent, bevel=0.012, name="box"):
    x, y, z = (s / 2 for s in size)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    o = mesh_obj(name, v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], C, mat, smooth=False, parent=parent)
    o.location = loc
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 3, "ANGLE"
        o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
        w = o.modifiers.new("w", "WEIGHTED_NORMAL")
        w.keep_sharp = True
    return o


def turned(C, prof, mat, parent, loc=(0, 0, 0), n=48, name="turned", split=40):
    """Lathe an open (radius, height) profile round Z."""
    p = np.array(prof, float)
    a = np.arange(n) * TAU / n
    v = np.concatenate([np.column_stack([p[:, 0] * math.cos(x), p[:, 0] * math.sin(x), p[:, 1]]) for x in a])
    m = len(p)
    f = [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + j + 1, i * m + j + 1) for i in range(n) for j in range(m - 1)]
    o = mesh_obj(name, v, f, C, mat, parent=parent)
    o.location = loc
    o.modifiers.new("s", "EDGE_SPLIT").split_angle = math.radians(split)
    return o


def tube(C, pts, r, mat, parent, cyclic=False, res=3, name="tube"):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", r, res
    s = cu.splines.new("POLY")
    s.points.add(len(pts) - 1)
    s.points.foreach_set("co", np.column_stack([pts, np.ones(len(pts))]).astype(np.float32).ravel())
    s.use_cyclic_u, s.use_smooth = cyclic, True
    cu.materials.append(mat)
    o = link(bpy.data.objects.new(name, cu), C)
    o.parent = parent
    return o


def empty(C, parent=None, loc=(0, 0, 0)):
    o = link(bpy.data.objects.new("empty", None), C)
    o.parent, o.location = parent, loc
    return o


def foil(name, color, scale=5.0, crinkle=0.55, rough=0.20):
    """Crumpled metallised film: sharp creases at three sizes (folded noise) over a slack ripple. crinkle: how deep."""
    m, t, b = pbr(name, color, rough, 1.0)
    co = t.n("ShaderNodeTexCoord").outputs["Object"]
    noise_ = lambda v, s, d_=0.0: t.n("ShaderNodeTexNoise", {"Vector": v, "Scale": s, "Detail": d_})
    w = vm(t, "SUBTRACT", noise_(co, scale * 0.8, 2.0).outputs["Color"], (0.5, 0.5, 0.5))
    co = vm(t, "ADD", co, vm(t, "SCALE", w, scale=0.12))
    h = t.math("MULTIPLY", noise_(co, scale * 0.45, 1.0).outputs[0], 0.9)
    for k, (s, a) in enumerate(((0.9, 1.0), (1.9, 0.62), (4.2, 0.30), (9.0, 0.12))):
        v = noise_(vm(t, "ADD", co, (k * 3.7, k * 1.9, k * 5.3)), scale * s).outputs[0]
        h = t.math("ADD", h, t.math("MULTIPLY", t.math("ABSOLUTE", t.math("SUBTRACT", v, 0.5)), a))  # |noise| folds into creases
    n = t.n("ShaderNodeBump", {"Height": h, "Strength": 1.0, "Distance": 0.30 * crinkle}).outputs[0]
    t.t.links.new(n, b.inputs["Normal"])
    v = noise_(co, scale * 1.3, 4.0).outputs[0]
    t.t.links.new(mixc(t, sstep(t, v, 0.35, 0.65), tuple(x * 0.86 for x in lin(color)), lin(color)), b.inputs["Base Color"])
    return m


def cells(name, nx, ny, lx, ly):
    """Solar cells on a panel lx by ly (object X, Y, centred): nx by ny cells, clipped corners, silver fingers."""
    m, t, b = pbr(name, "#0B2A78", 0.24, 0.0, Coat_Weight=0.35, Coat_Roughness=0.10, Specular_IOR_Level=0.45)
    s = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Object"]})
    u = t.math("MULTIPLY", t.math("ADD", t.math("DIVIDE", s.outputs[0], lx), 0.5), nx)
    v = t.math("MULTIPLY", t.math("ADD", t.math("DIVIDE", s.outputs[1], ly), 0.5), ny)
    cx, cy = (t.math("ABSOLUTE", t.math("SUBTRACT", t.math("FRACT", x), 0.5)) for x in (u, v))
    gap = t.math("MAXIMUM", sstep(t, cx, 0.462, 0.478), sstep(t, cy, 0.462, 0.478))
    gap = t.math("MAXIMUM", gap, sstep(t, t.math("ADD", cx, cy), 0.835, 0.85))
    bus = t.math("MULTIPLY", sstep(t, t.math("ABSOLUTE", t.math("SUBTRACT", cy, 0.20)), 0.022, 0.012), 0.55)
    ident = t.n("ShaderNodeCombineXYZ", {0: t.math("FLOOR", u), 1: t.math("FLOOR", v)}).outputs[0]
    r = t.n("ShaderNodeTexWhiteNoise", {0: ident}, noise_dimensions="3D").outputs[0]
    blue = mixc(t, r, lin("#0A2A86"), lin("#1547BE"))
    col = mixc(t, t.math("MAXIMUM", gap, bus), blue, lin("#A9BBD6"))
    t.t.links.new(col, b.inputs["Base Color"])
    t.t.links.new(t.math("ADD", 0.22, t.math("MULTIPLY", r, 0.10)), b.inputs["Roughness"])
    return m


def satellite(C):
    root = empty(C)
    gold = foil("gold foil", "#F0AC44", 5.0, 0.62, 0.20)
    amber = foil("amber foil", "#C97A2A", 7.0, 0.45, 0.22)
    silver = foil("silver foil", "#D7DCE2", 5.5, 0.30, 0.22)
    white, _, _ = pbr("white paint", "#E9EBEE", 0.45, 0.0)
    radiator, _, _ = pbr("radiator", "#AEBBCB", 0.28, 0.35, Coat_Weight=0.5, Coat_Roughness=0.12)
    alu, _, _ = pbr("alu", "#B9C0C9", 0.30, 1.0)
    dark, _, _ = pbr("dark", "#23262C", 0.45, 0.5)
    copper, _, _ = pbr("copper", "#E8A878", 0.22, 1.0)
    # body
    box(C, (1.16, 1.0, 1.22), (0, 0, 0), gold, root, 0.03)
    box(C, (1.20, 1.04, 0.05), (0, 0, 0.62), alu, root, 0.012)
    box(C, (1.20, 1.04, 0.06), (0, 0, -0.62), white, root, 0.012)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(C, (0.045, 0.045, 1.24), (sx * 0.585, sy * 0.505, 0), alu, root, 0.008)
    for sy in (-1, 1):  # radiator doors and an equipment patch on the wide faces
        box(C, (0.50, 0.035, 0.74), (-0.24, sy * 0.515, 0.12), radiator, root, 0.01)
        for k in range(4):
            box(C, (0.50, 0.012, 0.010), (-0.24, sy * 0.537, -0.16 + k * 0.187), alu, root, 0)
        box(C, (0.36, 0.05, 0.30), (0.30, sy * 0.52, 0.26), silver, root, 0.02)
        box(C, (0.30, 0.06, 0.22), (0.30, sy * 0.52, -0.16), amber, root, 0.02)
        turned(C, [(0.0, 0.05), (0.05, 0.05), (0.05, -0.02), (0.062, -0.03)], dark, root, (0.30, sy * 0.54, 0.26), 24).rotation_euler = (math.radians(-90 * sy), 0, 0)
        for x in (-0.54, 0.04, 0.545):
            box(C, (0.016, 0.006, 1.14), (x, sy * 0.503, 0), amber, root, 0)
        for z in (-0.36, 0.52):
            box(C, (1.12, 0.006, 0.016), (0, sy * 0.503, z), amber, root, 0)
        for x in (-0.44, -0.34, -0.14, -0.04):
            for z in (-0.44, 0.555):
                turned(C, [(0.0, 0.012), (0.014, 0.010), (0.018, 0.0)], alu, root, (x, sy * 0.505, z), 14).rotation_euler = (math.radians(-90 * sy), 0, 0)
        tube(C, [(0.12, sy * 0.525, -0.55), (0.12, sy * 0.525, -0.30), (0.10, sy * 0.525, -0.05), (0.10, sy * 0.525, 0.45), (0.16, sy * 0.525, 0.50), (0.30, sy * 0.525, 0.50)], 0.011, dark, root)
        tube(C, [(0.30, sy * 0.53, -0.27), (0.30, sy * 0.53, -0.40), (0.42, sy * 0.53, -0.46), (0.42, sy * 0.53, -0.58)], 0.009, dark, root)
        box(C, (0.16, 0.10, 0.10), (0.42, sy * 0.54, -0.50), alu, root, 0.012)
    for sx in (-1, 1):  # ends: silver blanket round the wing drive
        box(C, (0.03, 0.62, 0.62), (sx * 0.585, 0, 0.10), silver, root, 0.012)
        box(C, (0.02, 0.44, 0.22), (sx * 0.59, 0, -0.40), radiator, root, 0.008)
    # apogee motor and thrusters on the far side from Earth
    turned(C, [(0.09, 0.62), (0.055, 0.69), (0.065, 0.73), (0.105, 0.80), (0.135, 0.88), (0.128, 0.88), (0.098, 0.80), (0.05, 0.73)], dark, root)
    turned(C, [(0.36, 0.64), (0.36, 0.70), (0.33, 0.70), (0.33, 0.64)], alu, root)
    for sx in (-1, 1):
        for sy in (-1, 1):
            turned(C, [(0.018, 0.0), (0.014, 0.05), (0.034, 0.12), (0.030, 0.12)], alu, root, (sx * 0.47, sy * 0.40, 0.64), 20)
    # Earth deck: twelve helical L-band antennas, inner ring of four and outer ring of eight
    turned(C, [(0.0, -0.70), (0.47, -0.70), (0.47, -0.64)], silver, root, n=64)
    H0, H1 = -0.70, -1.30
    for i in range(12):
        ring_, k = (0.17, i) if i < 4 else (0.385, i - 4)
        a = (k + 0.5) * TAU / (4 if i < 4 else 8)
        o = empty(C, root, (ring_ * math.cos(a), ring_ * math.sin(a), 0))
        turned(C, [(0.0, H0 - 0.03), (0.082, H0 - 0.03), (0.088, H0)], alu, o, n=28)
        turned(C, [(0.022, H0), (0.018, (H0 + H1) / 2), (0.010, H1), (0.0, H1 - 0.006)], white, o, n=20)
        u = np.linspace(0, 1, 170)
        r = 0.062 - 0.030 * u
        q = u * TAU * 7
        tube(C, np.column_stack([np.cos(q) * r, np.sin(q) * r, H0 - 0.03 + (H1 - H0 + 0.05) * u]), 0.0058, copper, o, res=2, name="helix")
    # UHF crosslink mast and telemetry stubs
    tube(C, [(0.52, -0.42, -0.6), (0.52, -0.42, -1.12)], 0.012, white, root)
    tube(C, [(-0.52, 0.42, -0.6), (-0.52, 0.42, -1.02)], 0.012, white, root)
    turned(C, [(0.0, 0.0), (0.030, -0.03), (0.040, -0.09), (0.0, -0.13)], white, root, (0.52, -0.42, -1.10), 24)
    turned(C, [(0.0, 0.0), (0.030, -0.03), (0.040, -0.09), (0.0, -0.13)], white, root, (-0.52, 0.42, -1.00), 24)
    # wings: yoke, then three hinged panels
    wings = []
    PL, PW, GAP = 0.80, 1.06, 0.035
    cell = cells("cells", 9, 12, PL - 0.05, PW - 0.05)
    back, _, _ = pbr("panel back", "#2A2D33", 0.5, 0.2)
    for s in (-1, 1):
        w = empty(C, root, (s * 0.60, 0, 0.10))
        wings.append(w)
        turned(C, [(0.0, 0.0), (0.085, 0.0), (0.085, 0.07), (0.05, 0.10), (0.0, 0.10)], alu, w, n=32).rotation_euler = (0, math.radians(90 * s), 0)
        tube(C, [(s * 0.05, 0, 0), (s * 0.20, 0, 0)], 0.026, alu, w)
        tube(C, [(s * 0.20, 0, 0), (s * 0.36, 0.38, 0)], 0.017, alu, w)
        tube(C, [(s * 0.20, 0, 0), (s * 0.36, -0.38, 0)], 0.017, alu, w)
        for k in range(3):
            x = s * (0.36 + PL / 2 + k * (PL + GAP))
            box(C, (PL, PW, 0.024), (x, 0, 0), alu, w, 0.005)
            for z, mt in ((0.0135, cell), (-0.0135, back)):
                box(C, (PL - 0.05, PW - 0.05, 0.004), (x, 0, z), mt, w, 0)
            if k:
                for y in (-0.36, 0.0, 0.36):
                    box(C, (GAP + 0.03, 0.05, 0.034), (x - s * (PL + GAP) / 2, y, 0), dark, w, 0.004)
        tube(C, [(s * 0.36, -0.50, -0.02), (s * (0.36 + 3 * PL + 2 * GAP), -0.50, -0.02)], 0.007, alu, w)
        tube(C, [(s * 0.36, 0.50, -0.02), (s * (0.36 + 3 * PL + 2 * GAP), 0.50, -0.02)], 0.007, alu, w)
    return root, wings


def sunlamp(sc, sun, energy=5.0, color="#FFE9CC", angle=2.5, spec=0.22):
    """spec: how strongly metal mirrors the lamp itself; kept low so crumpled foil sparkles without flaring."""
    ld = bpy.data.lights.new("sun", "SUN")
    ld.energy, ld.color, ld.angle = energy, lin(color), math.radians(angle)
    ld.specular_factor = spec
    ob = link(bpy.data.objects.new("sun", ld), sc.collection)
    ob.rotation_euler = Vector(unit3(sun)).to_track_quat("Z", "Y").to_euler()
    return ob


def screen(sc, cam, p):
    q = world_to_camera_view(sc, cam, Vector(p))
    return [round(q.x * 1920, 1), round((1 - q.y) * 1080, 1)]


def write_track(name, tracks):
    json.dump(tracks, open(os.path.join(HERE_, f"../src/anchors/{name}.json"), "w"), separators=(",", ":"))
    print("anchors written:", {k: (v[0], v[len(v) // 2], v[-1]) for k, v in tracks.items()})
