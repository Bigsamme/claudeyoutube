"""The real place from space, for a StrataCurious film: true-colour satellite pictures from the whole globe down to a few kilometres, and the real terrain for Blender. Free, no key.

  python scripts/fetch_map.py LAT LON --slug SLUG --as NAME               a dive from the whole Earth to a square 30 km wide (about a minute)
  python scripts/fetch_map.py LAT LON --slug SLUG --as NAME --km 60       ends wider. Below 10 km the pictures get soft: hand over to a 3D or drawn world there
  python scripts/fetch_map.py LAT LON --slug SLUG --as NAME --terrain 20  also the real relief, 20 km wide, for templates/blender/terrain.py
  options: --clouds 2024-02-05 (real clouds of that day on the far pictures; "none" without), --year 1985 (older, coarser Landsat pictures for a before and after: 1985, 1990 or 2000), --film FOLDER

Sources, nothing else is ever asked: NASA's map service GIBS (Blue Marble, Landsat, VIIRS; public domain), the Sentinel-2 cloudless layer of 2016 by EOX (10 m a pixel, CC BY 4.0; the layers from later years are NOT free for a channel, never switch to them) and the Terrain Tiles on AWS (SRTM and others; free with credit).
It writes public/map/NAME/*.jpg, src/maps/NAME.json (for templates/remotion/MapDive.tsx), blender/terrain/NAME/ and the credit in real.json, which auto.py adds to the description by itself.
All pictures share one projection (the globe seen from straight above the place), so they lie exactly on each other and 1 unit is 1 km on the ground. Look at out/staging/map_NAME.jpg.
These are real pictures: say so on screen only with what they are ("SATELLITE IMAGE") and never as a picture of the event."""
import argparse, json, math, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
GIBS, TILES = "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi", "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"
EOX, SENTINEL = "https://tiles.maps.eox.at/wms", "s2cloudless"  # the pictures of 2016, CC BY 4.0. Layers with a later year in their name forbid commercial use
HOSTS = ("tiles.maps.eox.at", "gibs.earthdata.nasa.gov", "s3.amazonaws.com")
MARBLE, LANDSAT, CLOUDS = "BlueMarble_ShadedRelief_Bathymetry", "Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual", "VIIRS_SNPP_CorrectedReflectance_TrueColor"
R, SIZE = 6371.0, 2048  # km; pixels of one picture
SHARP = 700             # km: from here down Sentinel-2 (10 m) or Landsat (30 m) instead of Blue Marble (500 m)
BLENDER = [Path(r"C:\Program Files\Blender Foundation\Blender 5.0\5.0\python\bin\python.exe"), Path("/Applications/Blender.app/Contents/Resources/5.0/python/bin/python3.11")]
def die(m): sys.exit(f"STOPPED: {m}")

try: import numpy as np
except ImportError:  # the usual Python has no numpy, Blender's has
    py = next((p for p in BLENDER if p.exists()), None) or die("numpy is missing and Blender's Python was not found")
    sys.exit(subprocess.run([str(py), __file__, *sys.argv[1:]]).returncode)


def get(url):
    if urlsplit(url).scheme != "https" or urlsplit(url).hostname not in HOSTS: die(f"not one of the map services: {urlsplit(url).hostname}")
    for wait in (2, 8, None):
        try:
            with urlopen(Request(url, headers={"User-Agent": "archival-media-finder/1.0 (educational video research)"}), timeout=90) as r: data = r.read(60_000_000)
            if data[:5] != b"<?xml" or wait is None: return data  # a passing fault of the service comes as a text
        except (HTTPError, URLError, TimeoutError) as e:
            if wait is None or (isinstance(e, HTTPError) and e.code not in (429, 500, 502, 503, 504)): die(f"{urlsplit(url).hostname}: {e}")
            time.sleep(wait)


def decode(data):
    """float RGB 0..255 of a JPEG or PNG"""
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-f", "image2pipe", "-c:v", "ppm", "-pix_fmt", "rgb24", "-"], input=data, capture_output=True)
    m = re.match(rb"P6\s+(\d+) (\d+)\s+255\s", p.stdout) or die("the map service sent no picture: " + re.sub(r'<[^>]+>|\s+', ' ', data[:900].decode(errors='ignore')).strip()); w, h = int(m[1]), int(m[2])
    return np.frombuffer(p.stdout, np.uint8, w * h * 3, m.end()).reshape(h, w, 3).astype(np.float32)


def encode(rgb, f, q=3):
    h, w, _ = rgb.shape; f.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-i", "-", "-q:v", str(q), str(f)], input=np.clip(rgb + .5, 0, 255).astype(np.uint8).tobytes(), check=True)


def ground(lat, lon, w, n):
    """latitude, longitude (counted from the place, so without a jump) and 'on the globe' for every pixel of a square w km wide, seen from straight above the place"""
    a = (np.arange(n) + .5) / n * w - w / 2; x, y = np.meshgrid(a, -a); rho = np.hypot(x, y) / R; on = rho < .9995; c = np.arcsin(np.minimum(rho, .9995)); la = math.radians(lat); rr = np.maximum(rho, 1e-12)
    phi = np.arcsin(np.clip(np.cos(c) * math.sin(la) + y / R * np.sin(c) * math.cos(la) / rr, -1, 1)); lam = np.arctan2(x / R * np.sin(c), rr * math.cos(la) * np.cos(c) - y / R * math.sin(la) * np.sin(c))
    return np.degrees(phi), np.degrees(lam) + lon, on


def bilinear(a, u, v):
    """a (h, w, c) at column u, row v"""
    h, w = a.shape[:2]; u, v = np.clip(u, 0, w - 1.001), np.clip(v, 0, h - 1.001); i, j = u.astype(int), v.astype(int); s, t = (u - i)[..., None], (v - j)[..., None]
    return (a[j, i] * (1 - s) + a[j, i + 1] * s) * (1 - t) + (a[j + 1, i] * (1 - s) + a[j + 1, i + 1] * s) * t


def wms(layer, box, px, when=None):
    """one picture of a map layer. box: west, south, east, north; west and east may lie beyond 180"""
    W, S, E, N = box; w, h = px; shift = 360 * math.floor((W + 180) / 360); W, E = W - shift, E - shift
    if E > 180:  # over the date line: two halves
        k = max(1, min(w - 1, round(w * (180 - W) / (E - W)))); return np.concatenate([wms(layer, (W, S, 180, N), (k, h), when), wms(layer, (-180, S, E - 360, N), (w - k, h), when)], 1)
    q = {"SERVICE": "WMS", "REQUEST": "GetMap", "VERSION": "1.1.1", "SRS": "EPSG:4326", "FORMAT": "image/jpeg", "STYLES": "", "LAYERS": layer, "BBOX": f"{W:.6f},{S:.6f},{E:.6f},{N:.6f}", "WIDTH": w, "HEIGHT": h, **({"TIME": when} if when else {})}
    return decode(get(f"{EOX if layer == SENTINEL else GIBS}?{urlencode(q)}"))


def view(layer, lat, lon, w, when=None, n=SIZE):
    """the layer as seen from above the place, w km wide"""
    phi, lam, on = ground(lat, lon, w, n); pad = .01 * w / 111
    if w > 5000: box, px = (lon - 180, -90, lon + 180, 90), (6000, 3000)
    else:
        S, N = max(-90, phi.min() - pad), min(90, phi.max() + pad); L, K = lam.min() - pad, lam.max() + pad
        if K - L > 359: L, K = lon - 180, lon + 180
        h = min(3600, int(n * 1.15)); box, px = (L, S, K, N), (int(np.clip(h * (K - L) / (N - S) * (math.cos(math.radians((S + N) / 2)) if K - L < 90 else 1), 256, 4000)), h)
    a = wms(layer, box, px, when); return bilinear(a, (lam - box[0]) / (box[2] - box[0]) * px[0] - .5, (box[3] - phi) / (box[3] - box[1]) * px[1] - .5), on


def soft(a, k):
    """box blur, k pixels, twice"""
    for _ in range(2):
        for ax in (0, 1):
            c = np.cumsum(np.concatenate([np.repeat(a.take([0], ax), k + 1, ax), a, np.repeat(a.take([-1], ax), k, ax)], ax), ax); n = a.shape[ax]; a = (c.take(range(2 * k + 1, 2 * k + 1 + n), ax) - c.take(range(n), ax)) / (2 * k + 1)
    return a


def pictures(lat, lon, km, clouds, year, only_last=False):
    """[(width in km, picture)], from the whole globe to the place"""
    widths = [2 * R * 1.04]
    while widths[-1] > km * 1.001: widths.append(max(km, widths[-1] / 2))
    if only_last: widths = [km]
    def far(w):
        a, on = view(MARBLE, lat, lon, w); a = 255 * (a / 255) ** .86  # Blue Marble is dark
        if clouds and w > 1500:
            c, _ = view(CLOUDS, lat, lon, w, clouds); low = c.min(-1, keepdims=True); gray = c.max(-1, keepdims=True) - low; k = np.clip((low - 95) / 110, 0, 1) * np.clip(1 - (gray - 30) / 60, 0, 1) * min(1, (w - 1500) / 2500); a = a * (1 - k) + np.minimum(255, low * 1.12 + 10) * k
        a[~on] = 0; return a
    def near(w):
        base, _ = view(MARBLE, lat, lon, w); base = 255 * (base / 255) ** .86; a, _ = view(LANDSAT, lat, lon, w, f"{year}-12-01") if year else view(SENTINEL, lat, lon, w)
        if not year:
            if a.std() < .5: die("the Sentinel layer is empty here: use --year 2000")
            t = max(0, math.log(max(w, 100) / 100) / math.log(SHARP / 100)); lift = 255 * (np.minimum(255, a * 1.25) / 255) ** .62 * np.array([1.06, 1.0, .9], np.float32)  # it is dark and bluish
            h = relief(lat, lon, w, 768); q = (np.arange(SIZE) + .5) / SIZE * 768 - .5; h = bilinear(h[..., None], *np.meshgrid(q, q)); sea = np.clip(1.1 - h * 600, 0, 1) * (a[..., 2:] > a[..., :1] * 1.02)  # below sea level and not brown or grey
            deep = 1 - np.exp(np.minimum(0, h) / .12); water = np.array([46, 112, 150]) * (1 - deep) + np.array([16, 50, 98]) * deep; water = water * (1 - t) + base * t; sea = np.clip(soft(sea.astype(np.float32), 1), 0, 1)
            k = .5 * t; land = lift + (base[(h[..., 0] > 0)].mean(0) - lift[(h[..., 0] > 0)].mean(0)) * k if (h > 0).any() else lift
            return np.clip(land, 0, 255) * (1 - sea) + water * sea
        wet = (base[..., 2] > base[..., 0] * 1.25) & (a.max(-1) < 70) & (a[..., 2] >= a[..., 1]); ok = ((a.max(-1) > 6) & ~wet).astype(np.float32)[..., None]
        if ok.mean() < .03: return base
        ok = np.clip(soft(ok, 7) * 2.6 - 1.6, 0, 1) * (ok > 0); k = ok[..., 0] > .5; m, s, M, S = a[k].mean(0), a[k].std(0), base[k].mean(0), base[k].std(0)
        t = min(1, max(0, math.log(w / km) / math.log(SHARP / km))) if w < SHARP else 1; tone = (a - m) * (1 + (np.clip(S / np.maximum(s, 1), 1, 1.5) - 1) * t * .6) + m + (M - m) * t * .8  # its colours grow out of the far pictures
        tone = np.clip(tone, 0, 255); bright = float(np.clip(112 / max(20, tone[k].mean()), .9, 1.5)); tone = 255 * (tone / 255) ** (1 / (1 + (bright - 1) * .8)); return base * (1 - ok) + tone * ok
    with ThreadPoolExecutor(4) as ex: return list(zip(widths, ex.map(lambda w: near(w) if w <= SHARP else far(w), widths)))


def relief(lat, lon, km, n):
    """heights in km, n x n, over a square km wide"""
    phi, lam, _ = ground(lat, lon, km, n); z = int(min(14, max(5, math.ceil(math.log2(40075 * math.cos(math.radians(lat)) / 256 / (km / n)))))); k = 2 ** z * 256
    u, v = ((lam + 180) / 360 % 1) * k, (1 - np.arcsinh(np.tan(np.radians(phi))) / math.pi) / 2 * k
    if u.max() - u.min() > k / 2: die("the terrain square lies on the date line")
    x0, x1, y0, y1 = (int(q) for q in (u.min() // 256, u.max() // 256, v.min() // 256, v.max() // 256))
    if (x1 - x0 + 1) * (y1 - y0 + 1) > 200: die("too many terrain tiles: take a smaller --terrain")
    todo = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(6) as ex: got = dict(zip(todo, ex.map(lambda t: decode(get(f"{TILES}/{z}/{t[0]}/{t[1]}.png")), todo)))
    a = np.concatenate([np.concatenate([got[x, y] for x in range(x0, x1 + 1)], 1) for y in range(y0, y1 + 1)], 0); h = a[..., :1] * 256 + a[..., 1:2] + a[..., 2:] / 256 - 32768
    return bilinear(h, u - x0 * 256 - .5, v - y0 * 256 - .5)[..., 0] / 1000


def credit(d, name, f, title, by, lic, page, text, src):
    store = d / "real.json"; all_ = json.loads(store.read_text(encoding="utf8")) if store.exists() else {}
    all_[name] = {"file": f.relative_to(d / "public").as_posix() if (d / "public") in f.parents else "../" + f.relative_to(d).as_posix(), "src": src, "kind": "map", "size": [SIZE, SIZE], "badge": by, "filename": f.name, "source_url": page, "creator/agency": by, "license": lic, "attribution_text": f"{text}: {page}", "title": title, "about": title, "date": "", "sha256": sha256(f.read_bytes()).hexdigest()}
    store.write_text(json.dumps(all_, indent=1, ensure_ascii=False) + "\n", encoding="utf8")


def BY(year):
    """creator, licence, page and credit text of the satellite pictures"""
    if year: return "NASA", "Public domain", "https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api", "Satellite pictures: NASA EOSDIS GIBS (Blue Marble, Landsat, VIIRS), public domain"
    return "EOX, NASA", "CC BY 4.0", "https://cloudless.eox.at", "Satellite pictures: Sentinel-2 cloudless by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), CC BY 4.0, colours adjusted; far views NASA EOSDIS GIBS"


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("lat", type=float); p.add_argument("lon", type=float); p.add_argument("--slug", required=True); p.add_argument("--as", dest="name", required=True)
    p.add_argument("--km", type=float, default=30); p.add_argument("--terrain", type=float); p.add_argument("--clouds", default="2024-02-05"); p.add_argument("--year", type=int, choices=(1985, 1990, 2000)); p.add_argument("--film"); p.add_argument("--points", type=int, default=1200, help="terrain points per side")
    a = p.parse_args(sys.argv[1:]); d = ROOT / a.film if a.film else ROOT / "night1" / a.slug; low = d.resolve().as_posix().lower()
    if "afterhours" in re.sub(r"\W|_", "", low) or "test_channel" in low or "/out/" in low + "/": die("only for StrataCurious films in their own folder")
    if not d.is_dir(): die(f"no film folder {d}")
    if not re.fullmatch(r"[a-z][a-z0-9_]{1,30}", a.name): die("--as needs a name in small letters and digits")
    if not (-85 <= a.lat <= 85 and -180 <= a.lon <= 180): die("latitude -85 to 85, longitude -180 to 180")
    if not 4 <= a.km <= 5000 or (a.terrain and not 1 <= a.terrain <= 300): die("--km 4 to 5000, --terrain 1 to 300")
    t0 = time.time(); clouds = None if a.clouds == "none" else a.clouds; pics = pictures(a.lat, a.lon, a.km, clouds, a.year); out = d / "public/map" / a.name
    for f in out.glob("*.jpg") if out.is_dir() else (): f.unlink()
    for i, (w, rgb) in enumerate(pics): encode(rgb, out / f"{i}.jpg")
    (d / "src/maps").mkdir(parents=True, exist_ok=True); (d / f"src/maps/{a.name}.json").write_text(json.dumps({"name": a.name, "lat": a.lat, "lon": a.lon, "levels": [{"file": f"map/{a.name}/{i}.jpg", "w": round(w, 4)} for i, (w, _) in enumerate(pics)]}) + "\n", encoding="utf8")
    credit(d, f"map_{a.name}", out / "0.jpg", "Satellite pictures of the place", *BY(a.year), f"maps/{a.name}.json")
    print(f"{len(pics)} pictures, {pics[0][0]:,.0f} km to {pics[-1][0]:,.0f} km wide, {sum(f.stat().st_size for f in out.iterdir()) / 1e6:.1f} MB")
    if a.terrain:
        t = d / "blender/terrain" / a.name; t.mkdir(parents=True, exist_ok=True); h = relief(a.lat, a.lon, a.terrain, a.points); np.save(t / "height.npy", h.astype(np.float32))
        # the picture on the relief: Landsat again, straight for this square
        rgb = pictures(a.lat, a.lon, a.terrain, None, a.year, True)[-1][1] if abs(a.terrain - a.km) > .01 else pics[-1][1]; encode(rgb, t / "color.jpg", 2); (t / "info.json").write_text(json.dumps({"lat": a.lat, "lon": a.lon, "km": a.terrain, "low": float(h.min()), "high": float(h.max()), "middle": float(h[a.points // 2, a.points // 2])}) + "\n", encoding="utf8")
        credit(d, f"terrain_{a.name}", t / "color.jpg", "The real relief of the place", "NASA, USGS, NOAA", "Attribution", "https://registry.opendata.aws/terrain-tiles/", "Relief: Terrain Tiles by Mapzen on AWS (SRTM, GMTED2010 and ETOPO1 courtesy of NASA, USGS and NOAA)", f"blender/terrain/{a.name}")
        print(f"relief {a.terrain:g} km wide, {h.min() * 1000:,.0f} to {h.max() * 1000:,.0f} m, {h[a.points // 2, a.points // 2] * 1000:,.0f} m in the middle")
    fs = [str(out / f"{i}.jpg") for i in range(len(pics))] + ([str(d / "blender/terrain" / a.name / "color.jpg")] if a.terrain else []); sheet = ROOT / f"out/staging/map_{a.name}.jpg"; sheet.parent.mkdir(parents=True, exist_ok=True); c = 6
    subprocess.run(["ffmpeg", "-v", "error", "-y", *(x for f in fs for x in ("-i", f)), "-filter_complex", ";".join(f"[{i}]scale=300:300[t{i}]" for i in range(len(fs))) + ";" + "".join(f"[t{i}]" for i in range(len(fs))) + f"xstack=inputs={len(fs)}:fill=black:layout=" + "|".join(f"{i % c * 300}_{i // c * 300}" for i in range(len(fs))), "-frames:v", "1", str(sheet)], check=True)
    print(f"look at {sheet.relative_to(ROOT).as_posix()}  ({time.time() - t0:.0f} s)")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); main()
