"""The StrataCurious look-dev library: rock, scatter, cutaway ground, ruler and ghost as appendable node groups in assets/blender/strata_lookdev_base.blend. All drawn here from scratch; no add-on needed.

In a scene script:
  from lookdev import *
  use()                                        appends all groups and materials (stops if this Blender has not been checked, see below)
  ground = terrain(sc.collection, width=34, deep=10, below=16, hills=.15, ledges=.06, material="SC_Slate")      a block of ground, top at z = 0, cut face at y = 0 towards the camera
  scatter(ground, size=(.004, .015), density=900, seed=3, centre=(0, 1, 0), radius=1.5)      stones on its flat parts; collection="NAME" scatters your own things instead
  edges(ob)                                    marks sharp edges, so that every SC_ rock shows wear there
  r = ruler(coll, at=(1, -.1, 0), length=12, step=2)      marks down the cut face; r(0..1) grows it
  g = ghost(ob, height=8.85)                   ob as a pale silhouette at true size; g(0..1) builds it up from its foot
  setin(ob_or_material, "Name", value)         changes any input of a group, e.g. setin("SC_Slate", "Thickness", 1.2)
Numbers belong to Remotion (Gauge.tsx): a plate carries no text.

Materials: SC_Slate SC_Sandstone SC_Tuff SC_Soil (layers, cracks, worn edges, dirt), SC_HotRock (glows below "Hot from"), SC_WornMetal, SC_Mark (amber), SC_Ghost
Same seed, same picture. Lengths are in the units of the scene; "Thickness" of a layer is the one to fit to its scale.

Rebuild or check (blender -b --factory-startup --python-exit-code 1 -P templates/blender/lookdev.py -- build | check):
  build   writes the .blend and what it must look like (strata_lookdev_base.json)
  check   opens it in THIS Blender, compares sockets, scattered points, ground and a small rendered picture with that, and only then allows this Blender version"""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

ROOT = Path(__file__).resolve().parents[2]
BLEND = ROOT / "assets/blender/strata_lookdev_base.blend"
FACTS = BLEND.with_suffix(".json")
HERE = ".".join(map(str, bpy.app.version[:2]))
HEX = {"Color": "NodeSocketColor", "Float": "NodeSocketFloat", "Int": "NodeSocketInt", "Geo": "NodeSocketGeometry", "Mat": "NodeSocketMaterial", "Vec": "NodeSocketVector", "Coll": "NodeSocketCollection", "Bool": "NodeSocketBool", "Shader": "NodeSocketShader"}


# ---------------------------------------------------------------- building
def group(name, kind, ins, outs):
    """A node group: ins and outs {name: (type, default)}. Returns (NT, inputs by name, finish(**outputs))"""
    g = bpy.data.node_groups.new(name, kind); g.use_fake_user = True
    if kind == "GeometryNodeTree": g.is_modifier = True
    for side, socks in (("INPUT", ins), ("OUTPUT", outs)):
        for n, (t, d) in socks.items():
            s = g.interface.new_socket(n, in_out=side, socket_type=HEX[t])
            if d is not None: s.default_value = (*lin(d), 1) if t == "Color" else d
    t = NT(g); i = t.n("NodeGroupInput"); o = t.n("NodeGroupOutput")
    def finish(**k):
        for n, v in k.items(): g.links.new(v, o.inputs[n])
        return g
    return t, i.outputs, finish


def nest(t, name, inputs=None):
    n = t.n("ShaderNodeGroup"); n.node_tree = bpy.data.node_groups[name]
    for k, v in (inputs or {}).items():
        if isinstance(v, bpy.types.NodeSocket): t.t.links.new(v, n.inputs[k])
        else: n.inputs[k].default_value = v
    return n.outputs


def mixc(t, f, a, b, how="MIX"):
    n = t.n("ShaderNodeMix", data_type="RGBA", blend_type=how)
    for s, v in ((0, f), (6, a), (7, b)):
        if isinstance(v, bpy.types.NodeSocket): t.t.links.new(v, n.inputs[s])
        else: n.inputs[s].default_value = v
    return n.outputs[2]


def step(t, v, a, b, to=(0, 1)):
    return t.n("ShaderNodeMapRange", {"Value": v, "From Min": a, "From Max": b, "To Min": to[0], "To Max": to[1]}, interpolation_type="SMOOTHSTEP").outputs[0]


def noise(t, vec, scale, detail=4, seed=0.0, rough=.55):
    """3D, with the seed as a shift: 4D noise looks the same and takes about twice as long"""
    if isinstance(seed, bpy.types.NodeSocket) or seed: vec = t.n("ShaderNodeVectorMath", {0: vec, 1: t.n("ShaderNodeVectorMath", {0: (17.3, 9.1, 5.7), "Scale": seed}, operation="SCALE").outputs[0]}, operation="ADD").outputs[0]
    return t.n("ShaderNodeTexNoise", {"Vector": vec, "Scale": scale, "Detail": detail, "Roughness": rough}, noise_dimensions="3D").outputs[0]


def shaders():
    # layers of rock, along the world's height, so that they run through every object of a scene
    t, i, done = group("SC_Strata", "ShaderNodeTree", {"Dark": ("Color", "#22262E"), "Mid": ("Color", "#4B525D"), "Light": ("Color", "#8B8578"), "Thickness": ("Float", 1.0), "Wobble": ("Float", .35), "Tilt": ("Float", .05), "Seed": ("Float", 0.0)}, {"Color": ("Color", None), "Height": ("Float", None)})
    p = t.n("ShaderNodeNewGeometry").outputs["Position"]; x = t.n("ShaderNodeSeparateXYZ", {0: p}).outputs; q = t.n("ShaderNodeVectorMath", {0: p, "Scale": t.math("DIVIDE", 1.0, i["Thickness"])}, operation="SCALE").outputs[0]
    h = t.math("ADD", t.math("DIVIDE", t.math("ADD", x[2], t.math("MULTIPLY", x[0], i["Tilt"])), i["Thickness"]), t.math("MULTIPLY", t.math("SUBTRACT", noise(t, q, .35, 5, i["Seed"]), .5), t.math("MULTIPLY", i["Wobble"], 4)))
    line = t.n("ShaderNodeCombineXYZ", {2: h}).outputs[0]; broad, fine = noise(t, line, .8, 2, i["Seed"]), noise(t, line, 5.5, 3, i["Seed"], .7); mott = noise(t, q, 2.2, 5, i["Seed"], .62)
    c = mixc(t, step(t, broad, .36, .56), i["Dark"], i["Mid"]); c = mixc(t, t.math("MULTIPLY", step(t, broad, .55, .68), .85), c, i["Light"]); c = mixc(t, t.math("MULTIPLY", step(t, fine, .42, .66), .45), c, i["Dark"])
    v = step(t, mott, .25, .75, (.62, 1.3)); done(Color=mixc(t, 1.0, c, t.n("ShaderNodeCombineXYZ", {0: v, 1: v, 2: v}).outputs[0], "MULTIPLY"), Height=t.math("ADD", t.math("MULTIPLY", fine, .55), t.math("MULTIPLY", broad, .45)))

    # cracks and grain
    t, i, done = group("SC_RockDetail", "ShaderNodeTree", {"Size": ("Float", 1.0), "Seed": ("Float", 0.0)}, {"Height": ("Float", None), "Cracks": ("Float", None)})
    q = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeNewGeometry").outputs["Position"], "Scale": t.math("DIVIDE", 1.0, i["Size"])}, operation="SCALE").outputs[0]
    ridge = t.math("ABSOLUTE", t.math("SUBTRACT", noise(t, q, 1.3, 5, i["Seed"]), .5)); crack = step(t, ridge, 0.0, .035); grit = noise(t, q, 7, 6, i["Seed"], .66)
    done(Height=t.math("ADD", t.math("MULTIPLY", grit, .84), t.math("MULTIPLY", crack, .16)), Cracks=t.math("SUBTRACT", 1.0, crack))

    # worn edges: from the attribute that SC_EdgeMask stores (EEVEE and Cycles alike; the Bevel node and Pointiness only exist in Cycles)
    t, i, done = group("SC_EdgeWear", "ShaderNodeTree", {"Amount": ("Float", .7), "Size": ("Float", 1.0), "Seed": ("Float", 0.0)}, {"Fac": ("Float", None)})
    e = t.n("ShaderNodeAttribute", attribute_name="sc_edge").outputs["Fac"]; q = t.n("ShaderNodeVectorMath", {0: t.n("ShaderNodeNewGeometry").outputs["Position"], "Scale": t.math("DIVIDE", 1.0, i["Size"])}, operation="SCALE").outputs[0]
    done(Fac=t.math("MULTIPLY", step(t, t.math("ADD", e, t.math("MULTIPLY", t.math("SUBTRACT", noise(t, q, 6, 6, i["Seed"]), .5), 1.1)), .3, .75), i["Amount"], clamp=True))

    # dirt in the corners, dust on what faces up
    t, i, done = group("SC_Grime", "ShaderNodeTree", {"Reach": ("Float", .5), "Size": ("Float", 1.0), "Seed": ("Float", 0.0)}, {"Dirt": ("Float", None), "Dust": ("Float", None)})
    ao = t.n("ShaderNodeAmbientOcclusion", {"Distance": i["Reach"]}, samples=4).outputs["AO"]; g = t.n("ShaderNodeNewGeometry"); q = t.n("ShaderNodeVectorMath", {0: g.outputs["Position"], "Scale": t.math("DIVIDE", 1.0, i["Size"])}, operation="SCALE").outputs[0]
    n = noise(t, q, 2.4, 6, i["Seed"]); up = t.n("ShaderNodeSeparateXYZ", {0: g.outputs["Normal"]}).outputs[2]
    done(Dirt=t.math("MULTIPLY", step(t, ao, .85, .35), step(t, n, .3, .6), clamp=True), Dust=t.math("MULTIPLY", step(t, up, .45, .9), step(t, n, .35, .65), clamp=True))

    # everything together
    names = {"Dark": ("Color", "#22262E"), "Mid": ("Color", "#4B525D"), "Light": ("Color", "#8B8578"), "Wear": ("Color", "#B9B2A2"), "Dust": ("Color", "#7A7466"), "Thickness": ("Float", 1.0), "Wobble": ("Float", .35), "Tilt": ("Float", .05), "Seed": ("Float", 0.0), "Grain": ("Float", .25), "Edge": ("Float", .7), "Grime": ("Float", .6), "Rough": ("Float", .86), "Relief": ("Float", .55), "Hot": ("Color", "#FF7A1E"), "Hot from": ("Float", -1000.0), "Hot at": ("Float", -1001.0), "Glow": ("Float", 0.0)}
    t, i, done = group("SC_Rock", "ShaderNodeTree", names, {"Shader": ("Shader", None)})
    s = nest(t, "SC_Strata", {k: i[k] for k in ("Dark", "Mid", "Light", "Thickness", "Wobble", "Tilt", "Seed")}); d = nest(t, "SC_RockDetail", {"Size": i["Grain"], "Seed": i["Seed"]}); e = nest(t, "SC_EdgeWear", {"Amount": i["Edge"], "Size": i["Grain"], "Seed": i["Seed"]})
    g = nest(t, "SC_Grime", {"Size": i["Thickness"], "Reach": i["Thickness"], "Seed": i["Seed"]}); c = mixc(t, t.math("MULTIPLY", d["Cracks"], .4), s["Color"], i["Dark"]); c = mixc(t, t.math("MULTIPLY", g["Dirt"], i["Grime"]), c, i["Dark"]); c = mixc(t, t.math("MULTIPLY", g["Dust"], i["Grime"]), c, i["Dust"]); c = mixc(t, e["Fac"], c, i["Wear"])
    high = t.math("ADD", t.math("MULTIPLY", d["Height"], .6), t.math("MULTIPLY", s["Height"], .4)); z = t.n("ShaderNodeSeparateXYZ", {0: t.n("ShaderNodeNewGeometry").outputs["Position"]}).outputs[2]
    hot = t.math("MULTIPLY", step(t, z, i["Hot from"], i["Hot at"]), t.math("MULTIPLY", i["Glow"], step(t, d["Height"], .75, .3, (.35, 1.3))))
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": t.math("SUBTRACT", i["Rough"], t.math("MULTIPLY", e["Fac"], .2)), "Normal": t.n("ShaderNodeBump", {"Height": high, "Strength": i["Relief"], "Distance": t.math("MULTIPLY", i["Grain"], .35)}).outputs[0], "Emission Color": i["Hot"], "Emission Strength": hot})
    b.inputs["Specular IOR Level"].default_value = .25; done(Shader=b.outputs[0])

    # metal that has been used
    t, i, done = group("SC_Metal", "ShaderNodeTree", {"Paint": ("Color", "#8C2F22"), "Bare": ("Color", "#A9ADB3"), "Rust": ("Color", "#5A2E17"), "Size": ("Float", .3), "Wear": ("Float", .7), "Seed": ("Float", 0.0)}, {"Shader": ("Shader", None)})
    e = nest(t, "SC_EdgeWear", {"Amount": i["Wear"], "Size": i["Size"], "Seed": i["Seed"]})["Fac"]; g = nest(t, "SC_Grime", {"Size": i["Size"], "Reach": i["Size"], "Seed": i["Seed"]})["Dirt"]
    done(Shader=t.n("ShaderNodeBsdfPrincipled", {"Base Color": mixc(t, e, mixc(t, g, i["Paint"], i["Rust"]), i["Bare"]), "Metallic": t.math("MULTIPLY", e, .9), "Roughness": t.math("SUBTRACT", .62, t.math("MULTIPLY", e, .28))}).outputs[0])

    # the pale silhouette: bright at its rim, built up from its foot (attributes sc_up and sc_grow, written by SC_Ghost)
    t, i, done = group("SC_GhostLook", "ShaderNodeTree", {"Colour": ("Color", "#DCE6EA"), "Line": ("Color", "#FFC21A"), "Strength": ("Float", .3)}, {"Shader": ("Shader", None)})
    up, grow = (t.n("ShaderNodeAttribute", attribute_name=n).outputs["Fac"] for n in ("sc_up", "sc_grow")); rim = t.n("ShaderNodeLayerWeight", {"Blend": .35}).outputs["Facing"]; there = t.math("LESS_THAN", up, grow)
    edge = t.math("MULTIPLY", t.math("LESS_THAN", t.math("ABSOLUTE", t.math("SUBTRACT", up, grow)), .004), t.math("LESS_THAN", grow, .999)); a = t.math("MULTIPLY", there, t.math("MULTIPLY", i["Strength"], t.math("ADD", .35, t.math("MULTIPLY", rim, .9))))
    lit = t.n("ShaderNodeEmission", {"Color": mixc(t, edge, i["Colour"], i["Line"]), "Strength": 1.1}).outputs[0]; done(Shader=t.n("ShaderNodeMixShader", {0: t.math("MAXIMUM", a, edge, clamp=True), 1: t.n("ShaderNodeBsdfTransparent").outputs[0], 2: lit}).outputs[0])


def materials():
    def mat(name, grp, blended=False, **k):
        m, t = new_mat(name, blended); m.use_fake_user = True; t.n("ShaderNodeOutputMaterial", {"Surface": nest(t, grp, {a.replace("_", " "): (*lin(v), 1) if isinstance(v, str) else v for a, v in k.items()})["Shader"]}); return m
    mat("SC_Slate", "SC_Rock"); mat("SC_Sandstone", "SC_Rock", Dark="#6E3F22", Mid="#B07A45", Light="#DDB67E", Wear="#F0D9AE", Dust="#D9B684", Wobble=.25)
    mat("SC_Tuff", "SC_Rock", Dark="#4A3626", Mid="#8A6E55", Light="#C2AE92", Wear="#DDBE92", Dust="#A98254", Thickness=2.5); mat("SC_Soil", "SC_Rock", Dark="#241A12", Mid="#46321F", Light="#6B5236", Wear="#6B5236", Dust="#5B6B3A", Edge=.2, Relief=.8)
    mat("SC_HotRock", "SC_Rock", Dark="#1B1C22", Mid="#3C3F48", Light="#6C675F", Glow=2.2); mat("SC_WornMetal", "SC_Metal"); mat("SC_Ghost", "SC_GhostLook", True)
    m, t = new_mat("SC_Mark"); m.use_fake_user = True; t.n("ShaderNodeOutputMaterial", {"Surface": t.n("ShaderNodeEmission", {"Color": (*lin("#FFC21A"), 1), "Strength": 1.6}).outputs[0]})


def geometry():
    pos = lambda t: t.n("GeometryNodeInputPosition").outputs[0]
    def sep(t, v): return t.n("ShaderNodeSeparateXYZ", {0: v}).outputs
    def store(t, geo, name, v): return t.n("GeometryNodeStoreNamedAttribute", {"Geometry": geo, "Name": name, "Value": v}, data_type="FLOAT", domain="POINT").outputs[0]

    t, i, done = group("SC_EdgeMask", "GeometryNodeTree", {"Geometry": ("Geo", None), "From": ("Float", .25), "To": ("Float", 1.1)}, {"Geometry": ("Geo", None)})
    a = t.n("GeometryNodeInputMeshEdgeAngle").outputs["Unsigned Angle"]; done(Geometry=store(t, i["Geometry"], "sc_edge", step(t, a, i["From"], i["To"])))

    # a block of ground, cut open towards -y
    t, i, done = group("SC_CutGround", "GeometryNodeTree", {"Geometry": ("Geo", None), "Width": ("Float", 30.0), "Deep": ("Float", 10.0), "Below": ("Float", 16.0), "Hills": ("Float", .2), "Hill size": ("Float", 6.0), "Ledges": ("Float", .08), "Ledge size": ("Float", 1.0), "Seed": ("Float", 0.0), "Points": ("Int", 180), "Material": ("Mat", None)}, {"Geometry": ("Geo", None)})
    n = i["Points"]; cube = t.n("GeometryNodeMeshCube", {"Size": t.n("ShaderNodeCombineXYZ", {0: i["Width"], 1: i["Deep"], 2: i["Below"]}).outputs[0], "Vertices X": n, "Vertices Y": t.n("FunctionNodeFloatToInt", {0: t.math("MULTIPLY", n, .4)}).outputs[0], "Vertices Z": n}).outputs[0]
    p = pos(t); x = sep(t, p); top = t.math("SUBTRACT", x[2], t.math("MULTIPLY", i["Below"], -.5)); share = t.math("DIVIDE", top, i["Below"]); front = t.math("LESS_THAN", x[1], t.math("ADD", t.math("MULTIPLY", i["Deep"], -.5), .0001))
    flat = t.n("ShaderNodeCombineXYZ", {0: x[0], 1: x[1]}).outputs[0]; hill = t.math("MULTIPLY", t.math("SUBTRACT", noise(t, t.n("ShaderNodeVectorMath", {0: flat, "Scale": t.math("DIVIDE", 1.0, i["Hill size"])}, operation="SCALE").outputs[0], 1.0, 6, i["Seed"], .5), .5), t.math("MULTIPLY", i["Hills"], 2))
    wall = t.n("ShaderNodeCombineXYZ", {0: t.math("DIVIDE", x[0], t.math("MULTIPLY", i["Ledge size"], 5)), 2: t.math("DIVIDE", x[2], i["Ledge size"])}).outputs[0]; led = t.math("MULTIPLY", t.math("SUBTRACT", noise(t, wall, 1.4, 6, i["Seed"], .6), .5), t.math("MULTIPLY", i["Ledges"], 2))
    off = t.n("ShaderNodeCombineXYZ", {1: t.math("ADD", t.math("MULTIPLY", i["Deep"], .5), t.math("MULTIPLY", led, front)), 2: t.math("ADD", t.math("MULTIPLY", i["Below"], -.5), t.math("MULTIPLY", hill, step(t, share, .97, 1.0)))}).outputs[0]
    g = t.n("GeometryNodeSetPosition", {"Geometry": cube, "Offset": off}).outputs[0]; e = nest_geo(t, "SC_EdgeMask", {"Geometry": g})
    done(Geometry=t.n("GeometryNodeSetMaterial", {"Geometry": t.n("GeometryNodeSetShadeSmooth", {0: e}).outputs[0], "Material": i["Material"]}).outputs[0])

    # stones (or a collection) on the flat parts, always the same ones for the same seed
    t, i, done = group("SC_Scatter", "GeometryNodeTree", {"Geometry": ("Geo", None), "Density": ("Float", 10.0), "Seed": ("Int", 0), "Smallest": ("Float", .05), "Largest": ("Float", .2), "Flat": ("Float", .75), "Centre": ("Vec", None), "Radius": ("Float", 1000.0), "Own things": ("Bool", False), "Things": ("Coll", None), "Sink": ("Float", .3), "Material": ("Mat", None)}, {"Geometry": ("Geo", None)})
    up = sep(t, t.n("GeometryNodeInputNormal").outputs[0])[2]; far = t.n("ShaderNodeVectorMath", {0: pos(t), 1: i["Centre"]}, operation="DISTANCE").outputs["Value"]; keep = t.math("MULTIPLY", t.math("GREATER_THAN", up, i["Flat"]), step(t, far, i["Radius"], t.math("MULTIPLY", i["Radius"], .6)))
    clump = step(t, noise(t, pos(t), t.math("DIVIDE", 4.0, i["Radius"]), 3, t.n("ShaderNodeMath", {0: i["Seed"], 1: 1.7}, operation="MULTIPLY").outputs[0]), .4, .62)
    pts = t.n("GeometryNodeDistributePointsOnFaces", {"Mesh": i["Geometry"], "Density": t.math("MULTIPLY", i["Density"], t.math("MULTIPLY", keep, clump)), "Seed": i["Seed"]}, distribute_method="RANDOM"); idx = t.n("GeometryNodeInputID").outputs[0]
    def rnd(kind, a, b, off): return t.n("FunctionNodeRandomValue", {("Min" if kind == "FLOAT_VECTOR" else 2): a, ("Max" if kind == "FLOAT_VECTOR" else 3): b, "ID": idx, "Seed": t.n("ShaderNodeMath", {0: i["Seed"], 1: off}, operation="ADD").outputs[0]}, data_type=kind)
    ico = t.n("GeometryNodeMeshIcoSphere", {"Radius": .5, "Subdivisions": 3}).outputs[0]; bump = t.n("ShaderNodeVectorMath", {0: t.n("GeometryNodeInputNormal").outputs[0], "Scale": t.math("MULTIPLY", t.math("SUBTRACT", noise(t, pos(t), 2.1, 3, 4.0), .5), .75)}, operation="SCALE").outputs[0]
    stone = t.n("GeometryNodeTransform", {"Geometry": t.n("GeometryNodeSetPosition", {"Geometry": ico, "Offset": bump}).outputs[0], "Scale": (1.15, .95, .72)}).outputs[0]; stone = t.n("GeometryNodeSetMaterial", {"Geometry": nest_geo(t, "SC_EdgeMask", {"Geometry": stone, "From": .12, "To": .5}), "Material": i["Material"]}).outputs[0]
    own = t.n("GeometryNodeCollectionInfo", {"Collection": i["Things"], "Separate Children": True, "Reset Children": True}, transform_space="ORIGINAL").outputs[0]; what = t.n("GeometryNodeSwitch", {0: i["Own things"], 1: t.n("GeometryNodeGeometryToInstance", {0: stone}).outputs[0], 2: own}, input_type="GEOMETRY").outputs[0]
    size = rnd("FLOAT", 0.0, 1.0, 11).outputs[1]; size = t.math("ADD", i["Smallest"], t.math("MULTIPLY", t.math("POWER", size, 2.2), t.math("SUBTRACT", i["Largest"], i["Smallest"]))); turn = t.n("ShaderNodeCombineXYZ", {2: rnd("FLOAT", 0.0, 6.2832, 23).outputs[1]}).outputs[0]
    inst = t.n("GeometryNodeInstanceOnPoints", {"Points": pts.outputs[0], "Instance": what, "Pick Instance": True, "Instance Index": rnd("INT", 0, 999, 37).outputs[2], "Rotation": t.n("FunctionNodeEulerToRotation", {0: turn}).outputs[0], "Scale": size})
    inst = t.n("GeometryNodeTranslateInstances", {"Instances": inst.outputs[0], "Translation": t.n("ShaderNodeCombineXYZ", {2: t.math("MULTIPLY", i["Sink"], -.5)}).outputs[0]}).outputs[0]
    j = t.n("GeometryNodeJoinGeometry"); t.t.links.new(inst, j.inputs[0]); t.t.links.new(i["Geometry"], j.inputs[0]); done(Geometry=j.outputs[0])

    # marks along a depth (down) or a height
    t, i, done = group("SC_Ruler", "GeometryNodeTree", {"Geometry": ("Geo", None), "Length": ("Float", 12.0), "Step": ("Float", 2.0), "Parts": ("Int", 4), "Grow": ("Float", 1.0), "Width": ("Float", .05), "Reach": ("Float", .9), "Up": ("Bool", False), "Material": ("Mat", None)}, {"Geometry": ("Geo", None)})
    small = t.math("DIVIDE", i["Step"], i["Parts"]); way = t.math("SUBTRACT", t.math("MULTIPLY", i["Up"], 2), 1); L = t.math("MULTIPLY", i["Length"], i["Grow"]); num = t.n("FunctionNodeFloatToInt", {0: t.math("ADD", t.math("DIVIDE", L, small), 1.0001)}, rounding_mode="FLOOR").outputs[0]
    line = t.n("GeometryNodeMeshLine", {"Count": num, "Offset": t.n("ShaderNodeCombineXYZ", {2: t.math("MULTIPLY", small, way)}).outputs[0]}).outputs[0]; k = t.n("GeometryNodeInputIndex").outputs[0]; big = t.math("LESS_THAN", t.math("MODULO", t.math("ADD", k, .001), i["Parts"]), .5)
    wide = t.math("MULTIPLY", i["Reach"], t.math("ADD", .45, t.math("MULTIPLY", big, .55))); tick = t.n("GeometryNodeTransform", {"Geometry": t.n("GeometryNodeMeshCube").outputs[0], "Translation": (.5, 0, 0)}).outputs[0]
    ticks = t.n("GeometryNodeInstanceOnPoints", {"Points": line, "Instance": tick, "Scale": t.n("ShaderNodeCombineXYZ", {0: wide, 1: i["Width"], 2: t.math("MULTIPLY", i["Width"], t.math("ADD", .6, t.math("MULTIPLY", big, .5)))}).outputs[0]}).outputs[0]
    post = t.n("GeometryNodeTransform", {"Geometry": t.n("GeometryNodeMeshCube").outputs[0], "Translation": t.n("ShaderNodeCombineXYZ", {2: t.math("MULTIPLY", t.math("MULTIPLY", L, way), .5)}).outputs[0], "Scale": t.n("ShaderNodeCombineXYZ", {0: i["Width"], 1: i["Width"], 2: t.math("MAXIMUM", L, .0001)}).outputs[0]}).outputs[0]
    j = t.n("GeometryNodeJoinGeometry"); t.t.links.new(ticks, j.inputs[0]); t.t.links.new(post, j.inputs[0]); done(Geometry=t.n("GeometryNodeSetMaterial", {"Geometry": t.n("GeometryNodeRealizeInstances", {0: j.outputs[0]}).outputs[0], "Material": i["Material"]}).outputs[0])

    t, i, done = group("SC_Ghost", "GeometryNodeTree", {"Geometry": ("Geo", None), "Height": ("Float", 1.0), "Grow": ("Float", 1.0), "Material": ("Mat", None)}, {"Geometry": ("Geo", None)})
    g = store(t, store(t, i["Geometry"], "sc_up", t.math("DIVIDE", sep(t, pos(t))[2], i["Height"])), "sc_grow", i["Grow"]); done(Geometry=t.n("GeometryNodeSetMaterial", {"Geometry": g, "Material": i["Material"]}).outputs[0])


def nest_geo(t, name, inputs):
    n = t.n("GeometryNodeGroup"); n.node_tree = bpy.data.node_groups[name]
    for k, v in inputs.items():
        if isinstance(v, bpy.types.NodeSocket): t.t.links.new(v, n.inputs[k])
        else: n.inputs[k].default_value = v
    return n.outputs[0]


# ---------------------------------------------------------------- using
GROUPS = ["SC_Strata", "SC_RockDetail", "SC_EdgeWear", "SC_Grime", "SC_Rock", "SC_Metal", "SC_GhostLook", "SC_EdgeMask", "SC_CutGround", "SC_Scatter", "SC_Ruler", "SC_Ghost"]
MATS = ["SC_Slate", "SC_Sandstone", "SC_Tuff", "SC_Soil", "SC_HotRock", "SC_WornMetal", "SC_Mark", "SC_Ghost"]


def use(checked=True):
    """Appends the library into this scene."""
    if checked and HERE not in json.loads(FACTS.read_text(encoding="utf8"))["checked"]: raise SystemExit(f"the look-dev library was never checked in Blender {HERE}: noise and Geometry Nodes may have drifted. Run: blender -b --factory-startup --python-exit-code 1 -P templates/blender/lookdev.py -- check")
    with bpy.data.libraries.load(str(BLEND), link=False) as (src, dst):
        gone = [n for n in GROUPS if n not in src.node_groups] + [n for n in MATS if n not in src.materials]
        if gone: raise SystemExit(f"{BLEND.name} lacks {', '.join(gone)}: build it again")
        dst.node_groups, dst.materials = [n for n in GROUPS if n not in bpy.data.node_groups], [n for n in MATS if n not in bpy.data.materials]


def setin(what, name, value):
    """Sets an input of an SC_ material (by name) or of the SC_ modifier of an object."""
    v = (*lin(value), 1) if isinstance(value, str) and value.startswith("#") else value
    if isinstance(what, str): next(n for n in bpy.data.materials[what].node_tree.nodes if n.type == "GROUP").inputs[name].default_value = v; return
    m = next((m for m in reversed(what.modifiers) if m.type == "NODES" and any(s.name == name for s in m.node_group.interface.items_tree)), None)
    if m is None: raise SystemExit(f"{what.name} has no input {name}")
    k = next(s for s in m.node_group.interface.items_tree if s.name == name and s.in_out == "INPUT").identifier; m[k] = v; what.update_tag()


def modifier(ob, name, **k):
    m = ob.modifiers.new(name, "NODES"); m.node_group = bpy.data.node_groups[name]
    for a, v in k.items(): setin(ob, a.replace("_", " "), bpy.data.materials[v] if a == "Material" else v)
    return ob


def terrain(coll, width=30., deep=10., below=16., hills=.2, hill_size=6., ledges=.08, ledge_size=1., seed=0., points=180, material="SC_Slate"):
    return modifier(mesh_obj("ground", [(0, 0, 0)], [], coll), "SC_CutGround", Width=float(width), Deep=float(deep), Below=float(below), Hills=float(hills), Hill_size=float(hill_size), Ledges=float(ledges), Ledge_size=float(ledge_size), Seed=float(seed), Points=points, Material=material)


def scatter(ob, size=(.05, .2), density=10., seed=0, centre=(0, 0, 0), radius=1000., flat=.75, sink=.3, collection=None, material="SC_Slate"):
    modifier(ob, "SC_Scatter", Density=float(density), Seed=seed, Smallest=float(size[0]), Largest=float(size[1]), Centre=centre, Radius=float(radius), Flat=float(flat), Sink=float(sink), Material=material)
    if collection: setin(ob, "Own things", True); setin(ob, "Things", bpy.data.collections[collection])
    return ob


def edges(ob): return modifier(ob, "SC_EdgeMask")


def ruler(coll, at, length, step, parts=4, width=.05, reach=.9, up=False):
    ob = modifier(mesh_obj("ruler", [(0, 0, 0)], [], coll), "SC_Ruler", Length=float(length), Step=float(step), Parts=parts, Width=float(width), Reach=float(reach), Up=up, Material="SC_Mark"); ob.location = at
    def grow(k, width=None):
        setin(ob, "Grow", float(max(0, min(1, k)))); ob.hide_render = k <= 0
        if width: setin(ob, "Width", float(width))
    grow.ob = ob; return grow


def ghost(ob, height):
    modifier(ob, "SC_Ghost", Height=float(height), Material="SC_Ghost"); ob.visible_shadow = False
    def grow(k): setin(ob, "Grow", float(max(0, min(1, k)))); ob.hide_render = k <= 0
    grow(1); return grow


# ---------------------------------------------------------------- building and checking the file
def probe():
    """What must not drift: sockets, a small ground with stones, a small picture of a ball and a block."""
    import tempfile
    sc, coll = setup("EEVEE", 16, size=(96, 96)); use(checked=False); g = scatter(terrain(coll, 6, 3, 3, hills=.3, points=40, seed=2), (.05, .2), 6, 5); dg = bpy.context.evaluated_depsgraph_get()
    where = np.array([o.matrix_world.translation[:] + (o.matrix_world.to_scale()[0],) for o in dg.object_instances if o.is_instance]); n = len(where); me = g.evaluated_get(dg).to_mesh(); v = np.array([p.co[:] for p in me.vertices])
    out = {"sockets": {k: [f"{s.in_out[0]} {s.name}" for s in bpy.data.node_groups[k].interface.items_tree] for k in GROUPS}, "stones": n, "stones_mean": where.mean(0).round(3).tolist() if n else [], "ground_points": len(v), "ground_box": [v.min(0).round(3).tolist(), v.max(0).round(3).tolist()], "ground_mean": v.mean(0).round(4).tolist()}
    sc.world.node_tree.nodes["Background"].inputs[0].default_value = (.2, .22, .26, 1); softbox(sc, (-4, -6, 5), (0, 0, 0), 3, 700); cam = camera(sc, (0, -9, 2.4), (0, 0, -.8), fov=36); f = Path(tempfile.gettempdir()) / f"sc_probe_{os.getpid()}.png"; sc.render.filepath = str(f); bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(str(f)); px = np.array(im.pixels[:]).reshape(96, 96, 4)[..., :3]; f.unlink(); out["picture"] = px.reshape(8, 12, 8, 12, 3).mean((1, 3)).round(3).tolist(); return out


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); shaders(); materials(); geometry(); BLEND.parent.mkdir(parents=True, exist_ok=True)
    bpy.data.libraries.write(str(BLEND), {*(bpy.data.node_groups[n] for n in GROUPS), *(bpy.data.materials[n] for n in MATS)}, fake_user=True, compress=True)
    FACTS.write_text(json.dumps({"built_with": bpy.app.version_string, "checked": [HERE], **probe()}) + "\n", encoding="utf8"); print(f"LOOKDEV built {BLEND.stat().st_size // 1024} KB with Blender {bpy.app.version_string}")


def check():
    want, have, bad = json.loads(FACTS.read_text(encoding="utf8")), probe(), []
    for k in ("sockets", "stones", "ground_points"):
        if want[k] != have[k]: bad.append(f"{k}: {want[k] if k != 'sockets' else 'as built'} -> {have[k] if k != 'sockets' else 'changed'}")
    for k in ("stones_mean", "ground_box", "ground_mean"):
        d = float(np.abs(np.array(want[k]) - np.array(have[k])).max())
        if d > .01: bad.append(f"{k} moved by {d:.3f}")
    d = np.abs(np.array(want["picture"]) - np.array(have["picture"]))
    if d.max() > .06 or d.mean() > .015: bad.append(f"the picture changed: mean {d.mean():.3f}, most {d.max():.3f}")
    print(f"LOOKDEV picture difference: mean {d.mean():.4f}, most {d.max():.4f}; stones {have['stones']}, ground points {have['ground_points']}")
    if bad: raise SystemExit(f"LOOKDEV DRIFTED in Blender {bpy.app.version_string} (built with {want['built_with']}): " + "; ".join(bad))
    if HERE not in want["checked"]: want["checked"].append(HERE); FACTS.write_text(json.dumps(want) + "\n", encoding="utf8")
    print(f"LOOKDEV OK in Blender {bpy.app.version_string}")


if __name__ == "__main__":
    todo = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if todo == ["build"]: build()
    elif todo == ["check"]: check()
    else: raise SystemExit(__doc__)
