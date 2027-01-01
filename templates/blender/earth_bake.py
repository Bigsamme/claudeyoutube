"""Paints a photographic-looking Earth from nothing but noise and rough coastline polygons (numpy only, no downloads).

bake(center=(lon, lat), half=40, size=4096, sun=(east, north, up), spin=0, seed=7)
    center   point of the globe in the middle of the picture, degrees; half: angle from there to the picture's edge
    sun      direction to the sun in the picture's own axes (right, up, toward the viewer), used for cloud relief and shadows
    spin     turn the globe about the picture's centre, degrees (which way is "up")
Returns (surface, cloud), float32 (size, size, 4), azimuthal equidistant, row 0 at the bottom:
    surface  linear RGB albedo, A = water (1) or land (0)
    cloud    R cover, G sunlight on the cloud (relief), B sunlight reaching the ground (cloud shadow), A fine water roughness
Clouds are noise carried along a swirling wind field (curl noise plus cyclones), which gives the drawn-out filaments and
spirals that plain noise lacks. Results are cached in earth_cache/ (git-ignored, or $EARTH_CACHE).
Try it: python -I earth_bake.py OUT.png LON LAT HALF SIZE
"""
import hashlib
import math
import os
import re
from concurrent.futures import ThreadPoolExecutor

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.environ.get("EARTH_CACHE", os.path.join(HERE, "earth_cache"))
VERSION = 11
R3 = np.array([[0.36, 0.48, -0.8], [-0.8, 0.6, 0.0], [0.48, 0.64, 0.6]], np.float32)
_g = np.random.RandomState(11).normal(size=(1 << 15, 3))
_tab = (_g / np.linalg.norm(_g, axis=1)[:, None]).astype(np.float32)  # 32^3 lattice of gradients
_perm = np.random.RandomState(5).permutation(1 << 15).astype(np.int32)


def noise(p):
    """Gradient noise, about -1..1, p (..., 3) float32."""
    i = np.floor(p)
    f = p - i
    i = i.astype(np.int32)
    x, y, z = f[..., 0], f[..., 1], f[..., 2]
    ix, iy, iz = i[..., 0], i[..., 1], i[..., 2]

    def corner(a, b, c):
        h = _perm[((ix + a) & 31) | (((iy + b) & 31) << 5) | (((iz + c) & 31) << 10)]
        g = _tab[(h + ((ix + a) >> 5) * 7919 + ((iy + b) >> 5) * 5101 + ((iz + c) >> 5) * 3313) & 32767]
        return g[..., 0] * (x - a) + g[..., 1] * (y - b) + g[..., 2] * (z - c)

    u = f * f * f * (f * (f * 6 - 15) + 10)
    fx, fy, fz = u[..., 0], u[..., 1], u[..., 2]

    def row(b, c):
        a = corner(0, b, c)
        return a + (corner(1, b, c) - a) * fx

    a, b = row(0, 0), row(0, 1)
    a += (row(1, 0) - a) * fy
    b += (row(1, 1) - b) * fy
    return 1.55 * (a + (b - a) * fz)


def fbm(p, scale, octaves, gain=0.5, off=0.0, ridge=False):
    q = (p * scale + off).astype(np.float32)
    out, amp, tot = np.zeros(p.shape[:-1], np.float32), 1.0, 0.0
    for _ in range(octaves):
        v = noise(q)
        out += amp * ((1 - 2.4 * np.abs(v)) if ridge else v)
        tot += amp
        amp *= gain
        q = np.einsum("...i,ji->...j", q, R3) * 2.03 + 7.7
    return out / tot


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def blur(a, r, wrap=False):
    for ax in (0, 1):
        for _ in range(2):
            c = np.concatenate([np.take(a, range(-r, 0), ax), a, np.take(a, range(0, r), ax)], ax) if wrap else np.pad(a, [(r, r) if k == ax else (0, 0) for k in (0, 1)], "edge")
            c = np.cumsum(c, ax, dtype=np.float64)
            n = a.shape[ax]
            hi, lo = np.take(c, np.arange(2 * r, 2 * r + n), ax), np.take(c, np.arange(0, n), ax)
            a = ((hi - lo) / (2 * r)).astype(np.float32)
    return a


def sample(img, x, y):
    """Bilinear lookup in pixels, clamped."""
    h, w = img.shape[:2]
    x, y = np.clip(x, 0, w - 1.001), np.clip(y, 0, h - 1.001)
    i, j = x.astype(np.int32), y.astype(np.int32)
    fx, fy = (x - i).astype(np.float32), (y - j).astype(np.float32)
    if img.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    a = img[j, i] * (1 - fx) + img[j, i + 1] * fx
    b = img[j + 1, i] * (1 - fx) + img[j + 1, i + 1] * fx
    return a * (1 - fy) + b * fy


def land_field(w=3600, h=1800):
    """Soft land mask, equirectangular, from templates/explainer/land.ts."""
    src = open(os.path.join(HERE, "../explainer/land.ts"), encoding="utf8").read()
    src = re.sub(r"//.*", "", src[src.index("= [") + 2:])
    polys = [np.array([float(x) for x in re.findall(r"-?\d+\.?\d*", m)]).reshape(-1, 2) for m in re.findall(r"\[(?:\s*\[[^\[\]]*\]\s*,?)+\s*\]", src)]
    m = np.zeros((h, w), bool)
    lat = (np.arange(h) + 0.5) * 180 / h - 90
    lon = (np.arange(w) + 0.5) * 360 / w - 180
    for p in polys:
        q = np.roll(p, -1, 0)
        for j in np.nonzero((lat > p[:, 1].min()) & (lat < p[:, 1].max()))[0]:
            y = lat[j]
            k = (p[:, 1] > y) != (q[:, 1] > y)
            xs = np.sort(p[k, 0] + (y - p[k, 1]) * (q[k, 0] - p[k, 0]) / (q[k, 1] - p[k, 1]))
            for a, b in zip(xs[::2], xs[1::2]):
                m[j] |= (lon >= a) & (lon <= b)
    return blur(m.astype(np.float32), 7, True)


def frame(center, spin):
    """Globe axes (x at lon 0, z north) of the picture's right, up, toward-viewer."""
    lo, la = np.radians(center)
    c = np.array([math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)])
    e = np.array([-math.sin(lo), math.cos(lo), 0.0])
    n = np.cross(c, e)
    s = math.radians(spin)
    return np.stack([e * math.cos(s) + n * math.sin(s), -e * math.sin(s) + n * math.cos(s), c])


def dirs(size, half):
    """Unit vectors in picture axes for every pixel."""
    a = ((np.arange(size) + 0.5) / size * 2 - 1).astype(np.float32)
    u, v = np.meshgrid(a, a)
    r = np.sqrt(u * u + v * v) + 1e-9
    rho = r * math.radians(half)
    s = np.sin(rho) / r
    return np.stack([u * s, v * s, np.cos(rho)], -1).astype(np.float32)


def advect(p, storms, steps=26, dt=0.0032):
    """Where the air at p came from: trace back through the wind field."""
    def psi(q):
        o = 0.30 * fbm(q, 2.6, 2, 0.5, 3.1) + 0.10 * fbm(q, 7.5, 2, 0.5, 9.2) + 0.007 * fbm(q, 22.0, 2, 0.5, 1.7)
        for c, amp, wd in storms:
            o = o + amp * np.exp(-np.square((q - c).copy()).sum(-1) / wd ** 2)
        return o
    q, e = p.astype(np.float32), 0.004
    for _ in range(steps):
        o = psi(q)
        g = np.stack([psi(q + e * a) - o for a in np.eye(3, dtype=np.float32)], -1) / e
        q = q - dt * np.cross(q, g).astype(np.float32)
        q /= np.linalg.norm(q, axis=-1, keepdims=True)
    return q


def bake(center=(-10, 25), half=40, size=4096, sun=(0.5, 0.5, 0.7), spin=0, seed=7, storms=(), cover=0.0):
    """storms: ((lon, lat, strength, width), ...); cover shifts cloudiness, -0.2 clear to 0.2 overcast."""
    key = hashlib.md5(repr((VERSION, center, half, size, tuple(np.round(sun, 4)), spin, seed, storms, cover)).encode()).hexdigest()[:12]
    dst = os.path.join(CACHE, f"earth_{key}.npy")
    if os.path.exists(dst):
        d = np.load(dst)
        return d[0].astype(np.float32), d[1].astype(np.float32)
    B = frame(center, spin).astype(np.float32)
    lf = land_field()
    st = []
    for lo, la, amp, wd in storms:
        a, b = math.radians(lo), math.radians(la)
        st.append((np.array([math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b)], np.float32), amp, wd))
    cs = min(1024, size // 4)
    adv = advect(dirs(cs, half) @ B, st)
    surf, cloud = np.zeros((size, size, 4), np.float32), np.zeros((size, size, 4), np.float32)
    height = np.zeros((size, size), np.float32)
    D = dirs(size, half)
    step = 128

    def strip(y):
        d = D[y:y + step]
        P = np.einsum("...i,ij->...j", d, B)  # not @: Accelerate crashes when called from several threads
        yy, xx = np.meshgrid(np.arange(y, min(size, y + step)), np.arange(size), indexing="ij")
        Q = sample(adv, (xx + 0.5) * cs / size - 0.5, (yy + 0.5) * cs / size - 0.5)
        # --- land and sea
        w = np.stack([fbm(P, 9, 7, 0.55, o) for o in (0.3, 5.9, 11.4)], -1)
        S = P + 0.055 * w
        S /= np.linalg.norm(S, axis=-1, keepdims=True)
        lat, lon = np.degrees(np.arcsin(np.clip(S[..., 2], -1, 1))), np.degrees(np.arctan2(S[..., 1], S[..., 0]))
        h, wd = lf.shape
        s = sample(lf, (lon + 180) / 360 * wd - 0.5, (lat + 90) / 180 * h - 0.5)
        det = fbm(P, 60, 6, 0.6, 2.2)
        s = s + 0.34 * det
        land = ss(0.485, 0.515, s)
        shelf = ss(0.12, 0.5, s) * (0.55 + 0.45 * fbm(P, 30, 4, 0.5, 8.8))
        n1, n2 = fbm(P, 6, 7, 0.58, 21.0), fbm(P, 26, 7, 0.62, 33.0)
        rdg = fbm(P + 0.03 * w, 13, 7, 0.55, 14.0, True) - 0.35
        al = np.abs(lat)
        dry = np.exp(-((al - 23) / 9.5) ** 2) * np.where((lon > -20) & (lon < 78), 1.0, np.where((lon > 110) & (lon < 155), 0.95, 0.45))
        dry = ss(0.25, 0.75, dry + 0.35 * n1)[..., None]
        sand = np.array([0.36, 0.255, 0.155]) * (1 + 0.55 * n2[..., None]) + np.array([0.08, 0.07, 0.055]) * ss(0.0, 0.5, n1 + 0.4 * n2)[..., None]
        rock = np.array([0.155, 0.098, 0.062])
        sand = sand + (rock - sand) * (ss(-0.25, 0.75, 0.5 * rdg + 1.3 * n1 + 0.8 * n2) * 0.8)[..., None]
        green = np.array([0.036, 0.050, 0.022]) * (1 + 0.6 * n2[..., None])
        brown = np.array([0.15, 0.115, 0.055])
        green = green + (brown - green) * (ss(-0.1, 0.5, n1 + 0.4 * rdg) * ss(62, 25, al) * 0.75)[..., None]
        ground = green + (sand - green) * dry
        snow = ss(60, 74, al + 9 * n1 + 5 * rdg)[..., None]
        ground = ground + (np.array([0.72, 0.76, 0.80]) - ground) * snow
        deep = np.array([0.0035, 0.018, 0.062]) * (1 + 0.35 * n1[..., None])
        sea = deep + np.array([0.004, 0.085, 0.105]) * (shelf ** 2)[..., None]
        ice = ss(70, 77, al + 7 * n1)[..., None]
        sea = sea + (np.array([0.68, 0.74, 0.80]) - sea) * ice
        surf[y:y + step, :, :3] = np.clip(sea + (ground - sea) * land[..., None], 0, 1)
        surf[y:y + step, :, 3] = (1 - land) * (1 - ice[..., 0])
        # --- clouds
        k = seed * 1.37
        big = fbm(Q, 2.7, 4, 0.5, k)
        mid = fbm(Q, 9, 9, 0.56, k + 4)
        fine = 0.45 * fbm(Q, 40, 7, 0.6, k + 8) + 0.95 * fbm(P + 0.008 * w, 42, 7, 0.64, k + 31)
        wisp = fbm(Q, 17, 7, 0.58, k + 13)
        arid = dry[..., 0] * land * 0.22
        dens = 1.9 * big + 1.25 * mid + 0.95 * fine + cover - arid - 0.06
        dens = np.maximum(dens, 0)
        a1 = 1 - np.exp(-(3.0 * dens) ** 1.35)
        cir = 0.5 * ss(0.0, 0.8, 1.6 * wisp + 1.6 * big + 0.5 * mid + cover - arid - 0.02)
        cells = fbm(P + 0.010 * w, 85, 5, 0.6, k + 17) + 0.55 * fbm(P, 27, 3, 0.5, k + 19)
        field = ss(-0.30, 0.35, fbm(Q, 6, 4, 0.55, k + 23) + 0.12 + cover - arid * 1.6)
        pd = np.maximum(cells - 0.10 - 0.45 * (1 - field), 0)
        pop = 1 - np.exp(-(5.5 * pd) ** 1.6)
        cloud[y:y + step, :, 0] = 1 - (1 - a1) * (1 - cir) * (1 - 0.92 * pop)
        height[y:y + step] = 1 - np.exp(-1.5 * dens * (1 + 0.9 * fine)) + 0.9 * pd * (1 - 0.5 * a1)
        cloud[y:y + step, :, 3] = 0.5 + 0.5 * fbm(P, 14, 6, 0.6, 40.0)
    with ThreadPoolExecutor(int(os.environ.get("BAKE_THREADS", 5))) as ex_:
        list(ex_.map(strip, range(0, size, step)))
    # --- relief: march toward the sun over the cloud tops, plus slope shading
    L = unit(sun).astype(np.float32)
    px = math.radians(half) * 2 / size  # one pixel, in Earth radii
    top = 0.0042  # cloud height, Earth radii (about 2.5x life)
    H = np.clip(height, 0, 1.3) * top
    mu = D @ L
    T = L - D * mu[..., None]
    # tangent directions of the picture axes at each pixel, good enough away from the far edge
    # (channels copied out: numpy 1.24 on Apple silicon can crash squaring a strided view)
    dx, dy, dz = (D[..., i].copy() for i in range(3))
    ex = np.stack([1 - dx * dx / (1 + dz), -dx * dy / (1 + dz), -dx], -1)
    ey = np.stack([-dx * dy / (1 + dz), 1 - dy * dy / (1 + dz), -dy], -1)
    tx, ty = (T * ex).sum(-1), (T * ey).sum(-1)
    tl = np.sqrt(tx * tx + ty * ty) + 1e-6
    tx, ty = tx / tl, ty / tl
    tan = np.clip(mu, 0.10, 1) / np.sqrt(1 - np.clip(mu, 0.10, 0.995) ** 2)
    yy, xx = np.meshgrid(np.arange(size, dtype=np.float32), np.arange(size, dtype=np.float32), indexing="ij")
    occ_c, occ_g = np.zeros_like(H), np.zeros_like(H)
    for dist in np.geomspace(1.2, 0.022 / px, 16):
        hs = sample(H, xx + tx * dist, yy + ty * dist)
        rise = dist * px * tan
        occ_c = np.maximum(occ_c, (hs - H - rise) / top)
        occ_g = np.maximum(occ_g, (hs - rise) / top)
    gy, gx = np.gradient(blur(H, max(1, size // 2000)))
    slope = -(gx * tx + gy * ty) / px  # positive where the cloud faces the sun
    lam = 1 + 0.42 * np.tanh(0.9 * slope / np.maximum(tan, 0.4))
    cloud[..., 1] = np.clip((1 - 0.55 * ss(0.0, 0.40, occ_c)) * lam * (0.80 + 0.38 * np.clip(height, 0, 1)), 0, 1.5)
    cloud[..., 2] = 1 - 0.78 * ss(0.02, 0.45, occ_g)
    os.makedirs(CACHE, exist_ok=True)
    np.save(dst + ".part.npy", np.stack([surf, cloud]).astype(np.float16))
    os.replace(dst + ".part.npy", dst)
    return surf, cloud


def write_png(path, rgb):
    import struct
    import zlib
    a = (np.clip(rgb, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)[::-1]
    raw = np.concatenate([np.zeros((a.shape[0], 1), np.uint8), a.reshape(a.shape[0], -1)], 1).tobytes()
    ck = lambda k, d: struct.pack(">I", len(d)) + k + d + struct.pack(">I", zlib.crc32(k + d))
    open(path, "wb").write(b"\x89PNG\r\n\x1a\n" + ck(b"IHDR", struct.pack(">IIBBBBB", a.shape[1], a.shape[0], 8, 2, 0, 0, 0)) + ck(b"IDAT", zlib.compress(raw, 4)) + ck(b"IEND", b""))


def preview(s, c, sun=(0.5, 0.5, 0.7), half=40):
    mu = np.clip(dirs(s.shape[0], half) @ unit(sun).astype(np.float32), 0, 1)[..., None]
    g = s[..., :3] * (c[..., 2:3] * mu * 1.6 + 0.12) * 1.6
    k = (c[..., 1:2] * mu * 0.95 + 0.10) * np.array([1.0, 0.99, 0.97])
    return g + (k - g) * c[..., :1]


if __name__ == "__main__":
    import sys
    import time
    lo, la, ha, si = map(float, sys.argv[2:6])
    t = time.time()
    kw = eval(sys.argv[6]) if len(sys.argv) > 6 else {}
    s, c = bake((lo, la), ha, int(si), **kw)
    write_png(sys.argv[1], preview(s, c, kw.get("sun", (0.5, 0.5, 0.7)), ha))
    print("baked in", round(time.time() - t, 1))
