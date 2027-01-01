"""The real relief of the Paricutin with its satellite picture, one shot for the whole act."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); sys.path[:0] = [os.path.join(R, "templates", "blender")]
from terrain import Terrain
from rig import Act, Hold
act = Act("night1/methods", "land", {"valley_spot": Hold((0, 0, -.1), 13, az=0, up=80, fov=46), "cone_side": Hold((0, .1, -.05), 3.4, az=-32, up=19, fov=46), "lava_edge": Hold((.75, 1.0, -.25), 3.9, az=-14, up=21, fov=46)})
t = Terrain("night1/methods/blender/terrain/paricutin", tall=1.4, sun=(27, 285), fog=30, clear=14)
act.animate(t.cam)
