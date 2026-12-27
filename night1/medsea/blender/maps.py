"""Top-down relief stills for the Remotion maps, the Mediterranean dry (Remotion lays the water on top).
KIND=map (24W-48E, 6-66N), med (7W-37E, 29-47N), sicily (9-20E, 32-43.5N) or strait. OUT = jpg path. 1 px sizes are in TS Maps.tsx."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from medlib import *
KIND = os.environ["KIND"]
BOX = {"map": (-24, 48, 6, 66), "med": (-7, 37, 29, 47), "sicily": (9, 20, 32, 43.5), "strait": (-6.15, -4.95, 34.95, 36.97)}[KIND]
px = {"map": 2200, "med": 3400, "sicily": 2200, "strait": 1500}[KIND]
u = 100 if KIND == "strait" else 1
w, h = (BOX[1] - BOX[0]) * KX * u, (BOX[3] - BOX[2]) * KY * u
sc, C = setup("EEVEE", samples=24, look=None, size=(px, round(px * h / w)))
nx = {"map": 1500, "med": 2000, "sicily": 1500, "strait": 1300}[KIND]
Land(C, BOX, nx, round(nx * h / w), z={"map": .14, "med": .10, "sicily": .07, "strait": 4.0}[KIND], src="strait" if KIND == "strait" else "map", scale=6 if KIND == "strait" else 1)
o = (-5.55, 35.96) if KIND == "strait" else (13, 37)
cx, cy = ((BOX[0] + BOX[1]) / 2 - o[0]) * KX * u, ((BOX[2] + BOX[3]) / 2 - o[1]) * KY * u
cd = bpy.data.cameras.new("c"); cd.type, cd.ortho_scale, cd.clip_end = "ORTHO", max(w, h), 1000
cam = link(bpy.data.objects.new("c", cd), C); cam.location = (cx, cy, 200); sc.camera = cam
sunlight(C, (-.62, .55, .62), 3.3, angle=2)
ambient(sc, "#BFD8F0", .62)
sc.render.image_settings.file_format, sc.render.image_settings.quality = "JPEG", 90
sc.render.filepath = os.environ["OUT"]
bpy.ops.render.render(write_still=True)
print("DONE", KIND, sc.render.resolution_x, sc.render.resolution_y)
