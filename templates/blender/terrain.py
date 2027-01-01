"""The real relief of a real place, wearing its own satellite picture: heights and colours from scripts/fetch_map.py LAT LON --terrain KM. One unit is one kilometre, (0, 0) is the place, +y is north, z = 0 is the ground there.

  from kit import *; from terrain import Terrain; from rig import Act, Hold
  t = Terrain("night1/SLUG/blender/terrain/NAME", tall=1.4, sun=(35, 125), sky="#9FC3DE")    tall: heights exaggerated (1 = true; say so on screen above 1.5). sun: degrees above the horizon, compass direction it shines FROM
  t.cam                                       the camera for Act.animate
  t.z(x, y)                                   ground height at a point, for things that stand on it (a ghost, a ruler, a person); also in real metres above the sea: t.metres(x, y)
  t.water(metres)                             a level of water at a height above the sea (a lake, a flood; move it with obj.location.z = t.level(metres))
  fog=60, clear=8                             the haze starts after 8 km and thickens over the next 60
Example: night1/methods/blender/land.py. Keep the camera 1.5 km or more from what it looks at: the satellite picture is 30 m a pixel. EEVEE, about 0.7 s a frame at full size."""
import json, math, os
from pathlib import Path
import bpy, numpy as np

ROOT = Path(__file__).resolve().parents[2]
def rgb(h): c = [int(h.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1.0,)


class Terrain:
    def __init__(s, folder, tall=1.4, sun=(35, 125), sky="#A9C8DF", haze="#C4D3DC", fog=60, clear=8, warm=1.0, bright=1.0, grain=1.0):
        d = ROOT / folder; s.info = json.loads((d / "info.json").read_text(encoding="utf8")); s.h = np.load(d / "height.npy"); s.km, s.n, s.tall = s.info["km"], s.h.shape[0], tall; s.base = s.info["middle"]
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = s.scene = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in {e.identifier for e in type(sc.render).bl_rna.properties["engine"].enum_items} else "BLENDER_EEVEE_NEXT"
        sc.render.resolution_x, sc.render.resolution_y, sc.render.fps = 1080, 1920, 30; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .1
        n = s.n; a = (np.arange(n) + .5) / n * s.km - s.km / 2; X, Y = np.meshgrid(a, -a); Z = (s.h - s.base) * tall; s.a = a; s.Z = Z
        me = bpy.data.meshes.new("land"); me.vertices.add(n * n); me.vertices.foreach_set("co", np.stack([X, Y, Z], -1).astype(np.float32).ravel()); i = np.arange(n * n).reshape(n, n); q = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
        me.loops.add(q.size); me.loops.foreach_set("vertex_index", q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set("loop_start", np.arange(0, q.size, 4)); me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool))
        uv = me.uv_layers.new(name="uv"); u = (X.ravel()[q.ravel()] / s.km + .5, Y.ravel()[q.ravel()] / s.km + .5); uv.data.foreach_set("uv", np.stack(u, -1).astype(np.float32).ravel()); s.land = bpy.data.objects.new("land", me); sc.collection.objects.link(s.land)
        s.fogk, s.clear, s.haze = fog, clear, haze; m = s.material("land", rough=.95); T = m.node_tree; img = T.nodes.new("ShaderNodeTexImage"); img.image = bpy.data.images.load(str(d / "color.jpg")); img.interpolation = "Cubic"; b = m["bsdf"]; hs = T.nodes.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = .95; hs.inputs["Value"].default_value = 1.35 * bright
        bc = T.nodes.new("ShaderNodeBrightContrast"); bc.inputs["Contrast"].default_value = .06; bc.inputs["Bright"].default_value = .02; T.links.new(img.outputs[0], bc.inputs[0]); T.links.new(bc.outputs[0], hs.inputs["Color"])
        # the satellite picture ends at 30 m: finer specks of rock and scrub keep the ground alive close up
        geo = T.nodes.new("ShaderNodeNewGeometry"); no = T.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 30; no.inputs["Detail"].default_value = 11; no.inputs["Roughness"].default_value = .8; T.links.new(geo.outputs["Position"], no.inputs["Vector"])
        mx = T.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "OVERLAY"; mx.inputs[0].default_value = .34 * grain; T.links.new(hs.outputs[0], mx.inputs[6]); T.links.new(no.outputs["Fac"], mx.inputs[7]); T.links.new(mx.outputs[2], T.nodes[b].inputs["Base Color"])
        bu = T.nodes.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = .55 * grain; bu.inputs["Distance"].default_value = .03; T.links.new(no.outputs["Fac"], bu.inputs["Height"]); T.links.new(bu.outputs[0], T.nodes[b].inputs["Normal"]); me.materials.append(m)
        L = bpy.data.lights.new("sun", "SUN"); L.energy, L.angle, L.color = 4.6, .01, (1, .95 - .05 * warm, .88 - .13 * warm); so = s.sun = bpy.data.objects.new("sun", L); so.rotation_euler = (math.radians(90 - sun[0]), 0, math.radians(180 - sun[1])); sc.collection.objects.link(so)
        w = bpy.data.worlds.new("sky"); sc.world = w; w.use_nodes = True; W = w.node_tree; bg = W.nodes["Background"]; tc = W.nodes.new("ShaderNodeTexCoord"); sp = W.nodes.new("ShaderNodeSeparateXYZ"); r = W.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = .5, rgb(haze); r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = .72, rgb(sky)
        ma = W.nodes.new("ShaderNodeMath"); ma.operation = "MULTIPLY_ADD"; ma.inputs[1].default_value = .5; ma.inputs[2].default_value = .5; W.links.new(tc.outputs["Generated"], sp.inputs[0]); W.links.new(sp.outputs[2], ma.inputs[0]); W.links.new(ma.outputs[0], r.inputs[0]); W.links.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .85
        c = bpy.data.cameras.new("cam"); c.clip_start, c.clip_end = .002, 2000; s.cam = bpy.data.objects.new("cam", c); sc.collection.objects.link(s.cam); sc.camera = s.cam

    def material(s, name, color="#888888", rough=.8, emit=0.0, metal=0.0, alpha=1.0):
        """a material that fades into the haze with distance, like the land does"""
        m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; b = T.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = rgb(color); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["Specular IOR Level"].default_value = .15 if name == "land" else .5; m["bsdf"] = b.name
        if emit: b.inputs["Emission Color"].default_value = rgb(color); b.inputs["Emission Strength"].default_value = emit
        if alpha < 1: b.inputs["Alpha"].default_value = alpha; m.surface_render_method = "BLENDED"
        cd = T.nodes.new("ShaderNodeCameraData"); k = T.nodes.new("ShaderNodeMath"); k.operation = "DIVIDE"; k.inputs[1].default_value = -s.fogk; su = T.nodes.new("ShaderNodeMath"); su.operation = "SUBTRACT"; su.inputs[1].default_value = s.clear; su.use_clamp = False; mxd = T.nodes.new("ShaderNodeMath"); mxd.operation = "MAXIMUM"; mxd.inputs[1].default_value = 0; e = T.nodes.new("ShaderNodeMath"); e.operation = "EXPONENT"; f = T.nodes.new("ShaderNodeMath"); f.operation = "SUBTRACT"; f.inputs[0].default_value = 1
        em = T.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = rgb(s.haze); em.inputs[1].default_value = .85; mi = T.nodes.new("ShaderNodeMixShader"); T.links.new(cd.outputs["View Distance"], su.inputs[0]); T.links.new(su.outputs[0], mxd.inputs[0]); T.links.new(mxd.outputs[0], k.inputs[0]); T.links.new(k.outputs[0], e.inputs[0]); T.links.new(e.outputs[0], f.inputs[1]); T.links.new(f.outputs[0], mi.inputs[0]); T.links.new(b.outputs[0], mi.inputs[1]); T.links.new(em.outputs[0], mi.inputs[2]); T.links.new(mi.outputs[0], T.nodes["Material Output"].inputs[0]); return m

    def z(s, x, y):
        i, j = np.clip((np.asarray(x) + s.km / 2) / s.km * s.n - .5, 0, s.n - 1.01), np.clip((s.km / 2 - np.asarray(y)) / s.km * s.n - .5, 0, s.n - 1.01); a, b = i.astype(int), j.astype(int); u, v = i - a, j - b
        return (s.Z[b, a] * (1 - u) + s.Z[b, a + 1] * u) * (1 - v) + (s.Z[b + 1, a] * (1 - u) + s.Z[b + 1, a + 1] * u) * v
    def metres(s, x, y): return (s.z(x, y) / s.tall + s.base) * 1000
    def level(s, metres): return (metres / 1000 - s.base) * s.tall

    def water(s, metres, color="#1F4E63", size=None):
        k = (size or s.km) / 2; me = bpy.data.meshes.new("water"); me.from_pydata([(-k, -k, 0), (k, -k, 0), (k, k, 0), (-k, k, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new("water", me); o.location.z = s.level(metres); s.scene.collection.objects.link(o)
        m = s.material("water", color, rough=.12); T = m.node_tree; b = T.nodes[m["bsdf"]]; no = T.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 55; no.inputs["Detail"].default_value = 5; ge = T.nodes.new("ShaderNodeNewGeometry"); T.links.new(ge.outputs["Position"], no.inputs["Vector"]); bu = T.nodes.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = .12; bu.inputs["Distance"].default_value = .01; T.links.new(no.outputs["Fac"], bu.inputs["Height"]); T.links.new(bu.outputs[0], b.inputs["Normal"]); me.materials.append(m); return o
