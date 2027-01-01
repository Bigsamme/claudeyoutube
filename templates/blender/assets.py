"""High-quality imported 3D asset, Mixamo animation, and HDRI loader for StrataCurious Blender scenes.

Zero add-ons, works with `blender -b --factory-startup`, and plugs straight into `kit.py` (`sc.frame_set(f)`)
and `rig.py` (`Act` / `Hold`).

In a scene script:
  from kit import *
  from assets import load, play, hdri, write_credits

  hdri(sc, "overcast_sea", strength=1.0, yaw=35)
  jet = load("boeing_767", length=48.5, at=(0, 0, 12), yaw=180, coll=sc.collection)
  diver = load("human_diver", height=1.80, at=(0, 0, 0), coll=sc.collection)
  play(diver, "swim_forward", start=0, speed=0.85, loop=True)
  write_credits("night1/gimli")   # logs any CC-BY credits for auto.py / upload_youtube.py

Supported formats:
  - .glb / .gltf  (native glTF 2.0 importer: meshes, PBR materials, armatures, animations)
  - .fbx          (native FBX importer: Mixamo characters & motion-capture clips)
  - .blend        (native library append by collection or all scene objects)
  - .exr / .hdr   (Poly Haven HDRI skies via hdri())

Every imported asset is wrapped in a two-Empty hierarchy (root -> inner -> imported objects):
  - `inner` grounds bottom-center to (0, 0, 0) and aligns `forward_axis` to +Y.
  - `root` carries world location `at`, user rotation (pitch/roll/yaw), and uniform metric scale.
This keeps armatures, skeletal animations, and child transforms intact while guaranteeing exact metric scale.
"""
from __future__ import annotations

import json
import math
import os
from pathlib import Path
from typing import Iterable

import bpy
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
ASSETS_DIR = ROOT / "assets" / "blender"
MANIFEST_PATH = ASSETS_DIR / "manifest.json"
FREE_NO_CREDIT = {"cc0", "cc0 1.0", "public domain", "pdm", "pdm 1.0", "mixamo royalty-free"}
FORWARD_YAW = {"+Y": 0.0, "-Y": 180.0, "+X": 90.0, "-X": -90.0}

# Session-level list of assets loaded in this Blender run (for credit export).
USED: list[dict] = []


def load_manifest(path: Path = MANIFEST_PATH) -> dict:
    if not path.exists():
        return {"version": 1, "assets": {}}
    return json.loads(path.read_text(encoding="utf8"))


def _resolve(name_or_path: str | Path, manifest: dict | None = None) -> tuple[Path, dict]:
    """Resolve a manifest short name or filesystem path to (absolute Path, metadata dict)."""
    m = manifest if manifest is not None else load_manifest()
    assets = m.get("assets", {})
    key = str(name_or_path)
    if key in assets:
        meta = dict(assets[key])
        meta.setdefault("name", key)
        p = Path(meta["path"])
        if not p.is_absolute():
            p = ROOT / p
        if not p.exists():
            raise FileNotFoundError(f"Manifest asset {key!r} points to missing file: {p}")
        return p, meta

    p = Path(key)
    if not p.is_absolute():
        for base in (ASSETS_DIR, ROOT):
            cand = base / p
            if cand.exists():
                p = cand
                break
    if not p.exists():
        raise FileNotFoundError(
            f"3D asset not found: {name_or_path!r}. Check assets/blender/manifest.json or fetch it with scripts/fetch_3d_asset.py."
        )
    # Match against manifest by relative path if registered
    rel = p.resolve().relative_to(ROOT.resolve()).as_posix() if p.resolve().is_relative_to(ROOT.resolve()) else p.as_posix()
    for k, v in assets.items():
        if Path(v.get("path", "")).as_posix() == rel:
            meta = dict(v)
            meta.setdefault("name", k)
            return p, meta
    return p, {"name": p.stem, "path": rel, "license": "unknown", "author": "", "source_url": ""}


def _ensure_collection(coll=None):
    return coll if coll is not None else bpy.context.scene.collection


def _move_to_collection(objs: Iterable, coll):
    for ob in objs:
        for c in list(ob.users_collection):
            c.objects.unlink(ob)
        coll.objects.link(ob)


def _import_raw(path: Path, coll, blend_collection: str | None = None):
    """Import a .glb/.gltf/.fbx/.blend file and return (new_objects, new_actions)."""
    ext = path.suffix.lower()
    before_objs = set(bpy.data.objects)
    before_acts = set(bpy.data.actions)

    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=str(path))
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=str(path), automatic_bone_orientation=True)
    elif ext == ".blend":
        with bpy.data.libraries.load(str(path), link=False) as (data_from, data_to):
            if blend_collection and blend_collection in data_from.collections:
                data_to.collections = [blend_collection]
            elif data_from.collections:
                data_to.collections = [data_from.collections[0]]
            else:
                data_to.objects = list(data_from.objects)
            data_to.actions = list(data_from.actions)
        for c in data_to.collections if hasattr(data_to, "collections") else []:
            if c is None:
                continue
            for ob in list(c.all_objects):
                if ob.name not in coll.objects:
                    coll.objects.link(ob)
        for ob in data_to.objects if hasattr(data_to, "objects") else []:
            if ob is not None and ob.name not in coll.objects:
                coll.objects.link(ob)
    else:
        raise ValueError(f"Unsupported 3D asset format: {ext!r} ({path.name}). Use .glb, .gltf, .fbx, or .blend.")

    new_objs = [o for o in bpy.data.objects if o not in before_objs]
    new_acts = [a for a in bpy.data.actions if a not in before_acts]
    _move_to_collection(new_objs, coll)
    shapes = {b.custom_shape for o in new_objs if o.type == "ARMATURE" for b in o.pose.bones if b.custom_shape}
    for o in shapes:  # the glTF importer draws bones with a helper sphere: never part of the picture or of its size
        o.hide_render = o.hide_viewport = True
    return [o for o in new_objs if o not in shapes], new_acts


def _world_bounds(objs: Iterable) -> tuple[Vector, Vector]:
    """True outline of everything that is drawn: the evaluated vertices, not the corners of the object boxes,
    which stick out of a tilted part (and know nothing of a skeleton's pose) and would leave the model too small and floating."""
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    lo, hi = [math.inf] * 3, [-math.inf] * 3
    for o in objs:
        if o.type != "MESH" or o.hide_render:
            continue
        ev = o.evaluated_get(deps)
        me = ev.to_mesh()
        if len(me.vertices):
            co = np.empty(len(me.vertices) * 3, np.float32)
            me.vertices.foreach_get("co", co)
            m = np.array(ev.matrix_world)
            p = co.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]
            lo, hi = np.minimum(lo, p.min(0)), np.maximum(hi, p.max(0))
        ev.to_mesh_clear()
    if not np.all(np.isfinite(lo)):
        raise RuntimeError("the file has no visible mesh, so it has no size")
    return Vector([float(v) for v in lo]), Vector([float(v) for v in hi])


def _normalize_material(mat, style: str | None):
    """Apply optional cohesive StrataCurious look-dev treatment without breaking native PBR maps."""
    if not mat or not mat.use_nodes or not mat.node_tree:
        return
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if not bsdf:
        return
    if style == "stylized_strata":
        r_in = bsdf.inputs.get("Roughness")
        if r_in and not r_in.is_linked:
            r_in.default_value = max(0.38, min(0.85, float(r_in.default_value)))
        s_in = bsdf.inputs.get("Specular IOR Level") or bsdf.inputs.get("Specular")
        if s_in and not s_in.is_linked:
            s_in.default_value = min(0.45, float(s_in.default_value))
    elif style is None:
        # Guard against overly mirror-like default imports
        r_in = bsdf.inputs.get("Roughness")
        if r_in and not r_in.is_linked and float(r_in.default_value) < 0.04:
            r_in.default_value = 0.08


def _make_override_material(kind: str):
    name = f"SC_Asset_{kind}"
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    if kind == "silhouette":
        bsdf.inputs["Base Color"].default_value = (0.015, 0.020, 0.032, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.85
        if "Emission Color" in bsdf.inputs:
            # Subtle cool-slate rim via Layer Weight for clean readability on dark & light shots
            lw = nt.nodes.new("ShaderNodeLayerWeight")
            lw.inputs["Blend"].default_value = 0.25
            ramp = nt.nodes.new("ShaderNodeValToRGB")
            ramp.color_ramp.elements[0].position = 0.55
            ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
            ramp.color_ramp.elements[1].position = 1.0
            ramp.color_ramp.elements[1].color = (0.35, 0.42, 0.52, 1.0)
            nt.links.new(lw.outputs["Fresnel"], ramp.inputs["Fac"])
            nt.links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
            bsdf.inputs["Emission Strength"].default_value = 0.35
    elif kind == "ghost":
        if "SC_Ghost" in bpy.data.materials:
            bpy.data.materials.remove(mat)
            return bpy.data.materials["SC_Ghost"]
        bsdf.inputs["Base Color"].default_value = (0.85, 0.65, 0.20, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.4
        bsdf.inputs["Alpha"].default_value = 0.32
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (1.0, 0.72, 0.15, 1.0)
            bsdf.inputs["Emission Strength"].default_value = 0.4
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def _apply_style(meshes: Iterable, style: str | None):
    if style in ("silhouette", "ghost"):
        ov = _make_override_material(style)
        for ob in meshes:
            if not ob.data:
                continue
            if ob.data.materials:
                for i in range(len(ob.data.materials)):
                    ob.data.materials[i] = ov
            else:
                ob.data.materials.append(ov)
        return
    seen = set()
    for ob in meshes:
        for slot in ob.material_slots:
            if slot.material and slot.material not in seen:
                seen.add(slot.material)
                _normalize_material(slot.material, style)


class AssetHandle:
    """Handle returned by load(), exposing normalized transforms, bounds, armature, and NLA animation helpers."""

    def __init__(self, name: str, root, inner, objects: list, actions: list, meta: dict, size: tuple[float, float, float]):
        self.name = name
        self.root = root
        self.inner = inner
        self.objects = objects
        self.meshes = [o for o in objects if o.type == "MESH"]
        self.armature = next((o for o in objects if o.type == "ARMATURE"), None)
        self.actions = actions
        self.meta = meta
        self.size = size  # (width_x, length_y, height_z) in scene meters

    def set_pose(self, at=None, yaw=None, pitch=None, roll=None, scale=None):
        if at is not None:
            self.root.location = Vector(at)
        if any(v is not None for v in (pitch, roll, yaw)):
            rx, ry, rz = self.root.rotation_euler
            self.root.rotation_euler = (
                math.radians(pitch) if pitch is not None else rx,
                math.radians(roll) if roll is not None else ry,
                math.radians(yaw) if yaw is not None else rz,
            )
        if scale is not None:
            if isinstance(scale, (int, float)):
                self.root.scale = (scale, scale, scale)
            else:
                self.root.scale = Vector(scale)
        return self

    def play(self, action_name_or_path: str | Path, start: int = 0, speed: float = 1.0, loop: bool = True,
             blend_in: int = 0, trim: tuple[float, float] | None = None, source_fps: float | None = None):
        return play(self, action_name_or_path, start=start, speed=speed, loop=loop,
                    blend_in=blend_in, trim=trim, source_fps=source_fps)


def _record_usage(meta: dict, path: Path):
    lic = str(meta.get("license") or "unknown").strip()
    needs = lic.lower() not in FREE_NO_CREDIT
    entry = {
        "name": meta.get("name", path.stem),
        "path": meta.get("path", path.as_posix()),
        "source": meta.get("source", ""),
        "author": meta.get("author", ""),
        "license": lic,
        "source_url": meta.get("source_url") or meta.get("url", ""),
        "attribution_text": meta.get("attribution_text") or (
            f"{meta.get('name', path.stem)} by {meta.get('author', 'unknown')} ({lic}) — {meta.get('source_url') or meta.get('url', '')}".strip(" —")
        ),
        "needs_credit": needs,
    }
    if not any(u["name"] == entry["name"] and u["path"] == entry["path"] for u in USED):
        USED.append(entry)
    if os.environ.get("STRATA_FILM"):  # set by plates.sh: then no scene script can forget the credits
        write_credits(os.environ["STRATA_FILM"])


def load(
    name_or_path: str | Path,
    height: float | None = None,
    length: float | None = None,
    width: float | None = None,
    at: tuple[float, float, float] = (0.0, 0.0, 0.0),
    yaw: float = 0.0,
    pitch: float = 0.0,
    roll: float = 0.0,
    coll=None,
    style: str | None = None,
    forward_axis: str | None = None,
    blend_collection: str | None = None,
) -> AssetHandle:
    """Import, normalize, ground (z=at[2]), and scale a 3D asset to exact real-world metric dimensions."""
    path, meta = _resolve(name_or_path)
    target_coll = _ensure_collection(coll)
    new_objs, new_acts = _import_raw(path, target_coll, blend_collection=blend_collection)
    if not new_objs:
        raise RuntimeError(f"Imported 0 objects from {path}")

    # 1. Measure raw world bounds and ground bottom-center to origin via `inner` pivot
    mn, mx = _world_bounds(new_objs)
    cx, cy, mz = (mn.x + mx.x) * 0.5, (mn.y + mx.y) * 0.5, mn.z
    new_set = set(new_objs)
    roots = [o for o in new_objs if o.parent not in new_set]

    inner = bpy.data.objects.new(f"{meta.get('name', path.stem)}_inner", None)
    target_coll.objects.link(inner)
    inner.location = Vector((cx, cy, mz))
    bpy.context.view_layer.update()
    for o in roots:
        o.parent = inner
        o.matrix_parent_inverse = inner.matrix_world.inverted()

    # 2. Move grounded pivot to world origin and align forward axis to +Y
    inner.location = Vector((0.0, 0.0, 0.0))
    fwd = (forward_axis or meta.get("forward_axis") or "+Y").upper()
    if fwd not in FORWARD_YAW:
        raise ValueError(f"forward_axis must be one of {tuple(FORWARD_YAW)}, got {fwd!r}")
    inner.rotation_euler = (0.0, 0.0, math.radians(FORWARD_YAW[fwd]))
    bpy.context.view_layer.update()

    # 3. Compute exact metric uniform scale after forward alignment
    mn2, mx2 = _world_bounds(new_objs)
    dx, dy, dz = max(mx2.x - mn2.x, 1e-6), max(mx2.y - mn2.y, 1e-6), max(mx2.z - mn2.z, 1e-6)
    h_goal = height if height is not None else meta.get("default_height_m")
    l_goal = length if length is not None else meta.get("default_length_m")
    w_goal = width if width is not None else meta.get("default_width_m")

    if height is not None:
        s = float(height) / dz
    elif length is not None:
        s = float(length) / dy
    elif width is not None:
        s = float(width) / dx
    elif h_goal:
        s = float(h_goal) / dz
    elif l_goal:
        s = float(l_goal) / dy
    elif w_goal:
        s = float(w_goal) / dx
    else:
        s = 1.0

    # 4. Create clean user-facing `root` Empty with final world placement & uniform metric scale
    root = bpy.data.objects.new(f"{meta.get('name', path.stem)}_root", None)
    target_coll.objects.link(root)
    root.location = Vector(at)
    root.rotation_euler = (math.radians(pitch), math.radians(roll), math.radians(yaw))
    root.scale = (s, s, s)
    inner.parent = root
    bpy.context.view_layer.update()

    # 5. Optional look-dev normalization & credit logging
    meshes = [o for o in new_objs if o.type == "MESH"]
    _apply_style(meshes, style)
    _record_usage(meta, path)

    final_size = (round(dx * s, 4), round(dy * s, 4), round(dz * s, 4))
    return AssetHandle(meta.get("name", path.stem), root, inner, new_objs, new_acts, meta, final_size)


def _load_external_action(path: Path, clip_name: str):
    """Import an animation-only .fbx/.glb/.blend clip, keep only its Action, and delete temporary objects."""
    before_objs = set(bpy.data.objects)
    before_acts = set(bpy.data.actions)
    before_meshes = set(bpy.data.meshes)
    before_arms = set(bpy.data.armatures)
    ext = path.suffix.lower()

    if ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=str(path), automatic_bone_orientation=True)
    elif ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=str(path))
    elif ext == ".blend":
        with bpy.data.libraries.load(str(path), link=False) as (data_from, data_to):
            data_to.actions = list(data_from.actions)
    else:
        raise ValueError(f"Unsupported animation format: {ext!r}")

    new_acts = [a for a in bpy.data.actions if a not in before_acts]
    chosen = max(new_acts, key=lambda a: (a.frame_range[1] - a.frame_range[0])) if new_acts else None

    for o in [o for o in bpy.data.objects if o not in before_objs]:
        bpy.data.objects.remove(o, do_unlink=True)
    for m in [m for m in bpy.data.meshes if m not in before_meshes]:
        bpy.data.meshes.remove(m, do_unlink=True)
    for a in [a for a in bpy.data.armatures if a not in before_arms]:
        bpy.data.armatures.remove(a, do_unlink=True)
    for a in new_acts:
        if a is not chosen:
            bpy.data.actions.remove(a, do_unlink=True)

    if chosen is None:
        raise RuntimeError(f"No animation action found in {path}")
    chosen.name = f"SC_Act_{clip_name}"
    return chosen


def _bind_blender5_slot(strip, action):
    """Bind the OBJECT slot on Blender 4.4+/5.0 slotted Actions so NLA strips evaluate cleanly."""
    if hasattr(strip, "action_slot") and getattr(action, "slots", None):
        slot = next((s for s in action.slots if getattr(s, "target_id_type", "") == "OBJECT"), action.slots[0])
        try:
            strip.action_slot = slot
        except Exception:
            pass


def play(
    handle: AssetHandle,
    action_name_or_path: str | Path,
    start: int = 0,
    speed: float = 1.0,
    loop: bool = True,
    blend_in: int = 0,
    trim: tuple[float, float] | None = None,
    source_fps: float | None = None,
):
    """Attach an embedded or external (e.g. Mixamo .fbx) animation clip via NLA so kit.animate() drives it."""
    target = handle.armature or next((o for o in handle.objects if o.animation_data), handle.root)
    key = str(action_name_or_path)
    action = None

    # 1. Check embedded actions on this handle first
    for a in handle.actions:
        if a.name == key or key.lower() in a.name.lower():
            action = a
            break

    # 2. Check manifest or external file path (e.g., Mixamo .fbx in assets/blender/animations/)
    if action is None:
        manifest = load_manifest()
        if key in manifest.get("assets", {}) or Path(key).suffix.lower() in (".fbx", ".glb", ".gltf", ".blend"):
            clip_path, clip_meta = _resolve(key, manifest)
            action = _load_external_action(clip_path, clip_meta.get("name", clip_path.stem))
            if source_fps is None and clip_meta.get("fps"):
                source_fps = float(clip_meta["fps"])
            _record_usage(clip_meta, clip_path)
        else:
            # Fallback: search assets/blender/animations/<key>.(fbx|glb)
            for ext in (".fbx", ".glb", ".gltf", ".blend"):
                cand = ASSETS_DIR / "animations" / f"{key}{ext}"
                if cand.exists():
                    action = _load_external_action(cand, key)
                    break

    if action is None:
        avail = [a.name for a in handle.actions]
        raise KeyError(f"Action {key!r} not found on {handle.name!r} (embedded: {avail}) or in assets/blender/animations/.")

    ad = target.animation_data or target.animation_data_create()
    # Clear direct active action so NLA strips drive playback cleanly across beats
    ad.action = None
    tr = ad.nla_tracks.new()
    tr.name = f"{key}_{start}"

    f0, f1 = trim if trim is not None else (float(action.frame_range[0]), float(action.frame_range[1]))
    f1 = max(f0 + 1.0, f1)
    scene_fps = bpy.context.scene.render.fps / max(bpy.context.scene.render.fps_base, 1e-6)
    fps_ratio = (scene_fps / float(source_fps)) if source_fps else 1.0
    strip_scale = fps_ratio / max(float(speed), 1e-4)

    strip = tr.strips.new(name=tr.name, start=int(start), action=action)
    _bind_blender5_slot(strip, action)
    strip.action_frame_start = f0
    strip.action_frame_end = f1
    strip.scale = strip_scale
    strip.repeat = 100.0 if loop else 1.0
    strip.extrapolation = "HOLD_FORWARD" if not loop else "HOLD"
    strip.blend_type = "REPLACE"
    if blend_in > 0:
        strip.blend_in = float(blend_in)
    return strip


def hdri(sc, name_or_path: str | Path, strength: float = 1.0, yaw: float = 0.0,
         visible_bg: bool = True, bg_strength: float | None = None, bg_color: tuple[float, float, float] = (0.02, 0.025, 0.035)):
    """Load a CC0 .exr/.hdr HDRI environment map into `sc.world` with yaw rotation and separate camera-ray visibility."""
    path, meta = _resolve(name_or_path)
    if sc.world is None:
        sc.world = bpy.data.worlds.new("world")
    sc.world.use_nodes = True
    nt = sc.world.node_tree
    nt.nodes.clear()

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(yaw))
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(str(path), check_existing=True)

    bg_light = nt.nodes.new("ShaderNodeBackground")
    bg_light.inputs["Strength"].default_value = float(strength)

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    if visible_bg:
        bg_cam.inputs["Strength"].default_value = float(strength if bg_strength is None else bg_strength)
        nt.links.new(env.outputs["Color"], bg_cam.inputs["Color"])
    else:
        bg_cam.inputs["Color"].default_value = (*bg_color, 1.0)
        bg_cam.inputs["Strength"].default_value = 1.0

    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputWorld")

    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
    nt.links.new(env.outputs["Color"], bg_light.inputs["Color"])
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_light.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])

    _record_usage(meta, path)
    return env.image


def used_credits(only_required: bool = False) -> list[dict]:
    """Return metadata records for assets loaded in this Blender session."""
    return [u for u in USED if (u["needs_credit"] or not only_required)]


def write_credits(film_dir: str | Path) -> Path:
    """Merge this run's loaded 3D assets into `<film_dir>/assets_3d.json` for uploader credit checks."""
    d = Path(film_dir)
    if not d.is_absolute():
        d = ROOT / d
    dst = d / "assets_3d.json"
    existing = json.loads(dst.read_text(encoding="utf8")) if dst.exists() else {}
    for u in USED:
        existing[u["name"]] = u
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    return dst
