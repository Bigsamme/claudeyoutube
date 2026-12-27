"""Shared Blender (4.2, EEVEE Next) helpers: timing, materials, particles, type, camera rig, compositor.

Stage(bg, env, glow_color, grain) sets the backdrop per film: bg is what the camera sees, env tints reflections and
ambient light. Defaults are neutral grey, so choose a backdrop that suits the subject.

World axes match the original video: x right, y up, z toward the viewer. The camera looks down -z.
Everything is a pure function of the frame number, so any frame can be rendered on its own.
"""
import math
import os
import struct

import bpy
import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920
ANCHOR_Y = 820  # screen y of the particle on every cut
F = 960 / math.tan(math.radians(20))  # focal length in pixels, 40 degree vertical fov
TAU = math.tau


# ---------- timing ----------
def clamp01(t):
    return np.clip(t, 0.0, 1.0)


def mix(a, b, t):
    return a + (b - a) * t


def linear(t):
    return t


def in_quad(t):
    return t * t


def out_quad(t):
    return 1 - (1 - t) ** 2


def in_cubic(t):
    return t ** 3


def out_cubic(t):
    return 1 - (1 - t) ** 3


def inout_cubic(t):
    return np.where(t < 0.5, 4 * t ** 3, 1 - (-2 * t + 2) ** 3 / 2)


def ramp(f, a, b, ease=inout_cubic):
    return ease(clamp01((f - a) / (b - a)))


def spring(f, at, damping=16.0, stiffness=110.0, mass=0.8):
    """Same physical spring Remotion uses."""
    if f < at:
        return 0.0
    t = (f - at) / 30
    w0 = math.sqrt(stiffness / mass)
    z = damping / (2 * math.sqrt(stiffness * mass))
    if z >= 1:
        return 1 - math.exp(-w0 * t) * (1 + w0 * t)
    wd = w0 * math.sqrt(1 - z * z)
    return 1 - math.exp(-z * w0 * t) * (z * w0 / wd * math.sin(wd * t) + math.cos(wd * t))


def hit(f, at, decay=6.0):
    return 0.0 if f < at else math.exp(-(f - at) / decay)


def beat(f):
    return math.exp(-(f % 15) / 5)


def expo_out(t):
    """cubic-bezier(0.16, 1, 0.3, 1)."""
    t = float(np.clip(t, 0, 1))
    lo, hi = 0.0, 1.0
    for _ in range(30):
        s = (lo + hi) / 2
        x = 3 * (1 - s) ** 2 * s * 0.16 + 3 * (1 - s) * s * s * 0.3 + s ** 3
        lo, hi = (s, hi) if x < t else (lo, s)
    return 3 * (1 - s) ** 2 * s + 3 * (1 - s) * s * s + s ** 3


# ---------- colour ----------
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)


AMBER = np.array(lin("#FFA51F"))
BONE = np.array(lin("#F2EBDD"))


# ---------- nodes and materials ----------
class NT:
    """Tiny node-tree builder."""

    def __init__(self, tree):
        self.t = tree
        tree.nodes.clear()

    def n(self, kind, inputs=None, **props):
        node = self.t.nodes.new(kind)
        for k, v in props.items():
            setattr(node, k, v)
        for k, v in (inputs or {}).items():
            sock = node.inputs[k]
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, sock)
            else:
                sock.default_value = v
        return node

    def math(self, op, a, b=0.0, c=0.0, clamp=False):
        return self.n("ShaderNodeMath", {0: a, 1: b, 2: c}, operation=op, use_clamp=clamp).outputs[0]


def new_mat(name, blended=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    if blended:
        m.surface_render_method = "BLENDED"
        m.use_transparent_shadow = True
    return m, NT(m.node_tree)


def surface_mat(name, base, rough=0.2, metal=0.0, rim=None, rim_power=0.6, objcol=0.0, emission=None, coat=0.0, bump=0.0, bump_scale=(60, 2, 2)):
    """Lit surface with an optional fresnel rim. `objcol` adds the object's own colour as emission."""
    m, t = new_mat(name)
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*base, 1), "Roughness": rough, "Metallic": metal, "Coat Weight": coat, "Coat Roughness": 0.05})
    total = None
    if rim:
        fres = t.n("ShaderNodeLayerWeight", {"Blend": 0.28}).outputs["Facing"]
        p = t.math("MULTIPLY", t.math("POWER", fres, 2.4), rim_power)
        total = t.n("ShaderNodeVectorMath", {0: rim, "Scale": p}, operation="SCALE").outputs[0]
    if emission:
        e = t.n("ShaderNodeCombineXYZ", {0: emission[0], 1: emission[1], 2: emission[2]}).outputs[0]
        total = e if total is None else t.n("ShaderNodeVectorMath", {0: total, 1: e}, operation="ADD").outputs[0]
    if objcol:
        o = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeObjectInfo").outputs["Color"], "Scale": objcol}, operation="SCALE").outputs[0]
        total = o if total is None else t.n("ShaderNodeVectorMath", {0: total, 1: o}, operation="ADD").outputs[0]
    if total is not None:
        t.t.links.new(total, b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = 1
    if bump:
        co = t.n("ShaderNodeMapping", {"Vector": t.n("ShaderNodeTexCoord").outputs["Object"], "Scale": bump_scale}).outputs[0]
        nz = t.n("ShaderNodeTexNoise", {"Vector": co, "Scale": 1.0, "Detail": 4}).outputs[0]
        t.t.links.new(t.n("ShaderNodeBump", {"Height": nz, "Strength": bump, "Distance": 0.02}).outputs[0], b.inputs["Normal"])
    t.n("ShaderNodeOutputMaterial", {"Surface": b.outputs[0]})
    return m


def additive_mat(name, profile):
    """Additive glow. `profile(t, d)` maps distance from the object's centre to brightness."""
    m, t = new_mat(name, blended=True)
    v = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeTexCoord").outputs["Object"]}, operation="LENGTH").outputs["Value"]
    info = t.n("ShaderNodeObjectInfo")
    e = t.n("ShaderNodeEmission", {"Color": info.outputs["Color"], "Strength": t.math("MULTIPLY", profile(t, v), info.outputs["Alpha"])})
    t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeAddShader", {0: e.outputs[0], 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0]})
    return m


def link(ob, coll):
    coll.objects.link(ob)
    return ob


def mesh_obj(name, verts, faces, coll, mat=None, smooth=True, parent=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if mat:
        me.materials.append(mat)
    ob = link(bpy.data.objects.new(name, me), coll)
    ob.parent = parent
    return ob


def ico(subdiv):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1)
    v = np.array([p.co[:] for p in bm.verts])
    f = [[p.index for p in q.verts] for q in bm.faces]
    bm.free()
    return v / np.linalg.norm(v, axis=1)[:, None], f


def cylinder(n=20):
    a = np.arange(n) * TAU / n
    v = [(math.cos(x), y, math.sin(x)) for y in (-0.5, 0.5) for x in a]
    f = [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    return v, f


def quad(name, coll, mat):
    return mesh_obj(name, [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], coll, mat, smooth=False)


def smooth_noise(p, seed, k, terms=14):
    """Smooth 3D noise from random sine waves."""
    r = np.random.RandomState(seed)
    out = np.zeros(len(p))
    for _ in range(terms):
        d = r.normal(size=3)
        d *= k * r.uniform(0.6, 1.3) / np.linalg.norm(d)
        out += np.sin(p @ d + r.uniform(0, TAU))
    return out / math.sqrt(terms / 2)


# ---------- particles ----------
_ps_mats = {}


def ps_mat(lit):
    if lit not in _ps_mats:
        m, t = new_mat(f"particles-{lit}")
        a = t.n("ShaderNodeAttribute", attribute_type="INSTANCER", attribute_name="acol").outputs["Color"]
        if lit:
            base = t.n("ShaderNodeVectorMath", {0: a, "Scale": 1.6}, operation="SCALE").outputs[0]
            s = t.n("ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": 0.28, "Emission Color": a, "Emission Strength": 0.16}).outputs[0]
        else:
            s = t.n("ShaderNodeEmission", {"Color": a}).outputs[0]
        t.n("ShaderNodeOutputMaterial", {"Surface": s})
        _ps_mats[lit] = m
    return _ps_mats[lit]


class Particles:
    """Instanced geometry driven by numpy arrays each frame."""

    def __init__(self, name, n, coll, lit=False, shape="ico", parent=None):
        self.n = n
        me = bpy.data.meshes.new(name)
        me.from_pydata([(0, 0, 0)] * n, [], [])
        me.attributes.new("psize", "FLOAT", "POINT")
        me.attributes.new("acol", "FLOAT_COLOR", "POINT")
        self.me = me
        self.ob = link(bpy.data.objects.new(name, me), coll)
        self.ob.parent = parent
        g = bpy.data.node_groups.new(name, "GeometryNodeTree")
        g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
        g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
        t = NT(g)
        gi = t.n("NodeGroupInput")
        if shape == "cube":
            src = t.n("GeometryNodeMeshCube", {"Size": (2, 2, 2)}).outputs[0]
        else:
            src = t.n("GeometryNodeMeshIcoSphere", {"Radius": 1.0, "Subdivisions": 2}).outputs[0]
            src = t.n("GeometryNodeSetShadeSmooth", {0: src}).outputs[0]
        src = t.n("GeometryNodeSetMaterial", {"Geometry": src, "Material": ps_mat(lit)}).outputs[0]
        size = t.n("GeometryNodeInputNamedAttribute", {"Name": "psize"}, data_type="FLOAT").outputs[0]
        inst = t.n("GeometryNodeInstanceOnPoints", {"Points": gi.outputs[0], "Instance": src, "Scale": size}).outputs[0]
        t.n("NodeGroupOutput", {0: inst})
        self.ob.modifiers.new("gn", "NODES").node_group = g

    def set(self, pos, size, col):
        """pos (n,3), size (n,) radius, col (n,3) linear colour times brightness."""
        self.me.vertices.foreach_set("co", np.asarray(pos, np.float32).ravel())
        self.pos, self.size = np.array(pos, np.float32), np.broadcast_to(np.asarray(size, np.float32), (self.n,)).copy()
        self.me.attributes["psize"].data.foreach_set("value", self.size)
        c = np.ones((self.n, 4), np.float32)
        c[:, :3] = col
        self.me.attributes["acol"].data.foreach_set("color", c.ravel())
        self.me.update()

    def clear_lens(self, cam, near=0.7, far=2.4):
        """Shrink particles about to hit the lens, where they would show as flat discs."""
        m = np.array(self.ob.matrix_world)
        d = np.linalg.norm(self.pos @ m[:3, :3].T + m[:3, 3] - np.array(cam), axis=1)
        self.me.attributes["psize"].data.foreach_set("value", (self.size * np.clip((d - near) / (far - near), 0, 1)).astype(np.float32))
        self.me.update()


# ---------- type ----------
class Font:
    def __init__(self, path):
        d = open(path, "rb").read()
        tabs = {}
        for i in range(struct.unpack(">H", d[4:6])[0]):
            o = 12 + i * 16
            tabs[d[o:o + 4].decode()] = struct.unpack(">I", d[o + 8:o + 12])[0]
        h = tabs["head"]
        self.upem = struct.unpack(">H", d[h + 18:h + 20])[0]
        ymin, ymax = struct.unpack(">h", d[h + 38:h + 40])[0], struct.unpack(">h", d[h + 42:h + 44])[0]
        a = tabs["hhea"]
        asc, desc = struct.unpack(">hh", d[a + 4:a + 8])
        self.asc, self.desc = asc / self.upem, -desc / self.upem
        self.box = (ymax - ymin) / self.upem  # Blender sizes type by the font's bounding box, not its em
        self.vf = bpy.data.fonts.load(path)


class Type:
    """One line of type, placed in original-video pixels and locked to the camera."""

    def __init__(self, coll, font, body, px, x, top, color, ls=0.0, lh=1.2, align="LEFT", rise=None, fade=None, weight=0.0, ls_anim=None):
        self.px, self.x, self.top, self.rise, self.fade, self.color = px, x, top, rise, fade, lin(color)
        self.font, self.lh, self.ls_anim = font, lh, ls_anim
        cu = bpy.data.curves.new(body, "FONT")
        cu.body = body
        cu.font = font.vf
        cu.align_x = align
        cu.size = px * font.box
        cu.offset = weight
        cu.resolution_u = 8
        self.cu = cu
        self.track(ls)
        m, t = new_mat("type-" + body)  # writes depth, so it stays sharp under depth of field
        info = t.n("ShaderNodeObjectInfo")
        wy = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Window"]}).outputs[1]
        self.clip = t.n("ShaderNodeValue")
        self.clip.outputs[0].default_value = -1
        vis = t.math("MULTIPLY", info.outputs["Alpha"], t.math("GREATER_THAN", wy, self.clip.outputs[0]))
        t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeMixShader", {0: vis, 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: t.n("ShaderNodeEmission", {"Color": info.outputs["Color"]}).outputs[0]}).outputs[0]})
        cu.materials.append(m)
        self.ob = link(bpy.data.objects.new("type-" + body, cu), coll)
        self.ob.visible_shadow = False

    def track(self, em):
        self.cu.space_character = 1 + 2 * em / self.font.box

    def baseline(self):
        return self.top + (self.lh - self.font.asc - self.font.desc) * self.px / 2 + self.font.asc * self.px

    def update(self, f, plane):
        dy, a = 0.0, 1.0
        if self.rise:
            f0, f1, dist, bottom = self.rise
            dy = dist * (1 - expo_out((f - f0) / (f1 - f0)))
            self.clip.outputs[0].default_value = 1 - bottom / H if dy > 0.01 else -1
        if self.fade:
            a = float(clamp01((f - self.fade[0]) / (self.fade[1] - self.fade[0])))
        if self.ls_anim:
            a0, a1, l0, l1 = self.ls_anim
            self.track(mix(l0, l1, float(ramp(f, a0, a1))))
        self.ob.matrix_world = plane @ Matrix.Translation((self.x, -(self.baseline() + dy), 0))
        self.ob.color = (*self.color, a)


def screen_plane(cam_matrix, dist):
    """Matrix taking original-video pixels (x, -y) to a plane `dist` in front of the camera."""
    s = dist / F
    return cam_matrix @ Matrix.Translation((-540 * s, ANCHOR_Y * s, -dist)) @ Matrix.Scale(s, 4)


def project(p, camz):
    return 540 + p[0] * F / (camz - p[2]), ANCHOR_Y - p[1] * F / (camz - p[2])


# ---------- stage ----------
class Stage:
    def __init__(self, bg="#8C8F94", env="#FFFFFF", env_power=1.0, grain=False, dust_span=None, dust_colors=("#FFFFFF", "#FFFFFF")):
        """bg, env: #RRGGBB. env_power: ambient strength (raise it for daylight). grain: only when Remotion adds none."""
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = self.sc = bpy.context.scene
        r = sc.render
        r.resolution_x, r.resolution_y, r.fps = W, H, 30
        r.engine = "BLENDER_EEVEE" if bpy.app.version >= (5, 0) else "BLENDER_EEVEE_NEXT"  # renamed back in 5.0
        e = sc.eevee
        e.taa_render_samples = 40
        e.use_raytracing = True
        e.ray_tracing_options.resolution_scale = "2"
        e.use_shadows = True
        r.image_settings.compression = 1
        if hasattr(r, "compositor_device"):
            r.compositor_device = os.environ.get("COMP_DEVICE", "GPU")
        sc.view_settings.view_transform = "Standard"
        sc.view_settings.look = "None"
        r.film_transparent = False
        w = sc.world = bpy.data.worlds.new("world")
        w.use_nodes = True
        t = NT(w.node_tree)
        # Reflections see soft studio panels; the camera sees the plain backdrop colour.
        d = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeTexCoord").outputs["Generated"]})
        top = t.math("MULTIPLY", t.math("POWER", t.math("MAXIMUM", d.outputs[1], 0.0), 3.0), 0.35)
        side = t.math("MULTIPLY", t.math("POWER", t.math("ABSOLUTE", d.outputs[0]), 8.0), 0.22)
        env = t.n("ShaderNodeBackground", {"Color": (*lin(env), 1), "Strength": t.math("MULTIPLY", t.math("ADD", t.math("ADD", top, side), 0.03 if env_power <= 1 else 0.25), env_power)})
        flat = t.n("ShaderNodeBackground", {"Color": (*lin(bg), 1), "Strength": 1.0})
        cam_ray = t.n("ShaderNodeLightPath").outputs["Is Camera Ray"]
        t.n("ShaderNodeOutputWorld", {"Surface": t.n("ShaderNodeMixShader", {0: cam_ray, 1: env.outputs[0], 2: flat.outputs[0]}).outputs[0]})

        self.base = sc.collection
        cd = bpy.data.cameras.new("cam")
        cd.sensor_fit = "VERTICAL"
        cd.angle_y = math.radians(40)
        cd.shift_y = -(960 - ANCHOR_Y) / H
        cd.clip_start, cd.clip_end = 0.05, 300
        self.cam = link(bpy.data.objects.new("cam", cd), self.base)
        sc.camera = self.cam

        def halo(t, d):
            d2 = t.math("MULTIPLY", d, d)
            edge = t.n("ShaderNodeMapRange", {"Value": d, "From Min": 1.0, "From Max": 0.5, "To Min": 0.0, "To Max": 1.0}, interpolation_type="SMOOTHSTEP").outputs[0]
            return t.math("MULTIPLY", t.math("POWER", t.math("DIVIDE", 0.03, t.math("ADD", d2, 0.03)), 1.7), edge)

        def ring(t, d):
            x = t.math("DIVIDE", t.math("SUBTRACT", d, 0.9), 0.022)
            return t.math("EXPONENT", t.math("MULTIPLY", t.math("MULTIPLY", x, x), -1.0))

        self.halo = quad("halo", self.base, additive_mat("halo", halo))
        ring_mat = additive_mat("ring", ring)
        self.rings = [quad(f"ring{i}", self.base, ring_mat) for i in range(10)]
        m, t = new_mat("core")
        t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeEmission", {"Color": (1, 0.72, 0.32, 1), "Strength": 3.2}).outputs[0]})
        v, fc = ico(4)
        self.core = mesh_obj("core", v, fc, self.base, m)
        for o in [self.halo, self.core, *self.rings]:
            o.visible_shadow = False

        self.lights = {}
        for name, kind, loc, col, size in [
            ("hero", "POINT", (0, 0, 0), (1, 0.50, 0.12), 0.08),
            ("key", "AREA", (-4.5, 5.0, 6.0), (1, 0.86, 0.68), 3.0),
            ("rim", "AREA", (4.5, 2.5, -4.0), (1, 0.55, 0.18), 3.0),
            ("fill", "AREA", (3.5, -4.0, 6.0), (0.75, 0.82, 1.0), 4.0),
        ]:
            ld = bpy.data.lights.new(name, kind)
            ld.color = col
            if kind == "AREA":
                ld.size = size
            else:
                ld.shadow_soft_size = size
            o = link(bpy.data.objects.new(name, ld), self.base)
            o.location = loc
            o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
            self.lights[name] = (o, Vector(loc))

        # Dust: a repeating volume, so it can fill a fixed frame or a long flight.
        n = 700 if dust_span is None else 5200
        r_ = np.random.RandomState(7)
        lo, hi = dust_span or (np.array([-4.5, -6, -8]), np.array([4.5, 6, -0.3]))  # behind the type plane, so specks never sit on letters
        self.dust_p = r_.uniform(lo, hi, (n, 3))
        self.dust_s = 0.004 + 0.009 * r_.rand(n) ** 2
        self.dust_c = np.where(r_.rand(n)[:, None] > 0.65, np.array(lin(dust_colors[0])), np.array(lin(dust_colors[1]))) * r_.uniform(0.12, 0.6, n)[:, None]
        self.dust = Particles("dust", n, self.base)
        self.compositor(grain)

    def compositor(self, grain):
        sc = self.sc
        sc.use_nodes = True
        sc.render.compositor_device = "GPU"
        t = NT(sc.node_tree)
        rl = t.n("CompositorNodeRLayers")
        gl = t.n("CompositorNodeGlare", {"Image": rl.outputs[0]}, glare_type="BLOOM", quality="HIGH", threshold=1.0, size=7, mix=-0.35)
        if not grain:
            t.n("CompositorNodeComposite", {0: gl.outputs[0]})
            return
        # Film grain at 6%, blended in display space like the original.
        self.grain_img = bpy.data.images.new("grain", W, H, float_buffer=True)
        self.grain_img.colorspace_settings.name = "Non-Color"
        g = t.n("CompositorNodeImage", image=self.grain_img)
        enc = t.n("CompositorNodeGamma", {0: gl.outputs[0], 1: 1 / 2.2}).outputs[0]
        m = t.n("CompositorNodeMixRGB", {0: 0.0627, 1: enc, 2: g.outputs[0]}).outputs[0]
        t.n("CompositorNodeComposite", {0: t.n("CompositorNodeGamma", {0: m, 1: 2.2}).outputs[0]})

    def grain(self, frame):
        v = np.random.RandomState(1000 + frame).rand(H, W).astype(np.float32)
        px = np.ones((H, W, 4), np.float32)
        px[:, :, :3] = v[:, :, None]
        self.grain_img.pixels.foreach_set(px.ravel())
        self.grain_img.update()

    def place(self, frame, f, s, origin=Vector((0, 0, 0)), rot=(0, 0, 0)):
        """Apply a set's camera, particle, rings and lights. `s` is the dict a set's update returns."""
        from mathutils import Euler
        cz = s["camz"]
        pivot = Matrix.Translation(origin) @ Euler((rot[0], rot[1], rot[2] + s.get("roll", 0))).to_matrix().to_4x4()
        cm = pivot @ Matrix.Translation((0, 0, cz))
        self.cam.matrix_world = cm
        face = cm.to_3x3().to_4x4()
        dof = self.cam.data.dof
        dof.use_dof = s.get("fstop", 0) > 0
        dof.aperture_fstop = s.get("fstop", 0) or 1
        dof.focus_distance = cz

        def put(o, p, size):
            o.matrix_world = Matrix.Translation(origin + Vector(p)) @ face @ Matrix.Scale(max(size, 1e-4), 4)

        p, size, power = s["hero"]
        persp = (cz - p[2]) / cz  # same apparent size however far forward it sits
        size *= persp * (1 + 0.14 * beat(frame))
        power *= 0.9 + 0.25 * beat(frame)
        put(self.halo, p, size * 1.15)
        self.halo.color = (1.0, 0.36, 0.035, 1.25 * power)
        put(self.core, p, size * 0.078 * min(1, power * 1.3))
        for i, o in enumerate(self.rings):
            rs = s.get("rings", [])
            live = None
            if i < len(rs):
                at, rp, radius, rpow, life = rs[i]
                k = (f - at) / life
                if 0 <= k < 1:
                    live = (rp, 0.15 + radius * (1 - (1 - k) ** 3), rpow * (1 - k) ** 2)
            o.hide_render = live is None
            if live:
                put(o, live[0], live[1])
                o.color = (1.0, 0.40, 0.04, live[2])
        lv = {"hero": 60, "key": 220, "rim": 260, "fill": 50, **s.get("lights", {})}
        for name, (o, loc) in self.lights.items():
            o.data.energy = lv[name] * (power if name == "hero" else 1)
            o.location = origin + (Vector(p) if name == "hero" else loc)
        q = self.dust_p + np.stack([0.12 * np.sin(frame * 0.012 + np.arange(len(self.dust_p))), np.full(len(self.dust_p), frame * 0.003), np.zeros(len(self.dust_p))], 1)
        self.dust.set(q, self.dust_s, self.dust_c * s.get("dust", 1.0))
        return cm
