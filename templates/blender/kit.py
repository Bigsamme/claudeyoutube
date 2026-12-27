"""Realistic-scene kit on top of core.py: Cycles/EEVEE setup, camera, softboxes, lofts, revolves, cut plates, gears.

setup(engine, samples, look, exposure, size)   empty 1080x1920 scene (size=(1920, 1080) for horizontal), GPU, denoised. PREVIEW=0.4 in the environment renders smaller and faster.
camera(loc, target, fov, fstop, focus)   vertical fov in degrees; focus = xyz point kept sharp (fstop=0: everything sharp)
softbox(loc, target, size, watts, color, size_y)
loft(rings)                              skin a list of equal-length point rings, ends capped -> verts, faces
revolve(profile, a0, a1, n)              sweep a closed (radius, height) outline round +Z; partial angles give cutaways
plate(name, outline, holes, depth, bevel, mat, coll, z)   extruded 2D shape with holes and polished edges
gear(teeth, r, depth) / spokes(n, r0, r1, bar)            outlines for plate()
pbr(name, color, rough, metal, ...)      principled material -> (material, NT, bsdf)
animate(update, total)                   render a film: update(f) poses the scene. Env: OUT dir, FRAMES "0-599" or "0,90,200", SPP samples.
                                         Finished frames are skipped, so a stopped render resumes.
path(keys, f, ease)                      smooth value through {frame: value or tuple}; clock(t) = a shader input you move per frame
"""
import os
import time

from core import *


def setup(engine="CYCLES", samples=192, look="AgX - Medium High Contrast", exposure=0.0, transparent=False, size=(W, H)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    r = sc.render
    pv = float(os.environ.get("PREVIEW", 1))
    r.resolution_x, r.resolution_y, r.resolution_percentage = *size, round(100 * pv)
    r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGBA" if transparent else "RGB"
    r.image_settings.compression = 1  # fast zlib (still lossless; avoids c=0/c=15 CPU stalls)
    if hasattr(r, "compositor_device"):
        r.compositor_device = os.environ.get("COMP_DEVICE", "GPU")  # Blender 5.0 defaults to CPU
    r.film_transparent = transparent
    if engine == "CYCLES":
        r.engine = "CYCLES"
        p = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("METAL", "OPTIX", "CUDA"):  # Mac, then NVIDIA
            try:
                p.compute_device_type = kind
            except TypeError:
                continue
            p.get_devices()
            for d in p.devices:
                d.use = d.type == kind
            sc.cycles.device = "GPU"
            break
        c = sc.cycles
        c.samples, c.use_denoising, c.denoiser = max(24, round(samples * pv)), True, "OPENIMAGEDENOISE"
        c.adaptive_threshold, c.sample_clamp_indirect, c.max_bounces = 0.015, 8, 10
    else:
        r.engine = "BLENDER_EEVEE" if bpy.app.version >= (5, 0) else "BLENDER_EEVEE_NEXT"  # renamed back in 5.0
        e = sc.eevee
        e.taa_render_samples, e.use_raytracing, e.use_shadows = samples, True, True
        e.ray_tracing_options.resolution_scale = os.environ.get("RT_SCALE", "2")  # half-res denoised RT (4x fewer rays)
    sc.view_settings.view_transform = "AgX" if look else "Standard"
    if look:
        sc.view_settings.look = look
    sc.view_settings.exposure = exposure
    sc.world = bpy.data.worlds.new("world")
    sc.world.use_nodes = True
    return sc, sc.collection


def aim(ob, target):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat("-Z", "Y").to_euler()


def camera(sc, loc, target, fov=40, fstop=0, focus=None, shift=(0, 0), roll=0):
    cd = bpy.data.cameras.new("cam")
    cd.sensor_fit, cd.angle_y, cd.clip_end = "VERTICAL", math.radians(fov), 1000
    cd.shift_x, cd.shift_y = shift
    ob = link(bpy.data.objects.new("cam", cd), sc.collection)
    ob.location = loc
    aim(ob, target)
    ob.rotation_euler.rotate_axis("Z", math.radians(roll))
    if fstop:
        cd.dof.use_dof, cd.dof.aperture_fstop = True, fstop
        bpy.context.view_layer.update()
        cd.dof.focus_distance = -(ob.matrix_world.inverted() @ Vector(focus or target)).z
    sc.camera = ob
    return ob


def softbox(sc, loc, target, size, watts, color="#FFFFFF", size_y=None):
    ld = bpy.data.lights.new("softbox", "AREA")
    ld.energy, ld.color, ld.size = watts, lin(color), size
    if size_y:
        ld.shape, ld.size_y = "RECTANGLE", size_y
    ob = link(bpy.data.objects.new("softbox", ld), sc.collection)
    ob.location = loc
    aim(ob, target)
    return ob


def loft(rings, caps=True):
    n = len(rings[0])
    v = np.concatenate(rings)
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(rings) - 1) for j in range(n)]
    if caps:
        f += [tuple(range(n))[::-1], tuple(range((len(rings) - 1) * n, len(rings) * n))]
    return v, f


def revolve(profile, a0=0.0, a1=TAU, n=96):
    """Returns verts, faces, and how many of the last faces are the cut ends (0 for a full turn)."""
    p, full = np.array(profile, float), abs(a1 - a0) >= TAU - 1e-6
    m = len(p)
    ang = np.linspace(a0, a1, n, endpoint=not full)
    v = np.concatenate([np.column_stack([p[:, 0] * math.cos(a), p[:, 0] * math.sin(a), p[:, 1]]) for a in ang])
    rows = n if full else n - 1
    f = [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(rows) for j in range(m)]
    if full:
        return v, f, 0
    return v, f + [tuple(range(m)), tuple(range((n - 1) * m, n * m))[::-1]], 2


def plate(name, outline, holes, depth, bevel, mat, coll, z=0.0, loc=(0, 0), rot=0.0):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.fill_mode, cu.extrude, cu.bevel_depth, cu.bevel_resolution = "2D", "BOTH", max(depth / 2 - bevel, 1e-4), bevel, 3
    cu.offset = -bevel
    for pts in [outline, *holes]:
        s = cu.splines.new("POLY")
        s.points.add(len(pts) - 1)
        s.points.foreach_set("co", np.column_stack([pts, np.zeros(len(pts)), np.ones(len(pts))]).astype(np.float32).ravel())
        s.use_cyclic_u = True
    cu.materials.append(mat)
    ob = link(bpy.data.objects.new(name, cu), coll)
    ob.location, ob.rotation_euler = (*loc, z), (0, 0, rot)
    return ob


def ring(r, n=64, at=(0, 0)):
    a = np.arange(n) * TAU / n
    return np.column_stack([np.cos(a) * r + at[0], np.sin(a) * r + at[1]])


def gear(teeth, r, depth, duty=0.5):
    """Rounded-tooth outline; r is the outer radius."""
    out = []
    for i in range(teeth):
        for u, k in ((-0.5, 0), (-0.29 * duty / 0.5, 0.05), (-0.23, 0.62), (-0.12, 0.93), (0, 1), (0.12, 0.93), (0.23, 0.62), (0.29 * duty / 0.5, 0.05)):
            a = (i + u) * TAU / teeth
            q = r - depth * (1 - k)
            out.append((math.cos(a) * q, math.sin(a) * q))
    return np.array(out)


def spokes(n, r0, r1, bar):
    """Window outlines that leave n straight-sided spokes of width `bar`."""
    out = []
    for i in range(n):
        a, b = i * TAU / n, (i + 1) * TAU / n
        w0, w1 = math.asin(min(0.95, bar / 2 / r0)), math.asin(bar / 2 / r1)
        o, q = np.linspace(a + w1, b - w1, 24), np.linspace(b - w0, a + w0, 10)
        out.append(np.concatenate([np.column_stack([np.cos(o), np.sin(o)]) * r1, np.column_stack([np.cos(q), np.sin(q)]) * r0]))
    return out


def pbr(name, color, rough=0.3, metal=0.0, **inputs):
    m, t = new_mat(name)
    c = lin(color) if isinstance(color, str) else color
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (*c, 1), "Roughness": rough, "Metallic": metal, **{k.replace("_", " "): v for k, v in inputs.items()}})
    t.n("ShaderNodeOutputMaterial", {"Surface": b.outputs[0]})
    return m, t, b


def path(keys, f):
    """Smooth (monotone-time Hermite) value through {frame: number or tuple}, at rest at both ends."""
    ks = sorted(keys)
    v = np.array([np.atleast_1d(keys[k]) for k in ks], float)
    if f <= ks[0] or f >= ks[-1]:
        o = v[0] if f <= ks[0] else v[-1]
    else:
        i = max(j for j, k in enumerate(ks) if k <= f)
        sl = np.zeros_like(v)
        for j in range(1, len(ks) - 1):
            sl[j] = (v[j + 1] - v[j - 1]) / (ks[j + 1] - ks[j - 1])
        h = ks[i + 1] - ks[i]
        u = (f - ks[i]) / h
        o = (2 * u ** 3 - 3 * u ** 2 + 1) * v[i] + (u ** 3 - 2 * u ** 2 + u) * h * sl[i] + (3 * u ** 2 - 2 * u ** 3) * v[i + 1] + (u ** 3 - u ** 2) * h * sl[i + 1]
    return float(o[0]) if len(o) == 1 else o


class Clock:
    """A value many materials can read. c.of(t) gives the socket inside tree t; c.set(x) moves them all."""

    def __init__(self):
        self.nodes = []

    def of(self, t):
        nd = t.n("ShaderNodeValue")
        self.nodes.append(nd)
        return nd.outputs[0]

    def set(self, x):
        for nd in self.nodes:
            nd.outputs[0].default_value = x


def refocus(cam, point):
    bpy.context.view_layer.update()
    cam.data.dof.focus_distance = -(cam.matrix_world.inverted() @ Vector(point)).z


def animate(update, total=600):
    sc = bpy.context.scene
    out, spec = os.environ["OUT"], os.environ.get("FRAMES", f"0-{total - 1}")
    fr = [int(x) for x in spec.split(",")] if "-" not in spec else range(int(spec.split("-")[0]), int(spec.split("-")[1]) + 1)
    os.makedirs(out, exist_ok=True)
    sc.frame_start, sc.frame_end = 0, total
    sc.render.use_persistent_data = True
    if sc.render.engine == "CYCLES":
        sc.cycles.samples = int(os.environ.get("SPP", 40))
        sc.cycles.adaptive_threshold = 0.03
        sc.cycles.denoising_use_gpu = True
        sc.cycles.denoising_prefilter = os.environ.get("PREFILTER", "ACCURATE")
    elif "SPP" in os.environ:
        sc.eevee.taa_render_samples = int(os.environ["SPP"])
    fmt = os.environ.get("FMT", "PNG" if sc.render.film_transparent else "JPEG").upper()
    if fmt == "JPEG" and not sc.render.film_transparent:
        sc.render.image_settings.file_format = "JPEG"
        sc.render.image_settings.color_mode = "RGB"
        sc.render.image_settings.quality = int(os.environ.get("JPG_Q", 95))
        ext = "jpg"
    else:
        sc.render.image_settings.file_format = "PNG"
        sc.render.image_settings.compression = int(os.environ.get("PNG_COMP", 1))
        ext = "png"
    for f in fr:
        dst = os.path.join(out, f"{f:04d}.{ext}")
        if os.path.exists(dst) or (ext == "jpg" and os.path.exists(os.path.join(out, f"{f:04d}.png"))):
            continue
        t0 = time.time()
        sc.frame_set(f)
        update(f)
        t1 = time.time()
        sc.render.filepath = os.path.join(out, f"part_{f:04d}.{ext}")
        bpy.ops.render.render(write_still=True)
        os.replace(sc.render.filepath, dst)  # only whole frames ever get the final name
        print(f"FRAME {f} pose {t1 - t0:.1f}s render {time.time() - t1:.1f}s", flush=True)
