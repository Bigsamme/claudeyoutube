"""The burning Darvaza pit in its desert. 1 unit = 10 m, so the hole is 7 wide and 3 deep. Pit(night) builds it; pit.update(sec, cam, alive) moves the fire.
alive: 0..1 share of the flames still burning (each has its own moment to go out)."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
from kit import *
from extras import *
from medlib import fbm, fast_mesh, rng, mixc, pose

def anoise(a, k, seed):
    r = np.random.RandomState(seed); s = 0
    for i in range(1, k + 1): s = s + np.sin(i * a + r.uniform(0, TAU)) * r.uniform(.4, 1) / i ** .8
    return s

def surf(q, a):
    """q: 0..1 floor centre to wall foot, 1..2 up the wall, 2.. out over the desert (q - 2 is the distance from the rim)"""
    q, a = np.broadcast_arrays(np.asarray(q, float), np.asarray(a, float))
    rim = 3.5 + .10 * anoise(a, 9, 4) + .035 * anoise(a * 1.0, 40, 9)
    foot = 2.95 + .13 * anoise(a, 7, 8)
    f, w, o = np.clip(q, 0, 1), np.clip(q - 1, 0, 1), np.maximum(q - 2, 0)
    talus = np.clip((f - .42) / .58, 0, 1)
    hz = 1.15 + .28 * anoise(a, 8, 21)                       # how high the rubble leans on the wall
    r = f * foot
    x, y = np.cos(a) * r, np.sin(a) * r
    z = -3.0 + hz * talus ** 1.25 + .13 * (fbm(x * 1.6 + 30, y * 1.6 + 30, 3, 5) - .5) * 2 + .05 * np.sin(x * 9) * np.sin(y * 8)
    z0 = -3.0 + hz
    zz = z0 + (0 - z0) * w
    ledge = .09 * np.sin(zz * 9 + 1.2 * np.sin(a * 3)) + .05 * np.sin(zz * 23 + 2 * np.sin(a * 5)) + .10 * (fbm(a * 9 + 50, zz * 3 + 50, 6, 4) - .5)
    ww = foot + (rim - foot) * w ** .8 - ledge * np.sin(np.pi * np.clip(w, .0, 1)) ** .5
    r = np.where(q > 1, ww, r); z = np.where(q > 1, zz, z)
    ro = rim + o
    X, Y = np.cos(a) * ro, np.sin(a) * ro
    dune = (fbm(X * .09 + 90, Y * .13 + 90, 11, 4) - .45) * np.clip(o / 14, 0, 1) * 2.6 + .05 * (fbm(X * 1.1 + 90, Y * 1.1 + 90, 2, 4) - .5) * np.clip(o * 3, 0, 1) - .10 * np.exp(-o * 2.2)
    r = np.where(q > 2, ro, r); z = np.where(q > 2, dune, z)
    return np.stack([np.cos(a) * r, np.sin(a) * r, z], -1)

FLAME = 1500
class Pit:
    def __init__(self, night=True, samples=20):
        sc, C = setup("EEVEE", samples=samples, size=(1080, 1920), look="", exposure=0.0)
        self.sc, self.C, self.T, self.GL = sc, C, Clock(), Clock()
        sc.eevee.use_raytracing = False
        # sky
        t = NT(sc.world.node_tree)
        d = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
        rp = t.n("ShaderNodeValToRGB", {0: rng(t, d, -.05, .75)}); e = rp.color_ramp.elements
        stops = [(0, "#4A3A5E"), (.12, "#2C3266"), (.4, "#121C48"), (1, "#070C26")] if night else [(0, "#F7B98E"), (.12, "#D9A0A8"), (.35, "#7C93C8"), (1, "#3A5C9E")]
        while len(e) < 4: e.new(.5)
        for q, (p, c) in zip(e, stops): q.position, q.color = p, (*lin(c), 1)
        star = t.n("ShaderNodeTexVoronoi", {"Vector": t.n("ShaderNodeTexCoord").outputs["Generated"], "Scale": 95.0}).outputs["Distance"]
        st = t.math("MULTIPLY", rng(t, star, .075, .02), 9.0 if night else 0.0)
        col = t.n("ShaderNodeMix", {6: rp.outputs[0], 7: (1, 1, 1, 1), 0: st}, data_type="RGBA", clamp_factor=False).outputs[2]
        bg1 = t.n("ShaderNodeBackground", {0: col, 1: 1.0}); bg2 = t.n("ShaderNodeBackground", {0: (*lin("#33427E" if night else "#8FA6DA"), 1), 1: .32 if night else .42})
        t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: bg2.outputs[0], 2: bg1.outputs[0]}).outputs[0]})
        ld = bpy.data.lights.new("moon", "SUN"); ld.energy, ld.color, ld.angle = (.55, lin("#9DB4FF"), .02) if night else (2.1, lin("#FFB98A"), .03)
        so = link(bpy.data.objects.new("moon", ld), C); so.rotation_euler = Vector((.55, .5, -.42 if night else -.33)).to_track_quat("-Z", "Y").to_euler()
        # ground, pit
        na = 720
        q = np.concatenate([np.linspace(0.002, 1, 110), np.linspace(1, 2, 90)[1:], 2 + np.geomspace(.012, 170, 150)])
        A = np.linspace(0, TAU, na + 1)
        V = surf(q[:, None], A[None, :])
        m, t = new_mat("ground")
        g = t.n("ShaderNodeNewGeometry"); P = g.outputs["Position"]; s = t.n("ShaderNodeSeparateXYZ", {0: P}).outputs
        rad = t.math("SQRT", t.math("ADD", t.math("MULTIPLY", s[0], s[0]), t.math("MULTIPLY", s[1], s[1])))
        fine = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": 5.5, "Detail": 9, "Roughness": .68}).outputs[0]
        big = t.n("ShaderNodeTexNoise", {"Vector": P, "Scale": .8, "Detail": 4}).outputs[0]
        lay = t.n("ShaderNodeTexNoise", {"W": t.math("ADD", t.math("MULTIPLY", s[2], 5.0), t.math("MULTIPLY", big, 1.4)), "Scale": 1.0, "Detail": 3}, noise_dimensions="1D").outputs[0]
        wall = mixc(t, rng(t, t.math("ADD", lay, t.math("MULTIPLY", t.math("SUBTRACT", fine, .5), .4)), .36, .64), "#6B3A24", "#D79A63")
        floor = mixc(t, rng(t, fine, .35, .68), "#3A241B", "#A97650")
        sand = mixc(t, fine, "#B98A5C", "#E6C08C")
        cz = mixc(t, rng(t, s[2], -2.05, -1.75), floor, wall)
        cz = mixc(t, rng(t, rad, 3.35, 3.75), cz, sand)
        bp = t.n("ShaderNodeBump", {"Height": fine, "Strength": .8, "Distance": .12}).outputs[0]
        b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": cz, "Roughness": .95, "Specular IOR Level": .1, "Normal": bp}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: fog(t, b, lin("#3A3560" if night else "#C79C9C"), 95.0)})
        fast_mesh("ground", V.reshape(-1, 3), na + 1, len(q), C, m)
        # flames: camera-facing cards with a procedural flame, added to what is behind them
        r = np.random.RandomState(5); n = FLAME
        qq = np.where(r.rand(n) < .52, r.normal(.93, .07, n), np.sqrt(r.rand(n)) * .92); wallm = r.rand(n) < .16
        qq = np.where(wallm, 1 + r.rand(n) ** 1.5 * .75, np.clip(qq, 0, 1.05)); aa = r.uniform(0, TAU, n) + .25 * np.sin(r.uniform(0, TAU, n))
        self.p = surf(qq, aa); self.p[:, 2] -= .03
        clump = fbm(self.p[:, 0] * 1.3 + 9, self.p[:, 1] * 1.3 + 9, 8, 3)
        self.h = (.13 + .42 * r.rand(n) ** 2.6) * (.55 + 1.3 * np.clip((clump - .3) * 2, 0, 1)) * np.where(wallm, .6, 1.0)
        big_i = r.rand(n) < .02; self.h[big_i] *= 1.9
        self.seed, self.die = r.rand(n), r.rand(n)
        self.die[np.argsort(-self.h)[:60]] *= .5
        m, t = new_mat("flame", blended=True)
        at = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeAttribute", attribute_name="fl").outputs["Vector"]}).outputs   # x -1..1, y 0..1, seed
        tt = self.T.of(t); sd = t.math("MULTIPLY", at[2], 97.0)
        nv = t.n("ShaderNodeCombineXYZ", {0: t.math("ADD", t.math("MULTIPLY", at[0], .9), sd), 1: t.math("SUBTRACT", t.math("MULTIPLY", at[1], 1.7), t.math("MULTIPLY", tt, 2.3)), 2: sd}).outputs[0]
        n1 = t.n("ShaderNodeTexNoise", {"Vector": nv, "Scale": 1.35, "Detail": 2.5, "Roughness": .5}).outputs[0]
        wob = t.math("MULTIPLY", t.math("MULTIPLY", t.math("SUBTRACT", n1, .5), 2.6), at[1])
        x = t.math("ABSOLUTE", t.math("ADD", at[0], wob))
        wid = t.math("MULTIPLY", t.math("POWER", t.math("SUBTRACT", 1.0, at[1], clamp=True), .8), t.math("ADD", .30, t.math("MULTIPLY", at[1], .55)))
        k = t.math("SUBTRACT", 1.0, t.math("DIVIDE", x, t.math("ADD", wid, .001)), clamp=True)
        k = t.math("MULTIPLY", k, rng(t, at[1], 0.0, .10))
        rp = t.n("ShaderNodeValToRGB", {0: k}); e = rp.color_ramp.elements
        while len(e) < 4: e.new(.5)
        for q0, (p0, c0) in zip(e, [(0, "#000000"), (.16, "#B02204"), (.5, "#FF7A10"), (.9, "#FFD070")]): q0.position, q0.color = p0, (*lin(c0), 1)
        em = t.n("ShaderNodeEmission", {0: rp.outputs[0], 1: .5 if night else .55}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeAddShader", {0: em, 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
        me = bpy.data.meshes.new("fl"); F = [(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i in range(n)]
        me.from_pydata(np.zeros((4 * n, 3)).tolist(), [], F); at = me.attributes.new("fl", "FLOAT_VECTOR", "POINT")
        co = np.zeros((n, 4, 3)); co[:, :, 0] = [-1, 1, 1, -1]; co[:, :, 1] = [0, 0, 1, 1]; co[:, :, 2] = self.seed[:, None]
        at.data.foreach_set("vector", co.astype(np.float32).ravel()); me.materials.append(m)
        self.fl = link(bpy.data.objects.new("fl", me), C); self.fl.visible_shadow = False
        # firelight
        self.L = []
        for i in range(9):
            a = i * TAU / 8; rr = 0 if i == 8 else 2.0
            ld = bpy.data.lights.new("fire", "POINT"); ld.color, ld.shadow_soft_size = lin("#FF7A22"), .35
            o = link(bpy.data.objects.new("fire", ld), C); o.location = (math.cos(a) * rr, math.sin(a) * rr, -1.75 if i < 8 else -1.0); self.L.append(o)
        ld = bpy.data.lights.new("glow", "POINT"); ld.color, ld.shadow_soft_size = lin("#FF7A2A"), 1.6
        self.up = link(bpy.data.objects.new("glow", ld), C); self.up.location = (0, 0, 1.6)
        # people on the rim and a small camp, for scale
        dark, _, _ = pbr("cloth", "#1B1A22", .9); 
        for k, (a, d) in enumerate([(-1.02, .30), (-1.10, .34), (-.97, .42), (-2.25, .28), (.6, .3), (1.9, .34), (2.0, .3)]):
            p = surf(2 + d, a); h = .19
            v, f = merge([struts([(p + [-.018, 0, 0], p + [-.012, 0, h * .5]), (p + [.018, 0, 0], p + [.012, 0, h * .5])], .013), struts([(p + [0, 0, h * .45], p + [0, 0, h * .82])], .030), struts([(p + [0, 0, h * .84], p + [0, 0, h * 1.0])], .019)])
            mesh_obj("man", v, f, C, dark)
        yurt, _, _ = pbr("yurt", "#D9CDB8", .9); lamp, tl = new_mat("lamp"); tl.n("ShaderNodeOutputMaterial", {0: tl.n("ShaderNodeEmission", {0: (*lin("#FFC878"), 1), 1: 4.0}).outputs[0]})
        for a, d in [(1.25, 13), (1.36, 14.5), (1.15, 15), (1.05, 13.4), (1.45, 17)]:
            p = surf(2 + d, a); v, f, _ = revolve([(0.001, 0), (.33, 0), (.33, .22), (.17, .36), (0.001, .40)], n=28)
            mesh_obj("yurt", v + p, f, C, yurt); w = Vector(p) + Vector((-math.cos(a), -math.sin(a), 0)) * .34
            v, f = box((w.x, w.y, w.z + .1), (.12, .05, .17)); mesh_obj("door", v, f, C, lamp)
        self.night = night
        self.cam = camera(sc, (0, -9, 6), (0, 0, -1), 50); bloom(sc, .9, 5); _soft(.32)

    def update(self, sec, alive=1.0):
        self.T.set(sec); n = FLAME
        bpy.context.view_layer.update()
        M = np.array(self.cam.matrix_world)[:3, :3]; right = M[:, 0]
        k = np.clip((alive - self.die * .97) / .03 + .0, 0, 1) if alive < 1 else np.ones(n)
        fl = 1 + .22 * np.sin(sec * 9 + self.seed * 50) + .14 * np.sin(sec * 17 + self.seed * 90)
        h = self.h * fl * k * 1.25; w = self.h * k * .44
        up = np.array([0, 0, 1.0]) * .82 + M[:, 1] * .35
        c = np.zeros((n, 4, 3)); bx = right[None] * w[:, None]
        c[:, 0] = self.p - bx; c[:, 1] = self.p + bx; c[:, 2] = c[:, 1] + up * h[:, None]; c[:, 3] = c[:, 0] + up * h[:, None]
        self.fl.data.vertices.foreach_set("co", c.astype(np.float32).ravel()); self.fl.data.update()
        g = max(alive, .0) ** .8
        for i, o in enumerate(self.L): o.data.energy = (48 if self.night else 14) * g * (1 + .16 * math.sin(sec * 7 + i * 2.1) + .10 * math.sin(sec * 13 + i * 4.3))
        self.up.data.energy = (110 if self.night else 10) * g * (1 + .07 * math.sin(sec * 8) + .05 * math.sin(sec * 14.6))

def _soft(k):
    """tone the shared bloom down (its strength is fixed at 1)"""
    ng = getattr(bpy.context.scene, "compositing_node_group", None)
    for nd in (ng.nodes if ng else []):
        if nd.type == "GLARE" and "Strength" in nd.inputs: nd.inputs["Strength"].default_value = k
