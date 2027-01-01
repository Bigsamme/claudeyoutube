"""The grip: a bare hand out of the dark holds a diver's wrist, in the beam of the diver's lamp. 1 unit = 1 decimetre. STILL=1 gives the wider picture for the thumbnail."""
import os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
sys.path[:0] = [os.path.join(R, "templates", "blender"), os.path.join(R, "templates", "blender", "sets")]
os.chdir(R)
from sealib import *
from sealib import Set as SeaSet
from rig import Act, Hold

act = Act("night1/jascon", "hook", {"hand_grip": Hold((.16, 0, .86), 7.3, az=-6, up=5, fov=50)})
w = SeaSet("#03141C", 26, "#0A3040", .42, 32)
w.cam = camera(w.sc, (0, -6, 0), (0, 0, 0), 46)
V3 = lambda *p: np.array(p, float)


def skin_obj(name, parts, mat, voxel, smooth, parent):
    o = mesh_obj(name, *merge(parts), w.c, mat, True, parent)
    r = o.modifiers.new("r", "REMESH"); r.mode, r.voxel_size, r.use_smooth_shade = "VOXEL", voxel, True
    s = o.modifiers.new("s", "SMOOTH"); s.factor, s.iterations = .5, smooth
    return o


def chain(pts, rads, pinch=0.0):
    """balls and cones through the points"""
    out = []
    for i, (p, r) in enumerate(zip(pts, rads)):
        out.append(ball(p, r, 3))
        if i:
            q, k = np.array(pts[i - 1], float), rads[i - 1]; p = np.array(p, float)
            for t in np.linspace(0, 1, 9)[1:-1]: out.append(ball(q + (p - q) * t, (k + (r - k) * t) * (1 - pinch * math.sin(math.pi * t)), 3))
    return out


def skin(name, col, col2, rough, bump):
    m = w.mat(name, col, rough, 0, noise=bump, col2=col2, scale=2.2); b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Subsurface Weight"].default_value = .12; b.inputs["Subsurface Radius"].default_value = (.12, .04, .02); b.inputs["Coat Weight"].default_value = .1; b.inputs["Coat Roughness"].default_value = .3
    return m


brown = skin("skin", "#8F5638", "#6A3A25", .55, .34); nailm = skin("nail", "#C08E78", "#B5816B", .3, 0)
rubber = w.mat("neoprene", "#20262B", .62, 0, noise=.22, col2="#14181C", scale=5); glove = w.mat("glove", "#2C86C4", .55, 0, noise=.5, col2="#1C5F94", scale=7); yellow = w.mat("yellow", "#F2C321", .42); steel = w.mat("steel", "#5C6B70", .6, .35, noise=.5, col2="#6E4630", scale=1.6); paint = w.mat("paint", "#7C9492", .6, .1, noise=.4, col2="#4E3A2C", scale=1.1)

# ---- the diver's arm, coming up from below left
D = link(bpy.data.objects.new("diver", None), w.c)
A, B = V3(-1.25, -.75, -4.6), V3(0, 0, .15); u = (B - A) / np.linalg.norm(B - A)
skin_obj("sleeve", chain([A, A + (B - A) * .5, B], [.66, .5, .37]), rubber, .035, 5, D)
for t, r in ((-.95, .41), (-1.12, .425), (-1.29, .435)): mesh_obj("fold", *torus(B + u * t, u, r, .035, 48, 10), w.c, rubber, True, D)
mesh_obj("cuff", *torus(B + u * .30, u, .345, .085, 60, 12), w.c, yellow, True, D)
mesh_obj("cuff2", *torus(B + u * -1.75, u, .455, .055, 60, 12), w.c, yellow, True, D)
P = B + u * .55; side = V3(1, 0, 0) - u * u[0]; side /= np.linalg.norm(side); deep = np.cross(u, side)
hand = chain([P - u * .3, P + u * .35], [.36, .42])
for k, (s, L, bend) in enumerate(((-.36, .98, .15), (-.12, 1.12, .08), (.12, 1.06, .1), (.35, .85, .2))):
    a = P + side * s + u * .55; hand += chain([P + side * s * .8 + u * .1, a, a + u * L * .5 + side * s * .28 - deep * bend * .2, a + u * L + side * s * .5 + deep * bend * 1.3], [.2, .175, .155, .115], .08)
hand += chain([P - side * .25 - u * .1, P - side * .66 + u * .28 - deep * .1, P - side * .86 + u * .68 - deep * .2], [.2, .165, .135])
skin_obj("glove", hand, glove, .03, 4, D)

# ---- the hand that should not move: from the right, four fingers over the front of the wrist
H = link(bpy.data.objects.new("cook", None), w.c); flesh, nails = [], []
C = lambda z: B + u * z  # middle of the wrist at a height along the arm
wr = V3(1.32, .12, -.42)
for i, (z, L, r) in enumerate(((.02, .93, .128), (-.24, 1.0, .135), (-.50, .97, .132), (-.75, .8, .115))):
    c = C(z); R0 = .47 + .012 * i
    pol = lambda a, q: c + q * (math.cos(math.radians(a)) * side - math.sin(math.radians(a)) * V3(0, 1, 0) * 1.0) + V3(0, 0, -.05 * (1 - math.cos(math.radians(a))))
    kn, j1, j2, tip = pol(-2, .66), pol(62, .60 + .02 * (i == 1)), pol(62 + 52 * L, .52), pol(62 + 92 * L, .475)
    flesh += chain([wr + (kn - wr) * .25, kn, j1, j2, tip], [.2, .172, r * 1.12, r * 1.04, r * .84], .1); flesh += [ball(j1 + (j1 - c) * .03, r * 1.16, 3)]
    m = j2 + (tip - j2) * .72; n = (m - c); n[2] = 0; n -= u * (n @ u); n /= np.linalg.norm(n); t = tip - j2; t -= n * (t @ n); t /= np.linalg.norm(t); b = np.cross(n, t); v, f = ball((0, 0, 0), 1, 4); nails.append((m + n * r * .77 + (v[:, :1] * t * .098 + v[:, 1:2] * b * .064 + v[:, 2:] * n * .032), f))
flesh += chain([wr, C(-.36) + side * .62 + V3(0, .16, 0)], [.33, .3]) + chain([wr + V3(-.1, .1, .12), C(.1) + side * .56 + V3(0, .2, 0)], [.28, .22])
flesh += chain([wr + V3(-.15, .0, .1), C(.32) + side * .62 + V3(0, .02, 0), C(.52) + side * .3 + V3(0, .42, 0)], [.24, .175, .14])  # the thumb goes round the back
flesh += chain([wr, wr + V3(.75, .12, -.12), V3(3.0, .5, -.85), V3(5.2, 1.1, -1.5)], [.285, .30, .44, .52])
flesh += [ball(wr + V3(.12, -.2, .1), .1, 3)]
skin_obj("bare", flesh, brown, .024, 6, H); mesh_obj("nails", *merge(nails), w.c, nailm, True, H)

# ---- the doorway behind: a steel frame, black inside, a pipe
mesh_obj("frame", *merge([box((1.05, 5.2, 0), (.5, .5, 16)), box((-1.6, 5.6, 0), (4.9, .3, 16)), box((1.5, 5.1, 0), (.2, .8, 16))]), w.c, paint, False)
mesh_obj("rivets", *merge([ball((1.05, 4.93, z), .07, 2) for z in np.arange(-6, 6, .6)]), w.c, steel)
mesh_obj("pipe", *merge([cyl((-2.1, 5.0, -8), (-2.1, 5.0, 8), .16, 20), cyl((-2.6, 5.0, -8), (-2.6, 5.0, 8), .1, 20)]), w.c, steel)

# ---- light: the diver's lamp from the left in front, cold light from behind
key = w.light((-3.4, -4.6, 3.6), 2300, "#FFF1D6", .35, None, "SPOT", (.3, 0, -.05), 52); rim = softbox(w.sc, (3.0, 3.6, 3.4), (.4, 0, 0), 2.4, 520, "#7FD4F0"); low = softbox(w.sc, (-3, 2.2, -3), (0, 0, -.4), 2, 90, "#3FA6C4")
bm = w.beam("lamp", "#CFEFF2", .16); d = np.array([.3, 0, -.05]) - np.array([-3.4, -4.6, 3.6]); n = 40; a = np.arange(n) * math.tau / n; cone = lambda X, r_: np.column_stack([np.full(n, X), r_ * np.cos(a), r_ * np.sin(a)])
o = mesh_obj("beam", *loft([cone(.1, .2), cone(13, 4.2)], False), w.c, bm, True); o.location = (-3.4, -4.6, 3.6); o.rotation_euler = Vector(d).to_track_quat("X", "Z").to_euler()
rs = np.random.RandomState(4); v, f = ico(2); N = 420; X = (rs.rand(N, 3) - .5) * (8, 9, 12) + (0, 1.2, 0); Z = .007 + .018 * rs.rand(N) ** 4
silt = mesh_obj("silt", *merge([(v * z + p, f) for p, z in zip(X, Z)]), w.c, w.mat("silt", "#CFE6E0", .6, 0, .25), True)


def update(f):
    t = f / 30; g = f - 58  # frame of "grabbed": the grip jerks the diver's arm to the right
    j = math.exp(-g / 9) * math.sin(g * .75) if g > 0 else 0; pull = .16 * (1 - math.exp(-g / 4)) if g > 0 else 0; s = math.exp(-f / 7) * math.sin(f * .9) * .06
    H.location = (pull + .05 * j + s + .02 * math.sin(t * 1.7), 0, .035 * j + .02 * math.sin(t * 1.3)); D.location = (H.location[0], 0, H.location[2])
    H.rotation_euler = (0, .02 * j, 0); D.rotation_euler = (0, .03 * j + .02 * pull, 0)
    silt.location = (.12 * t + .3 * pull, 0, .1 * t); silt.rotation_euler = (0, .02 * t, 0)
    key.data.energy = 2300 * (1 + .05 * math.sin(f * 1.1) - .25 * (g in (1, 2, 5)))


act.animate(w.cam, update)
