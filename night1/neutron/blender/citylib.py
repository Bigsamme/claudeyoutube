"""New York at blue hour in kilometres ((0, 0) = Central Park reservoir, +y north) with a neutron star of 20 km over it. Satellite pictures of 2016 give rivers, parks and streets; the lights and houses are made from them."""
import json, os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender")]
from kit import *
from extras import bloom, fog
from rig import Act, Hold
F = os.path.join(R, "night1", "neutron")
MID, STAR = np.array((.1, .4, 0.0)), 14.0
AZ, UP, DIST, FOV = -115.0, 22.0, 58.0, 42.0


def fast_mesh(name, v, f, C, mat=None, smooth=True):
    me = bpy.data.meshes.new(name); f = np.asarray(f); me.vertices.add(len(v)); me.vertices.foreach_set("co", np.asarray(v, np.float32).ravel()); me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, f.shape[1], dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", np.full(len(f), smooth))
    if mat: me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), C)


def star_mat(name="star", scale=1.0, strength=1.0):
    """the skin of a dead star, dimmed: pale blue, mottled, with a net of brighter seams. Object coordinates on a unit ball"""
    m, t = new_mat(name); co = t.n("ShaderNodeTexCoord").outputs["Object"]
    n1 = t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 2.6 * scale, "Detail": 9.0, "Roughness": .62, "Distortion": .6}).outputs[0]
    v = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeVectorMath", {0: co, 1: t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 5.0 * scale, "Detail": 4.0}).outputs["Color"], "Scale": .22}, operation="SCALE").outputs[0]}).outputs[0], "Scale": 5.5 * scale}, feature="DISTANCE_TO_EDGE").outputs[0]
    seam = t.math("EXPONENT", t.math("MULTIPLY", v, -26.0)); face = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]
    r = t.n("ShaderNodeValToRGB", {0: n1}); e = r.color_ramp.elements; e[0].position, e[0].color = .3, (*lin("#2C62B8"), 1); e[1].position, e[1].color = .72, (*lin("#D5EBFF"), 1); q = e.new(.5); q.color = (*lin("#78B2F2"), 1)
    k = t.math("ADD", t.math("ADD", .5, t.math("MULTIPLY", seam, 1.1)), t.math("MULTIPLY", t.math("POWER", face, 2.6), 1.5))
    s = t.n("ShaderNodeValue"); s.outputs[0].default_value = strength; m["gain"] = s.name
    em = t.n("ShaderNodeEmission", {"Color": r.outputs[0], "Strength": t.math("MULTIPLY", k, s.outputs[0])}); t.n("ShaderNodeOutputMaterial", {"Surface": em.outputs[0]}); return m
def gain(m, x): m.node_tree.nodes[m["gain"]].outputs[0].default_value = x


def halo_mat(name="halo", color="#6FB1FF"):
    """soft air glow round a ball: additive, brightest at the rim of the ball (object radius 1 = edge of the glow)"""
    m, t = new_mat(name, blended=True); f = t.n("ShaderNodeLayerWeight", {"Blend": .5}).outputs["Facing"]; s = t.n("ShaderNodeValue"); s.outputs[0].default_value = 1.0; m["gain"] = s.name
    k = t.math("MULTIPLY", t.math("POWER", t.math("SUBTRACT", 1.0, f, clamp=True), 2.6), s.outputs[0])
    e = t.n("ShaderNodeEmission", {"Color": (*lin(color), 1), "Strength": k}); t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeAddShader", {0: e.outputs[0], 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]}); m.use_backface_culling = True; return m


class City:
    def __init__(s, star=True, samples=32):
        s.sc, s.C = sc, C = setup("EEVEE", samples=samples, exposure=.25); bloom(sc, 1.1, 7); sc.eevee.use_shadows = True
        w = sc.world.node_tree; T = NT(w); d = T.n("ShaderNodeSeparateXYZ", {0: T.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]; r = T.n("ShaderNodeValToRGB", {0: T.math("ADD", T.math("MULTIPLY", d, .5), .5)})
        e = r.color_ramp.elements; e[0].position, e[0].color = .503, (*lin("#1B2B4E"), 1); e[1].position, e[1].color = .78, (*lin("#03060F"), 1); q = e.new(.53); q.color = (*lin("#253A66"), 1); q = e.new(.6); q.color = (*lin("#0E1D3F"), 1)
        st = T.n("ShaderNodeTexVoronoi", {"Vector": T.n("ShaderNodeTexCoord").outputs["Generated"], "Scale": 130.0}); dot = T.math("LESS_THAN", st.outputs["Distance"], .045); star_ = T.math("MULTIPLY", T.math("MULTIPLY", dot, T.math("GREATER_THAN", d, .1)), T.math("POWER", T.n("ShaderNodeSeparateColor", {0: st.outputs["Color"]}).outputs[0], 3.0))
        b1 = T.n("ShaderNodeBackground", {"Color": r.outputs[0], "Strength": 1.0}); b2 = T.n("ShaderNodeBackground", {"Color": (.8, .9, 1, 1), "Strength": T.math("MULTIPLY", star_, 1.6)}); T.n("ShaderNodeOutputWorld", {"Surface": T.n("ShaderNodeAddShader", {0: b1.outputs[0], 1: b2.outputs[0]}).outputs[0]})
        s.ground(); s.houses(); s.cam = camera(sc, (0, -60, 30), (0, 0, 0), fov=FOV); s.cam.data.clip_start, s.cam.data.clip_end = .02, 900
        # a little sky light so that the land never drowns
        L = bpy.data.lights.new("dusk", "SUN"); L.energy, L.color, L.angle = .14, lin("#7FA0E8"), .5; o = link(bpy.data.objects.new("dusk", L), C); o.rotation_euler = (.6, .3, 0)
        s.star = None
        if star:
            v, f = ico(7); s.sm = star_mat(); s.star = fast_mesh("star", v, f, C, s.sm); s.hm = halo_mat(); v, f = ico(5); s.halo = fast_mesh("halo", v, f, C, s.hm)
            P = bpy.data.lights.new("starlight", "POINT"); P.color, P.shadow_soft_size = lin("#A9D0FF"), 9.0; P.use_shadow = False; P.specular_factor = .3; s.lamp = link(bpy.data.objects.new("starlight", P), C); s.put(STAR)

    def put(s, z, k=1.0, turn=0.0):
        """star with its middle z km up, k: how bright (0 = not there)"""
        if not s.star: return
        s.star.location = s.halo.location = s.lamp.location = (*MID[:2], z); s.star.scale = (10.0,) * 3; s.halo.scale = (11.6,) * 3; s.star.rotation_euler = (.3, .2, turn); gain(s.sm, .95 * k); gain(s.hm, .55 * k); s.lamp.data.energy = 15000 * k
        for o in (s.star, s.halo): o.hide_render = k <= .002

    def ground(s):
        lv = json.load(open(os.path.join(F, "src/maps/manhattan.json")))["levels"]; lv = [l for l in lv if 35 < l["w"] < 900][::-1]
        for i, l in enumerate(lv):
            k = l["w"] / 2; q = lv[i - 1]["w"] / 2 * .995 if i else 0
            if q: v = [(-k, -k), (k, -k), (k, k), (-k, k), (-q, -q), (q, -q), (q, q), (-q, q)]; fc = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
            else: v = [(-k, -k), (k, -k), (k, k), (-k, k)]; fc = [(0, 1, 2, 3)]
            fast_mesh(f"land{i}", [(*p, 0) for p in v], fc, s.C, s.land(l, i), smooth=False)

    def land(s, l, i):
        m, t = new_mat(f"land{i}"); pos = t.n("ShaderNodeNewGeometry").outputs["Position"]; uv = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeVectorMath", {0: pos, "Scale": 1 / l["w"]}, operation="SCALE").outputs[0], 1: (.5, .5, 0)}).outputs[0]
        im = t.n("ShaderNodeTexImage", {"Vector": uv}, interpolation="Linear", extension="EXTEND"); im.image = bpy.data.images.load(os.path.join(F, "public", l["file"])); c = t.n("ShaderNodeSeparateColor", {0: im.outputs[0]}).outputs
        wet = t.math("MULTIPLY", t.math("SUBTRACT", t.math("SUBTRACT", c[2], t.math("MULTIPLY", c[0], 1.2)), .02), 16.0, clamp=True)
        wet = t.math("MAXIMUM", wet, t.math("MULTIPLY", t.math("MULTIPLY", t.math("SUBTRACT", c[2], t.math("MULTIPLY", c[1], .86)), 60.0, clamp=True), t.math("LESS_THAN", c[0], .13)))
        town = t.math("MULTIPLY", t.math("SUBTRACT", t.math("SUBTRACT", c[0], t.math("MULTIPLY", c[2], .55)), .085), 7.5, clamp=True); town = t.math("MULTIPLY", town, t.math("SUBTRACT", 1.0, wet))
        def spots(size, cut, seed):
            a = t.n("ShaderNodeVectorMath", {0: pos, 1: (seed, seed * .7, 0)}).outputs[0]; v = t.n("ShaderNodeTexVoronoi", {"Vector": a, "Scale": 1 / size}); r = t.n("ShaderNodeSeparateColor", {0: v.outputs["Color"]}).outputs
            return t.math("MULTIPLY", t.math("MULTIPLY", t.math("SUBTRACT", cut, v.outputs["Distance"], clamp=True), 1 / cut), t.math("POWER", r[0], 3.0)), r[1]
        a, ca = spots(.11, .3, 3.1); b, cb = spots(.42, .16, 9.7)
        # avenues and cross streets of Manhattan and roughly everywhere else
        ro = t.n("ShaderNodeVectorRotate", {"Vector": pos, "Angle": math.radians(29)}, rotation_type="Z_AXIS").outputs[0]; xy = t.n("ShaderNodeSeparateXYZ", {0: ro}).outputs
        def lines(x, step, w): return t.math("LESS_THAN", t.math("PINGPONG", x, step / 2), w)
        grid_ = t.math("MULTIPLY", t.math("MAXIMUM", lines(xy[0], .27, .012), t.math("MULTIPLY", lines(xy[1], .16, .009), .55)), .3 if i == 0 else 0.0)
        big = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": .35, "Detail": 3.0}).outputs[0]; glow = t.math("ADD", t.math("ADD", t.math("MULTIPLY", a, 9.0), t.math("MULTIPLY", b, 15.0)), t.math("ADD", grid_, .035)); glow = t.math("MULTIPLY", t.math("MULTIPLY", glow, town), t.math("MULTIPLY", big, 1.5))
        col = t.n("ShaderNodeMix", {"Factor": t.math("POWER", ca, 4.0), "A": (*lin("#FF9A2E"), 1), "B": (*lin("#FFE9C4"), 1)}, data_type="RGBA").outputs["Result"]
        base = t.n("ShaderNodeMix", {"Factor": wet, "A": t.n("ShaderNodeVectorMath", {0: im.outputs[0], "Scale": .36}, operation="SCALE").outputs[0], "B": (.004, .012, .028, 1)}, data_type="RGBA").outputs["Result"]
        wav = t.n("ShaderNodeBump", {"Height": t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 9.0, "Detail": 5.0}).outputs[0], "Strength": .1, "Distance": .02})
        p = t.n("ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": t.math("SUBTRACT", .95, t.math("MULTIPLY", wet, .72)), "Emission Color": col, "Emission Strength": glow, "Normal": wav.outputs[0], "Specular IOR Level": t.math("MULTIPLY", wet, .8)})
        t.n("ShaderNodeOutputMaterial", {"Surface": fog(t, p.outputs[0], lin("#1B2B4E"), 150.0)}); return m

    def houses(s):
        """blocks on Manhattan's own street grid, towers in Midtown and Downtown, low houses on the other shores"""
        im = bpy.data.images.load(os.path.join(F, "blender/terrain/manhattan/color.jpg")); n = im.size[0]; px = np.empty(n * n * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(n, n, 4); r = np.random.RandomState(4); K = 40.0
        def ok(x, y):
            i, j = np.clip(((x / K + .5) * n).astype(int), 0, n - 1), np.clip(((y / K + .5) * n).astype(int), 0, n - 1); c = px[j, i]; return (c[:, 2] < c[:, 0] * 1.12) & (c[:, 0] > .3)
        a = math.radians(29); ux, uy = np.array((math.cos(a), -math.sin(a))), np.array((math.sin(a), math.cos(a)))
        P = np.array([(-4.35, -9.4), (-4.7, -6.3), (-3.0, -2.6), (.2, 3.2), (2.6, 7.6), (3.5, 10.3), (4.7, 9.6), (3.8, 6.0), (3.0, 1.6), (.4, -3.4), (-.7, -7.3), (-2.6, -8.8)])
        q = P.mean(0); P = q + (P - q) * (1.0 + .38 / np.linalg.norm(P - q, axis=1))[:, None]
        def inside(x, y):
            c = np.zeros(len(x), bool)
            for (x0, y0), (x1, y1) in zip(P, np.roll(P, -1, 0)): c ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0 + 1e-9) + x0)
            return c
        # rows along the avenues
        g = np.array([(u, v) for u in np.arange(-9, 9, .072) for v in np.arange(-13, 13, .06)]); u = g + r.uniform(-.012, .012, g.shape); X = u[:, :1] * ux + u[:, 1:] * uy; k = inside(X[:, 0], X[:, 1]) & ok(X[:, 0], X[:, 1]); X = X[k]
        def hill(cx, cy, sx, sy): q = X - (cx, cy); return np.exp(-((q @ ux) / sx) ** 2 - ((q @ uy) / sy) ** 2)
        t = np.clip(hill(-1.3, -3.6, .95, 1.6) + .9 * hill(-3.9, -8.6, .7, .8) + .3 * hill(.9, -1.4, .5, 3.0) + .25 * hill(-1.2, .3, .35, 3.0), 0, 1); h = .02 + .035 * r.rand(len(X)) + t * (.05 + .36 * r.rand(len(X)) ** 2.6); wd = np.where(h > .12, .040, .052) * r.uniform(.8, 1.1, len(X))
        Q = r.uniform(-20, 20, (52000, 2)); Q = Q[ok(Q[:, 0], Q[:, 1]) & ~inside(Q[:, 0], Q[:, 1])]; X = np.concatenate([X, Q]); h = np.concatenate([h, .008 + .016 * r.rand(len(Q)) + .09 * (r.rand(len(Q)) > .985)]); wd = np.concatenate([wd, r.uniform(.03, .06, len(Q))])
        c = np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)]) / 2; o = c[:, :1] * ux + c[:, 1:] * uy; v = np.zeros((len(X), 8, 3)); v[:, :4, :2] = v[:, 4:, :2] = X[:, None] + o[None] * wd[:, None, None]; v[:, 4:, 2] = h[:, None]
        f = np.array([(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); f = (f[None] + 8 * np.arange(len(X))[:, None, None]).reshape(-1, 4)
        m, T = new_mat("house"); geo = T.n("ShaderNodeNewGeometry"); pos = geo.outputs["Position"]; no = T.n("ShaderNodeSeparateXYZ", {0: geo.outputs["Normal"]}).outputs; side = T.math("LESS_THAN", no[2], .5)
        # windows: floors of 12 m (three storeys each, or they would flicker), columns of 9 m
        cell = T.n("ShaderNodeVectorMath", {0: T.n("ShaderNodeVectorRotate", {"Vector": pos, "Angle": a}, rotation_type="Z_AXIS").outputs[0], 1: (.0093, .0093, .0125)}, operation="DIVIDE").outputs[0]; wn = T.n("ShaderNodeTexWhiteNoise", {"Vector": T.n("ShaderNodeVectorMath", {0: T.n("ShaderNodeVectorMath", {0: cell, 1: (.02, .02, .02)}).outputs[0]}, operation="FLOOR").outputs[0]}, noise_dimensions="3D"); fr = T.n("ShaderNodeSeparateXYZ", {0: T.n("ShaderNodeVectorMath", {0: cell}, operation="FRACTION").outputs[0]}).outputs
        lit = T.math("MULTIPLY", T.math("MULTIPLY", T.math("GREATER_THAN", wn.outputs[0], .5), T.math("GREATER_THAN", fr[2], .35)), side)
        col = T.n("ShaderNodeMix", {"Factor": T.n("ShaderNodeSeparateColor", {0: wn.outputs[1]}).outputs[1], "A": (*lin("#FF9C3A"), 1), "B": (*lin("#FFE3B0"), 1)}, data_type="RGBA").outputs["Result"]
        p = T.n("ShaderNodeBsdfPrincipled", {"Base Color": (.05, .06, .085, 1), "Roughness": .5, "Emission Color": col, "Emission Strength": T.math("MULTIPLY", lit, 1.5)}); T.n("ShaderNodeOutputMaterial", {"Surface": fog(T, p.outputs[0], lin("#1B2B4E"), 150.0)})
        fast_mesh("houses", v.reshape(-1, 3), f, s.C, m, smooth=False)


HOLDS = {"star_over_city": Hold((*MID[:2], STAR), DIST, az=AZ, up=UP, fov=FOV), "island_length": Hold((*MID[:2], 10.5), 70, az=AZ + 3, up=27, fov=FOV), "towers_below": Hold.seen((-5.9, -12.6, 1.05), (-3.95, -8.7, .95), fov=60), "star_skin": Hold.seen((-5.3, -11.4, .75), (-3.6, -7.9, 2.25), fov=62),
         "star_coin": Hold((*MID[:2], 11), 44, az=AZ - 8, up=16, fov=FOV)}
