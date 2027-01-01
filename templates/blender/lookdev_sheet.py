"""Contact sheet of the look-dev library: SHEET=folder blender -b --factory-startup --python-exit-code 1 -P templates/blender/lookdev_sheet.py [-- cycles]   writes FOLDER/NAME.png and times each picture."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lookdev import *
from extras import box, merge
out = Path(os.environ["SHEET"]).resolve(); out.mkdir(parents=True, exist_ok=True); how = "CYCLES" if "cycles" in sys.argv else "EEVEE"; only = os.environ.get("ONLY", "").split(",") if os.environ.get("ONLY") else None
def world(sc, c="#5B6675", k=.7): n = sc.world.node_tree.nodes["Background"]; n.inputs[0].default_value = (*lin(c), 1); n.inputs[1].default_value = k
def shoot(sc, name):
    t = time.time(); sc.render.filepath = str(out / f"{name}_{how.lower()}.png"); bpy.ops.render.render(write_still=True); print(f"SHEET {name} {how} {time.time() - t:.2f}s")
def stage(name):
    sc, coll = setup(how, 48 if how == "EEVEE" else 96, size=(540, 640)); use(); world(sc); softbox(sc, (-5, -7, 6), (0, 0, 0), 3, 1500, "#FFE2B8"); softbox(sc, (6, 2, 4), (0, 0, 0), 2, 700, "#8FB6E0"); return sc, coll
def block(coll, mat):
    ob = mesh_obj("block", *merge([box((-.75, 0, -.35), (1.5, 1.5, 1.3)), box((.7, .3, -.6), (1.2, 1.2, .8))]), coll, bpy.data.materials[mat], smooth=False)
    b = ob.modifiers.new("b", "BEVEL"); b.width, b.segments = .05, 2; s = ob.modifiers.new("s", "SUBSURF"); s.subdivision_type, s.levels, s.render_levels = "SIMPLE", 3, 4; edges(ob); setin(ob, "From", .06); setin(ob, "To", .3); return ob
for m in ("SC_Slate", "SC_Sandstone", "SC_Tuff", "SC_HotRock", "SC_WornMetal"):
    if only and m not in only: continue
    sc, coll = stage(m); block(coll, m); setin(m, "Thickness", .5) if m != "SC_WornMetal" else None
    if m == "SC_HotRock": setin(m, "Hot from", .1); setin(m, "Hot at", -1.0)
    v = [(-9, -9, -1), (9, -9, -1), (9, 9, -1), (-9, 9, -1)]; mesh_obj("floor", v, [(0, 1, 2, 3)], coll, pbr("floor", lin("#3A3F48"), .9)[0]); camera(sc, (1.5, -6.5, 2.2), (0, 0, -.35), fov=36); shoot(sc, m)
if not only or "ground" in only:
    sc, coll = stage("ground"); g = terrain(coll, 14, 6, 9, hills=.35, hill_size=4, ledges=.12, ledge_size=.8, seed=3); scatter(g, (.05, .32), 8, 4); r = ruler(coll, (1.4, -.12, 0), 8, 2, width=.05, reach=.7); r(1)
    cone = mesh_obj("cone", *revolve([(0.001, 0), (1.1, 0), (.62, 1.6), (.3, 2.9), (.001, 3.6)], n=40)[:2], coll); cone.location = (-1.5, -.5, -8); ghost(cone, 3.6)(.8); sun = bpy.data.lights.new("s", "SUN"); sun.energy, sun.angle, sun.color = 3, .02, (1, .8, .55); so = bpy.data.objects.new("s", sun); so.rotation_euler = (.9, .15, -.5); coll.objects.link(so); camera(sc, (0, -17, .8), (0, 0, -3.2), fov=36); shoot(sc, "ground")
