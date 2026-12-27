"""Shared by earth.py, blobs.py, impact.py, ironball.py, aurora.py: numpy noise, an Earth map made from hand-typed coast
polygons (nothing downloaded; baked once to %LOCALAPPDATA%/night1-frames/cache), space backdrop, exact screen framing.

earth_maps()      -> dict of images: colour (sRGB), data (R height, G water, B smooth land field), cloud
frame_cam(sc, R, px, cx, cy)  camera on -Y looking +Y; a sphere of radius R at the origin is a circle of px at screen (cx, cy)
facing(lon)       Z rotation that turns this longitude to the camera
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "templates", "blender"))
from kit import *
from extras import *

CACHE = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "night1-frames", "cache")


# ---------- numpy noise ----------
_lat = {}


def vnoise(p, seed):
    """Value noise 0..1 at points (...,3)."""
    if seed not in _lat:
        _lat[seed] = np.random.RandomState(seed).rand(64, 64, 64).astype(np.float32)
    L = _lat[seed]
    i = np.floor(p)
    f = (p - i).astype(np.float32)
    f = f * f * f * (f * (f * 6 - 15) + 10)
    i = i.astype(np.int32) & 63
    j = (i + 1) & 63
    x0, y0, z0, x1, y1, z1 = i[..., 0], i[..., 1], i[..., 2], j[..., 0], j[..., 1], j[..., 2]
    fx, fy, fz = f[..., 0], f[..., 1], f[..., 2]
    a = L[x0, y0, z0] * (1 - fx) + L[x1, y0, z0] * fx
    b = L[x0, y1, z0] * (1 - fx) + L[x1, y1, z0] * fx
    c = L[x0, y0, z1] * (1 - fx) + L[x1, y0, z1] * fx
    d = L[x0, y1, z1] * (1 - fx) + L[x1, y1, z1] * fx
    return (a * (1 - fy) + b * fy) * (1 - fz) + (c * (1 - fy) + d * fy) * fz


def fbm(p, scale, octaves, seed, gain=.5, ridged=False):
    out, amp, tot = 0.0, 1.0, 0.0
    for o in range(octaves):
        n = vnoise(p * scale + 17.3 * o, seed + o)
        if ridged:
            n = 1 - np.abs(2 * n - 1)
            n = n * n
        out = out + amp * n
        tot += amp
        amp *= gain
        scale *= 2.03
    return out / tot


def sstep(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- coasts: (lon, lat) typed by hand, coarse ----------
P = {
"africa": "-6,35.8 -2,35.1 3,36.9 10,37.3 11,34.5 10.2,34 15,32.3 19,30.3 20,32.7 25,31.7 29,31 32.3,31.2 34,28 35.5,24 37.2,21 38,18.2 40,15.5 43,12 44.5,10.5 51,11.9 50.5,9 48,4.5 45,2 42,-1 39.5,-4.5 39.3,-8 40.6,-11 40.6,-15 36.5,-18.5 35,-20.5 35.4,-24 32.8,-26 32.5,-28.5 30,-31.5 27,-33.7 22,-34.2 18.5,-34.2 18,-31.5 16.3,-28.5 14.8,-24 14.4,-21 11.8,-17.5 13.5,-12 13,-8.5 12,-5 9.3,-1.5 9.5,3.5 8.5,4.6 6,4.3 4.4,6.3 1,5.9 -2,4.8 -5,5.1 -7.7,4.4 -11.5,6.9 -13.3,9 -15,11 -16.8,13 -17.4,14.7 -16.2,17 -16.3,20 -17,21.3 -15.5,24.5 -13.5,27.5 -10,29.5 -9.7,31.5 -7,33.7",
"madagascar": "49.3,-12 50.4,-15.5 47.5,-24.5 45.2,-25.5 43.5,-22.5 44.4,-19.8 44.2,-16.5 47,-15",
"eurasia": "-9,37 -8.8,43.3 -1.8,43.4 -1.2,46 -4.6,48.4 -1.5,48.7 1.7,50.9 4.5,52.5 8.5,53.8 8.2,57 10.6,57.6 10.5,54.5 14,54 18.5,54.7 21,55.5 21.5,57.5 24,57.2 23.5,59.2 30,59.9 25,60.2 22,60.3 21.3,62.5 25.3,65 22,65.8 17.5,62 17,60.5 18.8,60 16.5,57 14.3,55.5 12.8,55.6 11,59 8,58 5.5,59 5,62 10,64 14,67.5 20,70 26,71 31,70.2 41,67.5 40,66.3 33,66.7 35,64.2 40,64.7 44,66 46,68 54,68.5 60,69 68,68.3 67,71.5 70,73 73,71.5 74,68 78,72 87,75 98,76 104,77.7 113,74 127,73 130,71 140,72.5 152,71 160,69.7 170,70 180,68.8 190,66 180,64.7 179,62.4 170,60 163.5,59.5 163,56 156.8,51 155.7,56.5 161,60.5 163,62.5 155,59.3 142,59 135,54.7 141,53 140,48 135.5,44 131,43 127.5,39.8 129.4,37 129,35.2 126.3,34.5 126.7,37.5 125,39.6 121.5,39 121,40.8 117.8,39 122.5,37.2 119.3,35 121.8,31.5 121.5,28 118,24.5 113.5,22.2 110,20.5 108,21.6 105.8,19 109.2,13 109,11.5 105,8.7 105,10.5 102.5,12 100.8,13.5 99.2,10 100.5,7 103.4,4 104.2,1.4 101.3,2.8 100.3,6 98.3,8.5 98.6,12 97.5,16.5 94.3,16 94,19 91.5,22.7 88,21.8 86.8,20.5 82.3,16.7 80.2,15 80,12 79.8,10.3 77.5,8 76,11 74.5,14.5 73,18 72.7,21 70.3,20.9 69,22.3 67,24.8 61.5,25.1 57,26 54,26.6 50.5,29.8 48,30 50,26.6 51.5,24.5 54,24.1 56.3,26.2 59.8,22.5 57.5,19 52,15.6 45,12.8 43,13.2 42.7,16.5 39.2,21 35.2,28 34.3,29.5 34,31.2 35.8,35 36.2,36.7 30.7,36.8 27.5,37 26.3,39.5 29,41 35,42 41.5,41.5 39,44 38,46.8 35,46.3 33.5,44.6 31,46.5 28.7,44 28,41.7 26,40.8 23.8,40.2 23,37 21.5,37 19.5,41 19,42 14,45 12.4,44.5 13.7,43.3 16,41.8 18.4,40 16.8,40.3 16.3,38 15.8,40 12.3,41.8 10.2,43.9 7,43.6 3.2,43.2 3,41.8 0,39.5 -0.5,37.8 -2.2,36.7 -5.5,36.1",
"britain": "-5.5,50 1.2,51.2 1.6,52.8 -1.5,55 -2,57.6 -5,58.6 -6,56.5 -3,54 -4.8,52.5", "ireland": "-10,52 -6.3,52.2 -6,54.5 -8,55.2 -10,54",
"iceland": "-24,65.5 -22.5,64 -18.5,63.5 -13.8,65 -16,66.5 -20,66", "honshu": "130,31.5 132,33.8 136,33.7 140,35 141.5,38.5 141.4,41.3 140,40 139,37.8 135.5,35.6 131,34.4",
"hokkaido": "140,41.7 143.2,42 145.3,43.5 141.8,45.4 140.5,43", "sakhalin": "142,46 143.5,49 143,54 142,51", "sumatra": "95.4,5.6 98.5,3.5 103.5,-1 106,-3 105.8,-5.9 102,-4 98.7,1.5",
"java": "105.3,-6.8 108.5,-6.6 114.4,-7.8 114.4,-8.7 108,-7.8", "borneo": "109,1.5 111.5,2.3 115,5 117,7 119,5 117.8,1 116,-4 111,-3.2 109.5,-1",
"sulawesi": "119,-5.5 119,0 120.5,1 125,1.5 120.5,.3 123,-1 121.5,-2 122.5,-5 120.7,-3", "newguinea": "131,-.8 134,-.9 138,-1.7 144.5,-3.8 147.5,-6 150.5,-10.5 147,-9.5 143.5,-8.5 138.5,-8.2 138,-5.5 133,-4",
"luzon": "120.3,16 120.8,18.5 122.2,18.3 121.6,15.5 124,13 121,13.7", "mindanao": "122,7 125.5,9.7 126.4,7 125.4,5.7 124,7", "taiwan": "120.2,23 121.5,25.2 121,22", "ceylon": "80,9.7 81.8,7.5 80.5,6 79.8,7.5",
"australia": "113.7,-22.5 114,-26.5 115.7,-32 115.2,-34.2 118,-35 123.5,-33.9 129,-31.7 131.2,-31.5 135.5,-34.8 138,-33 138.2,-35.6 140.5,-38 144.5,-38.2 146.4,-39 150,-37.4 151.3,-33.5 153.1,-30.5 153.3,-26 150.8,-23.3 146.3,-19 145.4,-15 143.5,-14 142.5,-10.8 141.6,-13 140.9,-17.4 139,-17.2 135.5,-15 136.8,-12.2 132.6,-11.5 130.7,-12.5 129.5,-14.9 126.8,-14 124,-16.3 122.2,-18 119,-20",
"tasmania": "144.8,-40.8 148.3,-41 147,-43.5 145.5,-42.5", "nz_s": "166.7,-46 172.8,-40.6 174.2,-41.7 171,-44.5 170.5,-46 168.5,-46.6", "nz_n": "173,-34.6 175.5,-36.8 178.4,-37.7 177,-39.5 175.2,-41.6 174.8,-40 173.9,-39.3 174.7,-37.5",
"n_america": "-168,65.7 -162,66.5 -166,68.5 -156.5,71.2 -141,69.7 -128,70 -115,68.3 -108,68 -95,68.2 -94,71.5 -88,68 -82,69.5 -82,67 -87,65.5 -94,61 -94.5,58.8 -92.5,57 -85,55.3 -82.3,53 -80,51.3 -78.8,53 -79,55 -76.7,57 -78,60 -77.5,62.4 -72,61.5 -69.5,58.9 -65,60 -62,57 -57,53.5 -56,51.5 -60,50.2 -66.5,50 -70,47 -65,48.8 -64.5,46.5 -60.2,46.5 -63.5,44.6 -66,43.5 -67,45 -70.5,43.3 -70,41.7 -74,40.6 -75.5,37.5 -76,35 -79,33.5 -81.3,31 -80.2,27 -80.5,25.2 -81.8,26 -82.8,28.5 -84.3,30 -89.5,30.2 -90.5,29.2 -94,29.6 -97.3,27.5 -97.7,22.5 -95.5,18.8 -92,18.5 -90.5,20.5 -87,21.5 -88,18 -88.5,15.8 -83.3,15 -83.7,11 -81.5,9 -79.5,9.5 -77.3,8.5 -78,7.3 -80.3,7.4 -83,8.4 -85.8,10.5 -87.7,13 -92.3,14.5 -95,16 -99.7,16.7 -105.5,20 -105.7,22.5 -109.4,25.8 -112.5,29.5 -114.7,31 -111.2,25.5 -109.5,23 -112.1,25 -115,28 -117.1,32.5 -120.6,34.6 -122.5,37.5 -124.3,40.4 -124,46 -123,49 -128,51 -130.5,54.5 -135,58.5 -141,60 -148,60.5 -151.5,59.3 -154,58.5 -160,55.8 -164.5,54.6 -158,58.5 -162,59 -166,61.8 -161,64.3 -166,64.5",
"greenland": "-73,78 -60,82 -32,83.5 -18,80 -20,74 -22,70.5 -32,68 -40,65 -43.5,60 -48.5,61 -53,66 -51,69.5 -55,72 -59,75.7 -68,76", "baffin": "-62,66.5 -65.5,62 -73,64.5 -73,68 -86,70.5 -89,73.5 -80,73.7 -70,70.5",
"ellesmere": "-90,77 -78,76.5 -62,82.5 -75,83 -92,81", "victoria": "-117,70 -105,69 -105,73 -115,73.3", "banks": "-125,72 -120,71.5 -116,73.5 -122,74.3", "newfoundland": "-59.3,47.8 -53,46.8 -53.5,49 -56,51.5",
"cuba": "-84.8,22 -82,23.1 -77,21.5 -74.3,20.2 -77.5,19.9 -78.5,21.5", "hispaniola": "-74.3,18.4 -72.8,19.9 -68.5,18.6 -71.5,17.8",
"s_america": "-77.3,8.5 -75.5,10.7 -71.7,12.4 -71.3,10.9 -68,11 -62,10.7 -60,8.5 -57,6 -51.5,4.2 -50,.5 -48,-.8 -44,-2.5 -38.5,-3.7 -35.2,-5.5 -35,-8.5 -37.2,-11.5 -39,-14 -39.2,-17.8 -41,-22 -44.5,-23.1 -48.5,-26 -48.8,-28.5 -52.2,-32.5 -54.9,-34.9 -58.2,-34 -56.8,-36.5 -58,-38.3 -62.2,-39 -65,-41 -63.7,-42.7 -67.3,-46 -65.8,-47.8 -69,-51 -68.5,-52.5 -65.2,-54.8 -69,-55.5 -74,-52.5 -75.5,-48 -73,-42 -73.5,-37.3 -71.5,-32 -70.3,-25 -70.2,-18.5 -76,-14 -79.5,-7.8 -81.2,-5.5 -80,-3 -80.8,-1.5 -79.8,.8 -77.3,4 -77.6,7",
"antarctica": "-180,-78 -150,-77 -130,-74 -100,-73 -75,-72 -67,-67 -58,-63.5 -62,-66 -62,-73 -60,-76 -40,-78 -25,-75 -10,-71 10,-70 40,-69 55,-66.5 80,-68 100,-66 130,-66.3 150,-68.5 170,-72 165,-77 180,-78 180,-95 -180,-95",
"novaya": "52,71 56,70.7 60,75 68,76.7 57,74.5", "svalbard": "12,79 17,76.7 27,80",
}
HOLES = {"caspian": "50,45 53,45.5 53.5,42 54,37 50,37.5 49.3,40.5 47.5,43", "superior": "-92,46.7 -88,48.5 -84.7,46.7", "michigan": "-87.8,42 -86.3,42 -85.2,45.7 -87.5,45", "huron": "-83.8,46 -82.3,43.2 -80,44.8 -81,46", "victoria_l": "31.8,-.3 34,.2 33.6,-2.4 32,-2.4"}
DRY = [(8, 23, 27, 7.5, 1), (30, 25, 12, 7, .9), (47, 23, 10, 8, 1), (58, 32, 9, 5, .85), (64, 42, 12, 4.5, .8), (95, 41, 15, 4, .85), (72, 27, 5, 4, .7), (20, -24, 6, 6, .75), (46, 6, 5, 6, .7), (130, -25, 13, 7, 1), (-109, 33, 8, 7, .7), (-69, -22, 3.5, 9, .9), (-69, -44, 4, 7, .7), (87, 33, 9, 3, .6)]
RIDGES = ["-72,-52 -72,-38 -69,-28 -68,-20 -75,-11 -78,-2 -75,5", "-150,62 -135,59 -122,51 -114,45 -107,38 -106,31 -100,21", "72,36 80,31 88,28.3 96,29", "68,39 80,42 95,48 112,52", "6,45 10,46.5 14,47", "42,42.8 47,41.5", "59,52 60,60 64,67", "37,9 39,12", "36,-2 35,-9", "7,61 14,66", "-5,32 5,35", "137,-4 145,-6", "29,-30 31,-26", "147,-37 151,-29", "50,33 58,29", "169,-45 172,-42"]


def _pts(s):
    return np.array([[float(x) for x in q.split(",")] for q in s.split()])


def _fill(poly, lon, lat, mask, val):
    """Even-odd fill into mask; lon/lat may be warped grids."""
    x, y = poly[:, 0], poly[:, 1]
    for off in (-360, 0, 360):
        rows = np.where((lat.max(1) >= y.min()) & (lat.min(1) <= y.max()))[0]
        cols = np.where((lon.max(0) >= x.min() + off) & (lon.min(0) <= x.max() + off))[0]
        if not len(rows) or not len(cols):
            continue
        sl = np.s_[rows[0]:rows[-1] + 1, cols.min():cols.max() + 1]
        X, Y = lon[sl], lat[sl]
        ins = np.zeros(X.shape, bool)
        for (x0, y0), (x1, y1) in zip(poly, np.roll(poly, -1, 0)):
            if y0 != y1:
                c = (Y >= min(y0, y1)) & (Y < max(y0, y1))
                ins ^= c & (X < x0 + off + (Y - y0) * (x1 - x0) / (y1 - y0))
        mask[sl][ins] = val


def _blur(a, sig):
    h, w = a.shape
    ky, kx = np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (math.pi * sig) ** 2 * (kx ** 2 + ky ** 2)), s=a.shape).astype(np.float32)


def _lines(lon, lat, width):
    out = np.zeros(lon.shape, np.float32)
    for s in RIDGES:
        q, wt = _pts(s), 1.0 if s[:3] in ("-72", "-15", "72,", "68,", "6,4", "169") else .55
        for a, b in zip(q[:-1], q[1:]):
            k = np.cos(np.radians((a[1] + b[1]) / 2))
            d = np.array([(b[0] - a[0]) * k, b[1] - a[1]])
            u = np.clip((((lon - a[0]) * k) * d[0] + (lat - a[1]) * d[1]) / (d @ d), 0, 1)
            out = np.maximum(out, wt * np.exp(-(((lon - a[0]) * k - u * d[0]) ** 2 + (lat - a[1] - u * d[1]) ** 2) / width ** 2))
    return out


def _bake(W_):
    H_ = W_ // 2
    lon1 = (0.5 - (np.arange(W_) + .5) / W_) * 360  # Blender's equirectangular lookup runs west to east from right to left
    lat1 = ((np.arange(H_) + .5) / H_ - .5) * 180
    lon, lat = np.meshgrid(lon1, lat1)
    lon, lat = lon.astype(np.float32), lat.astype(np.float32)
    cl = np.cos(np.radians(lat))
    p = np.stack([cl * np.cos(np.radians(lon)), cl * np.sin(np.radians(lon)), np.sin(np.radians(lat))], -1)
    # ragged coasts: look the polygons up through a noise-warped grid
    wa = lambda s, k, o: fbm(p, k, o, s) - .5
    wx, wy = 5.0 * wa(11, 9, 5), 5.0 * wa(31, 9, 5)
    lo2, la2 = lon + wx / np.maximum(cl, .25), lat + wy
    m = np.zeros(lon.shape, np.float32)
    for s in P.values():
        _fill(_pts(s), lo2, la2, m, 1)
    for s in HOLES.values():
        _fill(_pts(s), lo2, la2, m, 0)
    plain = np.zeros(lon.shape, np.float32)
    for s in P.values():
        _fill(_pts(s), lon, lat, plain, 1)
    for k in ("caspian",):
        _fill(_pts(HOLES[k]), lon, lat, plain, 0)
    ice = np.zeros(lon.shape, np.float32)
    for k in ("greenland", "antarctica", "ellesmere", "svalbard"):
        _fill(_pts(P[k]), lo2, la2, ice, 1)
    ice = _blur(ice, W_ / 900)
    S = W_ / 4096
    soft, wide, field = _blur(m, .8 * S), _blur(m, 14 * S), _blur(plain, 5 * S)
    n1, n2, n3 = fbm(p, 4, 6, 51), fbm(p, 14, 6, 61, .6), fbm(p, 40, 5, 71, .6)
    rid = fbm(p, 16, 6, 81, .55, True)
    mt = _lines(lon + 3 * wx / 5, lat + 3 * wy / 5, 2.6)
    mt2 = _lines(lon, lat, 6.0)
    dry = np.zeros(lon.shape, np.float32)
    for x, y, sx, sy, k in DRY:
        dry = np.maximum(dry, k * np.exp(-((lon - x) / sx) ** 4 / 2 - ((lat - y) / sy) ** 4 / 2))
    dry = np.clip(dry + (n1 - .5) * .9 * (dry > .02) + (n2 - .5) * .5 * dry, 0, 1)
    height = m * (.12 + .25 * n2 + .7 * mt * rid + .3 * mt2 * rid + .1 * n3)
    C3 = lambda h: np.array(lin(h), np.float32)
    mx = lambda a, b, k: a + (b - a) * k[..., None]
    al = np.abs(lat)
    land = mx(np.broadcast_to(C3("#23421A"), p.shape), C3("#5E6B30"), sstep(al + (n1 - .5) * 30, 8, 22))      # rainforest -> savanna
    land = mx(land, C3("#3C5A26"), sstep(al + (n1 - .5) * 20, 30, 42))      # temperate
    land = mx(land, C3("#2E4425"), sstep(al + (n1 - .5) * 12, 48, 56))      # boreal
    land = mx(land, C3("#80795E"), sstep(al + (n1 - .5) * 10, 63, 69))      # tundra
    land = mx(land, C3("#8A7440"), .7 * sstep(n2, .5, .68) * sstep(al, 5, 14) * (1 - sstep(al, 40, 55)))
    sand = mx(np.broadcast_to(C3("#D9AE6E"), p.shape), C3("#A8693A"), sstep(n1 * .6 + n2 * .4 + .25 * np.exp(-((lon - 131) / 18) ** 2 - ((lat + 25) / 12) ** 2), .42, .64))
    land = mx(land, sand, sstep(dry, .18, .55))
    land = mx(land, C3("#6A5238"), np.clip(1.1 * mt * sstep(rid, .1, .5), 0, .85))
    land = land * (.62 + .76 * n3 * (.6 + .8 * n2))[..., None]
    snow = np.clip(sstep(al + (n2 - .5) * 14, 69, 76) + sstep(mt * rid * (1 + al / 60), .42, .62), 0, 1)
    land = mx(land, C3("#EEF3F8"), np.maximum(snow, sstep(ice + (n3 - .5) * .3, .35, .6)))
    shelf = np.clip(sstep(wide, .02, .5) * (.5 + n2), 0, 1)
    sea = mx(np.broadcast_to(C3("#041B42"), p.shape), C3("#0A3566"), sstep(n1, .35, .7))
    sea = mx(sea, C3("#1F7F96"), .75 * shelf * (1 - sstep(al, 45, 65)) + .3 * shelf * sstep(al, 45, 65))
    pack = sstep(lat + (n2 - .5) * 16 + (n1 - .5) * 10, 76, 80) + sstep(-lat + (n2 - .5) * 14, 68, 72)
    pack = np.clip(pack, 0, 1)
    sea = mx(sea, C3("#D5E4EE"), pack * .95)
    col = mx(sea, land, soft)
    water = (1 - soft) * (1 - pack)
    # clouds: fractal noise pulled through swirling flow and mid-latitude cyclones
    r = np.random.RandomState(5)
    q = p.copy()
    for i in range(26):
        la = r.choice([-1, 1]) * r.uniform(28, 64) if i < 26 else r.uniform(-20, 20)
        lo = r.uniform(-180, 180)
        c = np.array([math.cos(math.radians(la)) * math.cos(math.radians(lo)), math.cos(math.radians(la)) * math.sin(math.radians(lo)), math.sin(math.radians(la))], np.float32)
        s, A = (r.uniform(.12, .26), r.uniform(2.2, 4.2)) if i < 26 else (r.uniform(.05, .1), r.uniform(3, 5))
        d = np.arccos(np.clip(p @ c, -1, 1))
        an = A * np.exp(-(d / s) ** 1.5) * (1 if la > 0 else -1)
        ca, sa = np.cos(an)[..., None], np.sin(an)[..., None]
        q = q * ca + np.cross(np.broadcast_to(c, q.shape), q) * sa + c * (q @ c)[..., None] * (1 - ca)
    w3 = np.stack([fbm(q, 2.6, 4, 91), fbm(q, 2.6, 4, 101), fbm(q, 2.6, 4, 111)], -1) - .5
    q2 = q * np.array([1, 1, 1.9], np.float32) + .55 * w3
    a = fbm(q2, 3.0, 8, 121, .58)
    wisp = fbm(q2 * np.array([1, 1, 2.2], np.float32), 9, 6, 131, .62)
    band = .10 * np.exp(-((lat - 5) / 7) ** 2) + .10 * np.exp(-((al - 52) / 14) ** 2) - .11 * np.exp(-((al - 24) / 9) ** 2) - .06 * sstep(dry, .1, .5)
    c = a + band
    cloud = np.clip(sstep(c, .50, .70) * (.45 + .9 * wisp) + .35 * sstep(c, .44, .56) * sstep(wisp, .46, .66), 0, 1)
    puff = fbm(p, 60, 3, 141)
    cloud = np.clip(cloud + .5 * sstep(puff, .60, .75) * sstep(c, .40, .5) * (al < 40), 0, 1)
    return col, np.stack([height, water, field], -1), cloud


def earth_maps(W_=4096):
    fn = os.path.join(CACHE, f"earth_v4_{W_}.npz")
    if not os.path.exists(fn):
        os.makedirs(CACHE, exist_ok=True)
        col, data, cloud = _bake(W_)
        srgb = np.where(col <= .0031308, col * 12.92, 1.055 * np.maximum(col, 1e-6) ** (1 / 2.4) - .055)
        np.savez(fn + ".part.npz", col=srgb.astype(np.float16), data=data.astype(np.float16), cloud=cloud.astype(np.float16))
        os.replace(fn + ".part.npz", fn)
    z = np.load(fn)
    out = {}
    for k in ("col", "data", "cloud"):
        a = z[k].astype(np.float32)
        a = np.repeat(a[..., None], 3, -1) if a.ndim == 2 else a
        im = bpy.data.images.new("earth_" + k, W_, W_ // 2, float_buffer=k == "data")
        if k != "col":
            im.colorspace_settings.name = "Non-Color"
        im.pixels.foreach_set(np.concatenate([np.clip(a, 0, 1), np.ones((*a.shape[:2], 1), np.float32)], -1).ravel())
        im.update()
        im.pack()
        out[k] = im
    return out


# ---------- shader shorthands ----------
def mixc(t, k, a, b, **kw):
    f = lambda c: c if isinstance(c, bpy.types.NodeSocket) else (*(lin(c) if isinstance(c, str) else c), 1)
    return t.n("ShaderNodeMix", {"Factor": k, "A": f(a), "B": f(b)}, data_type="RGBA", **kw).outputs["Result"]


def rng(t, x, a, b, c=0.0, d=1.0, smooth=False):
    return t.n("ShaderNodeMapRange", {0: x, 1: a, 2: b, 3: c, 4: d}, **({"interpolation_type": "SMOOTHSTEP"} if smooth else {})).outputs[0]


def vm(t, op, a, b=None, s=None):
    i = {0: a}
    if b is not None:
        i[1] = b
    if s is not None:
        i["Scale"] = s
    nd = t.n("ShaderNodeVectorMath", i, operation=op)
    return nd.outputs["Value"] if op in ("DOT_PRODUCT", "LENGTH", "DISTANCE") else nd.outputs[0]


def ramp_node(t, x, stops):
    r = t.n("ShaderNodeValToRGB", {0: x})
    e = r.color_ramp.elements
    for _ in range(len(stops) - 2):
        e.new(.5)
    for q, (pos, c) in zip(e, stops):
        q.position, q.color = pos, (*lin(c), 1)
    return r.outputs[0]


def noise(t, v, scale, detail=5.0, rough=.55, out=0, **k):
    return t.n("ShaderNodeTexNoise", {"Vector": v, "Scale": scale, "Detail": detail, "Roughness": rough, **k}).outputs[out]


def env(t, im, v):
    return t.n("ShaderNodeTexEnvironment", {"Vector": v}, image=im, interpolation="Linear").outputs[0]


def emit(t, col, s=1.0):
    return t.n("ShaderNodeEmission", {"Color": col, "Strength": s}).outputs[0]


def out(t, sh):
    t.n("ShaderNodeOutputMaterial", {"Surface": sh})


def additive(t, col, s):
    out(t, t.n("ShaderNodeAddShader", {0: emit(t, col, s), 1: t.n("ShaderNodeBsdfTransparent").outputs[0]}).outputs[0])


def space(sc, dark="#040A1E", light="#16306A", ambient="#3A5A9A", amb=.1, warm=None):
    """Deep blue sky with stars of several sizes and a soft band of haze; surfaces see only a dim ambient."""
    t = NT(sc.world.node_tree)
    d = t.n("ShaderNodeTexCoord").outputs["Generated"]
    s = None
    for k, rad, br in ((170.0, .075, 1.6), (90.0, .055, 4.0), (38.0, .032, 9.0)):
        v = t.n("ShaderNodeTexVoronoi", {"Vector": d, "Scale": k})
        a = t.math("POWER", rng(t, v.outputs["Distance"], rad, 0), 2.0)
        c = t.n("ShaderNodeSeparateColor", {0: v.outputs["Color"]})
        a = t.math("MULTIPLY", a, t.math("MULTIPLY", rng(t, c.outputs[0], .55, 1.0), br))
        tint = mixc(t, c.outputs[1], "#9FC4FF", "#FFE2C0")
        a = vm(t, "SCALE", tint, s=a)
        s = a if s is None else vm(t, "ADD", s, a)
    w = vm(t, "ADD", d, vm(t, "SCALE", noise(t, d, 2.0, 3.0, out=1), s=.35))
    n = noise(t, w, 2.6, 7.0, .6)
    pl = t.math("ABSOLUTE", vm(t, "DOT_PRODUCT", vm(t, "ADD", d, vm(t, "SCALE", noise(t, d, 1.3, 2.0, out=1), s=.18)), (.45, .1, -.88)))
    band = rng(t, pl, .42, .0, smooth=True)
    base = mixc(t, t.math("MULTIPLY", rng(t, n, .3, .72), t.math("ADD", .3, t.math("MULTIPLY", band, .7))), dark, light)
    if warm:
        base = mixc(t, t.math("MULTIPLY", rng(t, n, .5, .8), t.math("MULTIPLY", band, .5)), base, warm)
    col = vm(t, "ADD", base, s)
    cb = t.n("ShaderNodeBackground", {"Color": col, "Strength": 1.0}).outputs[0]
    am = t.n("ShaderNodeBackground", {"Color": (*lin(ambient), 1), "Strength": amb}).outputs[0]
    t.n("ShaderNodeOutputWorld", {0: t.n("ShaderNodeMixShader", {0: t.n("ShaderNodeLightPath").outputs["Is Camera Ray"], 1: am, 2: cb}).outputs[0]})


def dist_for(R, px, fov=20):
    """Camera distance at which a sphere of radius R shows as a circle of px pixels (1080 px high frame)."""
    return R / math.sin(math.atan(px * math.tan(math.radians(fov / 2)) / 540))


def frame_cam(sc, R, px, cx=960, cy=480, fov=20):
    return camera(sc, (0, -dist_for(R, px, fov), 0), (0, 0, 0), fov=fov, shift=(-(cx - 960) / 1080, -(540 - cy) / 1080))


def facing(lon):
    return math.radians(-90 - lon)


def sun(C, frm, energy, color="#FFF4E6", angle=.6):
    ld = bpy.data.lights.new("sun", "SUN")
    ld.energy, ld.color, ld.angle = energy, lin(color), math.radians(angle)
    o = link(bpy.data.objects.new("sun", ld), C)
    o.rotation_euler = (-Vector(frm)).to_track_quat("-Z", "Y").to_euler()
    return o


def atmosphere(C, R, D, frm, col="#5AA8FF", strength=2.2, thick=.022, reach=1.25):
    """Thin glowing air outside the limb: a camera-facing card at the planet's centre, brighter on the sunny side."""
    k = (D + R) / math.sqrt(D * D - R * R)  # where the limb falls on the card, which stands just behind the planet
    m, t = new_mat("air", blended=True)
    o = t.n("ShaderNodeTexCoord").outputs["Object"]
    r0 = t.math("DIVIDE", vm(t, "LENGTH", o), k * R)
    r = t.math("MAXIMUM", r0, 1.0)  # inside the limb the exponent would explode, seen when the planet is cut open
    fall = t.math("EXPONENT", t.math("DIVIDE", t.math("SUBTRACT", r, 1.0), -thick))
    far = t.math("MULTIPLY", t.math("EXPONENT", t.math("DIVIDE", t.math("SUBTRACT", r, 1.0), -thick * 4)), .16)
    lit = rng(t, vm(t, "DOT_PRODUCT", vm(t, "NORMALIZE", o), Vector((frm[0], 0, frm[2])).normalized()), -.75, .7, .03, 1.0, smooth=True)
    g = t.math("MULTIPLY", t.math("MULTIPLY", t.math("ADD", fall, far), lit), rng(t, r, reach, 1.0, smooth=True))
    g = t.math("MULTIPLY", g, rng(t, r0, .97, .99))
    additive(t, (*lin(col), 1), t.math("MULTIPLY", g, strength))
    q = R * reach * k * 1.05
    ob = mesh_obj("air", [(-q, 0, -q), (q, 0, -q), (q, 0, q), (-q, 0, q)], [(0, 1, 2, 3)], C, m, smooth=False)
    ob.location = (0, R, 0)
    ob.visible_shadow = False
    return ob


# ---------- many copies of a mesh, each with its own place, turn, 3-axis size and colour ----------
class Inst:
    """set(pos (n,3), rot euler (n,3), scale (n,3) or (n,), col (n,3 or 4)). Materials read colour with inst_col(t)."""

    def __init__(self, name, n, coll, src, mat, parent=None):
        self.n = n
        src.hide_render = True
        src.hide_viewport = True
        me = self.me = bpy.data.meshes.new(name)
        me.from_pydata([(0, 0, 0)] * n, [], [])
        me.attributes.new("irot", "FLOAT_VECTOR", "POINT")
        me.attributes.new("iscl", "FLOAT_VECTOR", "POINT")
        me.attributes.new("acol", "FLOAT_COLOR", "POINT")
        self.ob = link(bpy.data.objects.new(name, me), coll)
        self.ob.parent = parent
        g = bpy.data.node_groups.new(name, "GeometryNodeTree")
        g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
        g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
        t = NT(g)
        gi = t.n("NodeGroupInput")
        oi = t.n("GeometryNodeObjectInfo", {"Object": src}) if False else t.n("GeometryNodeObjectInfo")
        oi.inputs["Object"].default_value = src
        geo = t.n("GeometryNodeSetMaterial", {"Geometry": oi.outputs["Geometry"], "Material": mat}).outputs[0]
        ro = t.n("GeometryNodeInputNamedAttribute", {"Name": "irot"}, data_type="FLOAT_VECTOR").outputs[0]
        sc_ = t.n("GeometryNodeInputNamedAttribute", {"Name": "iscl"}, data_type="FLOAT_VECTOR").outputs[0]
        t.n("NodeGroupOutput", {0: t.n("GeometryNodeInstanceOnPoints", {"Points": gi.outputs[0], "Instance": geo, "Rotation": ro, "Scale": sc_}).outputs[0]})
        self.ob.modifiers.new("gn", "NODES").node_group = g

    def set(self, pos, rot, scale, col):
        scale = np.asarray(scale, np.float32)
        if scale.ndim < 2:
            scale = np.repeat(np.broadcast_to(scale, (self.n,))[:, None], 3, 1)
        self.me.vertices.foreach_set("co", np.asarray(pos, np.float32).ravel())
        self.me.attributes["irot"].data.foreach_set("vector", np.asarray(np.broadcast_to(rot, (self.n, 3)), np.float32).ravel())
        self.me.attributes["iscl"].data.foreach_set("vector", scale.ravel())
        c = np.ones((self.n, 4), np.float32)
        col = np.asarray(col, np.float32)
        c[:, :col.shape[-1]] = col
        self.me.attributes["acol"].data.foreach_set("color", c.ravel())
        self.me.update()


def inst_col(t):
    nd = t.n("ShaderNodeAttribute", attribute_type="INSTANCER", attribute_name="acol")
    return nd.outputs["Color"], nd.outputs["Alpha"]


def along(v):
    """Euler angles that point an object's Z axis along each vector."""
    v = v / np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]
    return np.column_stack([np.zeros(len(v)), np.arccos(np.clip(v[:, 2], -1, 1)), np.arctan2(v[:, 1], v[:, 0])])


def fire(T):
    """Glow colour (linear, times brightness) for heat 0..1: dull red, orange, yellow, white."""
    x = np.array([0, .12, .3, .5, .75, 1.0])
    r, g, b = [.004, .10, .75, 1.9, 4.0, 7.0], [.001, .008, .12, .62, 2.2, 5.4], [.001, .002, .008, .06, .55, 3.4]
    return np.column_stack([np.interp(T, x, c) for c in (r, g, b)])


def rock(name, coll, seed, sub=2, rough=.35):
    v, f = ico(sub)
    v = v * (1 + rough * smooth_noise(v, seed, 1.8) * .5)[:, None]
    return mesh_obj(name, v, f, coll, smooth=False)


def puff_mat(name, freq=2.2):
    """Soft additive cloud card; colour and strength come from each copy, its alpha is the pattern seed."""
    m, t = new_mat(name, blended=True)
    o = t.n("ShaderNodeTexCoord").outputs["Object"]
    c, a = inst_col(t)
    r = vm(t, "LENGTH", o)
    sh = t.n("ShaderNodeCombineXYZ", {1: t.math("MULTIPLY", a, 37.0)}).outputs[0]
    n = noise(t, vm(t, "ADD", o, sh), freq, 5.0, .6)
    edge = rng(t, t.math("ADD", r, t.math("MULTIPLY", t.math("SUBTRACT", n, .5), .9)), .85, .05, smooth=True)
    edge = t.math("MULTIPLY", edge, rng(t, r, 1.0, .7, smooth=True))
    additive(t, c, t.math("MULTIPLY", edge, rng(t, n, .3, .65, .25, 1.2)))
    return m


def card(name, coll):
    """Unit card facing -Y."""
    return mesh_obj(name, [(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [(0, 1, 2, 3)], coll, smooth=False)
