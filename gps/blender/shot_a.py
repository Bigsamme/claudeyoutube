"""Shot A: a GPS satellite passes over the sunlit limb of the Earth. EEVEE, 900 frames, 1920x1080.
0-440 it crosses above the horizon from left to right (upper left stays empty); 440-900 the camera closes in until it fills the right half.
Env as kit.animate (OUT, FRAMES, PREVIEW); TRACK=1 only writes gps/src/anchors/a.json. First run paints the Earth (about 4 minutes, then cached)."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from orbit_kit import *

TOTAL, R = 900, 100.0
SUN = unit3((0.42, 0.90, 0.07))  # over the horizon to the right: rakes the clouds, puts the glint low on the right
KEY = unit3((0.42, -0.66, 0.52))  # the satellite's own sun, swung toward the camera so the foil reads
TRACK = os.environ.get("TRACK")
sc, C = scene(samples=int(os.environ.get("SPP", 40)), exposure=0.0)

cam = camera(sc, (0, 0, 140), (0, 100, 40), fov=35)
cam.data.clip_start, cam.data.clip_end = 0.5, 3000
TILT = math.radians(31)  # the painted patch is centred this far ahead of the camera

# camera: pitch below level, roll, height in Earth radii; the ground slides toward us
PITCH = {0: -38.5, 440: -36.5, 900: -33.5}
ROLL = {0: -5.0, 440: -4.0, 900: -5.5}
HEIGHT = {0: 1.420, 440: 1.400, 900: 1.385}
# satellite: where it is on screen, how far away, and how it is turned
SAT = {0: (400, 625), 220: (900, 522), 440: (1390, 405), 660: (1472, 425), 900: (1482, 450)}
DIST = {0: 17.0, 220: 14.6, 440: 12.2, 660: 8.9, 900: 7.3}
YAW = {0: 30.0, 440: -6.0, 660: -30.0, 900: -47.0}


def place(f):
    cam.location = (0, 0, R * path(HEIGHT, f))
    p = math.radians(path(PITCH, f))
    d = Vector((0, math.cos(p), math.sin(p)))
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    cam.rotation_euler.rotate_axis("Z", math.radians(path(ROLL, f)))
    bpy.context.view_layer.update()


def satpos(f):
    (x, y), k = path(SAT, f), path(DIST, f)
    h = math.tan(math.radians(17.5))
    return cam.matrix_world @ (Vector(((x - 960) / 540 * h, (540 - y) / 540 * h, -1)) * k)


def attitude(f):
    """Antennas face the Earth; leaned a little toward us so that the side, not the roof, is what we see."""
    up = (satpos(f).normalized() * 0.2 + cam.matrix_world.to_3x3() @ Vector((0, 1, 0))).normalized()
    fwd = Matrix.Rotation(math.radians(path(YAW, f)), 3, up) @ Vector((1, 0, 0))
    fwd = (fwd - up * fwd.dot(up)).normalized()
    return Matrix((fwd, up.cross(fwd), up)).transposed()


if TRACK:
    tr = {"sat": [], "earth": []}
    for f in range(TOTAL):
        place(f)
        tr["sat"].append(screen(sc, cam, satpos(f)))
        # the top of the limb, straight ahead of the camera
        z = cam.location.z / R
        a = math.acos(1 / z)
        tr["earth"].append(screen(sc, cam, (0, R * math.sin(a), R * math.cos(a))))
        if f % 60 == 0 or f == TOTAL - 1:  # keep the left wing tip out of the text zone
            print("wing tip", f, screen(sc, cam, satpos(f) + attitude(f) @ Vector((-3.47, 0, 0.1))))
    write_track("a", tr)
    sys.exit()

ql = np.array([SUN[0], SUN[1] * math.cos(TILT) - SUN[2] * math.sin(TILT), SUN[1] * math.sin(TILT) + SUN[2] * math.cos(TILT)])  # sun seen from the tilted patch
earth = Earth(C, R, SUN, center=(-23, 15), half=42, size=int(os.environ.get("BAKE", 4096)), spin=158, sun_local=ql, storms=((-24, -6, 0.30, 0.10), (-30, 24, 0.22, 0.09)), cover=-0.02, haze=0.62)
sky = Sky(sc, SUN, key=KEY, fill=(-0.86, -0.42, 0.22))
stars(C, 900, 2500, bright=0.5)
lamp = sunlamp(sc, KEY, 5.5)
sat, wings = satellite(C)


def update(f):
    place(f)
    earth.ob.rotation_euler = (-TILT + math.radians(1.6) * (f / TOTAL - 0.5), 0, 0)
    bpy.context.view_layer.update()
    earth.pose()
    sky.pose(cam.location, (0, 0, 0), R)
    lamp.data.energy = path({0: 4.5, 440: 3.0, 900: 6.5}, f)  # eased down while the foil faces the lamp squarely
    sat.location = satpos(f)
    sat.rotation_euler = attitude(f).to_euler()
    for w in wings:
        w.rotation_euler = (math.radians(38), 0, 0)


animate(update, TOTAL)
