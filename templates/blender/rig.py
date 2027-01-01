"""ONE camera for a whole act in Blender, moved by the storyboard. The light and the set stay; only the camera travels from anchor to anchor, and every beat begins where the last one ended.

  from kit import *                      (or a set that does: from taiga import *)
  from rig import Act, Hold
  act = Act("night1/SLUG", "evidence", {"dead_forest": Hold((0, -10, 0), 58, az=0, up=24, fov=50), "standing_trunks": Hold((0, 0, 1), 5, az=14, up=2, fov=56)})
  act.animate(cam, update)               renders the plate like kit.animate (env OUT, FRAMES, SPP, PREVIEW), with the camera set before update(f)

Hold(look, dist, az, up, fov, roll)      how the camera holds an anchor: the point it looks at, how far away, degrees round it (0: seen from -y, 90: from +x), degrees above the horizon (under 89)
                                         That point stands where the eye rests, a little above the middle of the frame, just as in the drawn worlds (aim() in storyboard.ts)
Hold.seen(loc, look, fov)                the same from a camera position
act.total                                frames of the plate, with those the handoff after it still needs (env TOTAL wins); plate frame = frame of the scene, so Remotion plays it from 0
act.eye(f)                               camera position, for example to keep trees out of its way
act.points["name"] = (x, y, z)           more places of the set that Remotion needs
It writes src/tracks/SCENE.json: the camera of every frame and the named points, so Remotion can lay a ghost, a ruler or a ring on the real ground: track(json, "anchor" or [x, y, z], frame) in templates/remotion/Rig.tsx.
The movement follows the same rules as templates/remotion/storyboard.ts: change both together. No bpy needed until pose()."""
import json, math, os
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SOFT = np.exp(-(((np.arange(19) - 9) / 5) ** 2) / 2); SOFT /= SOFT.sum()


class Hold:
    def __init__(s, look, dist, az=0.0, up=20.0, fov=46.0, roll=0.0): s.look, s.dist, s.az, s.up, s.fov, s.roll = np.array(look, float), float(dist), float(az), float(up), float(fov), float(roll)

    @staticmethod
    def seen(loc, look, fov=46.0, roll=0.0):
        d = np.array(loc, float) - np.array(look, float); n = float(np.linalg.norm(d)); return Hold(look, n, math.degrees(math.atan2(d[0], -d[1])), math.degrees(math.asin(d[2] / n)), fov, roll)

    @property
    def v(s): return np.array([*s.look, math.log(s.dist * math.tan(math.radians(s.fov) / 2)), s.az, s.up, s.fov, s.roll])  # fourth: log of half the height it sees


def axes(v):
    """right, up and back of a camera state"""
    a, e, r = np.radians(v[[4, 5, 7]]); back = np.array([math.cos(e) * math.sin(a), -math.cos(e) * math.cos(a), math.sin(e)]); right = np.array([math.cos(a), math.sin(a), 0.0]); up = np.cross(back, right)
    return math.cos(r) * right + math.sin(r) * up, math.cos(r) * up - math.sin(r) * right, back


class Act:
    def __init__(s, film, scene, holds, ease=0.6):
        s.film, s.scene, s.ease = ROOT / film, scene, ease; b = json.loads((s.film / "src/storyboard.json").read_text(encoding="utf8")); q = next((i for i, x in enumerate(b["sequences"]) if x["scene"] == scene), None)
        if q is None: raise SystemExit(f"the storyboard has no scene {scene}")
        s.points = {k: h.look.tolist() for k, h in holds.items()}; s.size = b["size"]; mine = [x for x in b["beats"] if x["scene"] == scene]
        if "blender_3d" not in b["sequences"][q]["media"]: raise SystemExit(f"{scene} has no blender_3d beat")
        t0, nx = b["sequences"][q]["from"], b["sequences"][q + 1] if q + 1 < len(b["sequences"]) else None
        s.total = int(os.environ.get("TOTAL", mine[-1]["to"] - t0 + (nx["enter"].get("frames", 0) if nx else 0)))

        def hold(x, name):
            if name not in holds: raise SystemExit(f"{x['id']} needs the anchor {name}, but this act only has {', '.join(holds)}")
            return holds[name].v
        s.keys = [(mine[0]["from"] - t0, hold(mine[0], mine[0]["continuity"]["entry_anchor"]))]
        for x in mine:
            c, p = x["continuity"], s.keys[-1][1]; a, z = c["entry_anchor"], c["exit_anchor"]; v = s.nudge(p, c["camera_axis"], (x["to"] - x["from"]) / b["fps"]) if a == z else hold(x, z)
            if a != z: s.honest(x, p, v)
            s.keys.append((x["to"] - t0, v))

    def nudge(s, p, axis, sec):
        """A beat that stays with one thing still moves."""
        v, k = p.copy(), 0.07 * sec; right, up, _ = axes(p); h = math.exp(p[3]); w = 2 * h * s.size[0] / s.size[1]
        if axis == "zoom_in": v[3] -= k
        elif axis == "zoom_out": v[3] += k
        elif axis in ("pan_left", "pan_right"): v[:3] += right * 0.05 * w * sec * (1 if axis == "pan_right" else -1)
        elif axis in ("tilt_up", "tilt_down"): v[:3] += up * 0.07 * h * sec * (1 if axis == "tilt_up" else -1)
        elif axis == "orbit": v[4] += 4.0 * sec
        else: v[3] -= k / 2
        return v

    def honest(s, x, p, v):
        """The camera has to do what the storyboard says."""
        right, up, _ = axes((p + v) / 2); h = math.exp((p[3] + v[3]) / 2); d = v[:3] - p[:3]; dz, dx, dy, de = p[3] - v[3], d @ right / (2 * h * s.size[0] / s.size[1]), d @ up / (2 * h), v[5] - p[5]; c = x["continuity"]
        fine = {"zoom_in": dz > 0.02, "zoom_out": dz < -0.02, "pan_right": dx > 0.02, "pan_left": dx < -0.02, "tilt_up": dy > 0.02 or de < -2, "tilt_down": dy < -0.02 or de > 2}.get(c["camera_axis"], True)
        if not fine: raise SystemExit(f"{x['id']} says {c['camera_axis']}, but the way from {c['entry_anchor']} to {c['exit_anchor']} leads elsewhere: change the axis in beats.txt or the Hold of an anchor")

    def leg(s, f):
        K = s.keys; i = max((j for j in range(len(K) - 1) if f >= K[j][0]), default=0); (f0, a), (f1, b) = K[i], K[i + 1]; u, g = (f - f0) / max(1, f1 - f0), s.ease
        e = (1 + 2 * g) * u if u < 0 else 1 + (1 - g) * (u - 1) if u > 1 else (1 - g) * u + g * (1 - (1 - u) ** 3); k = b[3] - a[3]
        w = e if abs(k) < 0.01 else (math.exp(k * e) - 1) / (math.exp(k) - 1); v = a + (b - a) * e; v[:3] = a[:3] + (b[:3] - a[:3]) * w; return v

    def state(s, f): return sum(w * s.leg(f + i - 9) for i, w in enumerate(SOFT))
    def lens(s, f):
        """camera position, the point it looks at, vertical field of view and roll in degrees"""
        v = s.state(f); return v[:3] + axes(v)[2] * math.exp(v[3]) / math.tan(math.radians(v[6]) / 2), v[:3], float(v[6]), float(v[7])
    def eye(s, f): return s.lens(f)[0]

    def pose(s, cam, f):
        from kit import aim
        loc, look, fov, roll = s.lens(f); cam.location = loc.tolist(); aim(cam, look.tolist()); cam.data.sensor_fit, cam.data.angle_y = "VERTICAL", math.radians(fov)
        cam.data.shift_y = (0.43 if s.size[1] > s.size[0] else 0.46) - 0.5
        if roll: cam.rotation_euler.rotate_axis("Z", math.radians(roll))

    def export(s):
        d = s.film / "src/tracks"; d.mkdir(parents=True, exist_ok=True); cam = [[round(float(x), 4) for x in (*loc, *look, fov, roll)] for loc, look, fov, roll in map(s.lens, range(s.total))]
        (d / f"{s.scene}.json").write_text(json.dumps({"scene": s.scene, "size": list(s.size), "points": s.points, "cam": cam}) + "\n", encoding="utf8")

    def animate(s, cam, update=lambda f: None):
        from kit import animate
        def step(f): s.pose(cam, f); update(f)
        s.export(); animate(step, s.total)
