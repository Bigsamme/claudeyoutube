"""Commercial-safe 3D asset and HDRI fetcher + manifest manager for StrataCurious.

Only fetches verified commercial-safe licences: CC0, Public Domain, or CC BY (never NC, ND, SA, or editorial).
Standard library only — no third-party packages required.

Usage:
  python scripts/fetch_3d_asset.py search "cargo ship" [--source polyhaven|nasa|sketchfab] [--kind model|hdri] [--limit 10]
  python scripts/fetch_3d_asset.py download <id> --source polyhaven|nasa|sketchfab [--name NAME] [--kind model|hdri] [--res 2k] [--slug SLUG] [--height 1.8 | --length 48.5] [--forward +Y]
  python scripts/fetch_3d_asset.py register PATH --name NAME --category character|animation|prop|hdri --license "Mixamo Royalty-Free" --author "Adobe Mixamo" [--height 1.78] [--fps 30]
  python scripts/fetch_3d_asset.py list [--category character|animation|prop|hdri]
  python scripts/fetch_3d_asset.py preview NAME_OR_PATH [--blender /path/to/blender]
  python scripts/fetch_3d_asset.py credits --slug SLUG [--film FOLDER]

Sources:
  - polyhaven: 100% CC0 models (.gltf/.blend) and HDRIs (.exr/.hdr), no API key needed.
  - nasa:      Public Domain 3D models (.glb) from nasa/NASA-3D-Resources, no API key needed.
  - sketchfab: Optional (needs SKETCHFAB_TOKEN in .env); strictly filtered to downloadable CC0 or CC BY only.
"""
from __future__ import annotations

import argparse
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import zipfile
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets" / "blender"
MANIFEST_PATH = ASSETS_DIR / "manifest.json"
OUT_3D = ROOT / "out" / "assets" / "3d"

POLYHAVEN_API = "https://api.polyhaven.com"
NASA_TREE_API = "https://api.github.com/repos/nasa/NASA-3D-Resources/git/trees/master?recursive=1"
NASA_RAW = "https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/"
SKETCHFAB_API = "https://api.sketchfab.com/v3"

# Strict allowlist of trusted hosts (plus Sketchfab signed download S3/CDN endpoints)
ALLOWED_HOSTS = {
    "api.polyhaven.com",
    "dl.polyhaven.org",
    "cdn.polyhaven.com",
    "api.github.com",
    "raw.githubusercontent.com",
    "api.sketchfab.com",
}
SKETCHFAB_CDN_SUFFIXES = (".amazonaws.com", ".sketchfab.com", ".cloudfront.net")

FREE_LICENSES = re.compile(
    r"^(public domain|pdm( 1\.0)?|cc0( 1\.0)?|cc[ -]by([ -]\d\.\d)?( [a-z-]+)?|attribution|mixamo royalty-free|royalty-free)$",
    re.I,
)
NO_CREDIT_LICENSES = re.compile(r"^(public domain|pdm( 1\.0)?|cc0( 1\.0)?|mixamo royalty-free|royalty-free)$", re.I)
SKETCHFAB_ALLOWED = {"cc0": "CC0", "by": "CC BY 4.0"}
CATEGORIES = ("character", "animation", "prop", "hdri")
MAX_BYTES = 200 * 1024 * 1024  # 200 MB safety ceiling per download


def die(msg: str):
    sys.exit(f"STOPPED: {msg}")


def env_key(key: str) -> str:
    if os.environ.get(key):
        return os.environ[key].strip()
    env_file = ROOT / ".env"
    if env_file.is_file():
        m = re.search(rf"^{re.escape(key)}=([^\r\n]*)", env_file.read_text(encoding="utf8"), re.M)
        if m:
            return m.group(1).strip().strip("\"'")
    return ""


def _host_ok(url: str, allow_sketchfab_cdn: bool = False) -> str:
    parts = urlsplit(url)
    host = (parts.hostname or "").lower()
    if parts.scheme != "https":
        die(f"refused non-HTTPS URL: {url}")
    if host in ALLOWED_HOSTS:
        return url
    if allow_sketchfab_cdn and any(host.endswith(suf) for suf in SKETCHFAB_CDN_SUFFIXES):
        return url
    die(f"host not in allowlist: {host}")
    return url


def http_get(url: str, params: dict | None = None, headers: dict | None = None, allow_sketchfab_cdn: bool = False) -> bytes:
    full = url + (f"?{urlencode(params)}" if params else "")
    _host_ok(full, allow_sketchfab_cdn=allow_sketchfab_cdn)

    class SafeRedirect(HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, hdrs, newurl):
            _host_ok(newurl, allow_sketchfab_cdn=allow_sketchfab_cdn)
            return super().redirect_request(req, fp, code, msg, hdrs, newurl)

    hdr = {"User-Agent": "StrataCurious-3D-Fetcher/1.0 (educational Blender pipeline)"}
    if headers:
        hdr.update(headers)
    for wait in (3, 10, None):
        try:
            with build_opener(SafeRedirect).open(Request(full.replace(" ", "%20"), headers=hdr), timeout=90) as r:
                cl = int(r.headers.get("Content-Length") or 0)
                if cl > MAX_BYTES:
                    die(f"file too large ({cl // (1024 * 1024)} MB > {MAX_BYTES // (1024 * 1024)} MB)")
                data = r.read(MAX_BYTES + 1)
                if len(data) > MAX_BYTES:
                    die("download exceeded 200 MB safety cap")
                return data
        except HTTPError as e:
            if e.code in (429, 500, 502, 503) and wait is not None:
                time.sleep(wait)
                continue
            raise
    raise RuntimeError(f"failed to fetch {url}")


# ---------------- Manifest helpers ----------------
def load_manifest() -> dict:
    if not MANIFEST_PATH.exists():
        return {"version": 1, "assets": {}}
    return json.loads(MANIFEST_PATH.read_text(encoding="utf8"))


def save_manifest(data: dict):
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf8")


def sanitize_name(raw: str) -> str:
    s = re.sub(r"[^a-z0-9_]+", "_", raw.lower()).strip("_")
    return s[:40] or "asset"


def update_manifest_entry(
    name: str,
    rel_path: str,
    category: str,
    source: str,
    author: str,
    lic: str,
    source_url: str,
    tags: list[str] | None = None,
    height: float | None = None,
    length: float | None = None,
    width: float | None = None,
    forward: str = "+Y",
    fps: float | None = None,
):
    if not FREE_LICENSES.fullmatch(lic.strip()):
        die(f"licence {lic!r} is not allowed (only CC0, Public Domain, CC BY, or Mixamo Royalty-Free)")
    m = load_manifest()
    attr = (
        f"{name} by {author} ({lic}) — {source_url}".strip(" —")
        if not NO_CREDIT_LICENSES.fullmatch(lic.strip())
        else f"{name} ({lic})"
    )
    entry = {
        "path": Path(rel_path).as_posix(),
        "category": category,
        "source": source,
        "author": author,
        "license": lic.strip(),
        "source_url": source_url,
        "attribution_text": attr,
        "forward_axis": forward.upper(),
        "tags": sorted(set(tags or [])),
    }
    if height is not None:
        entry["default_height_m"] = float(height)
    if length is not None:
        entry["default_length_m"] = float(length)
    if width is not None:
        entry["default_width_m"] = float(width)
    if fps is not None:
        entry["fps"] = float(fps)
    m.setdefault("assets", {})[name] = entry
    save_manifest(m)
    return entry


# ---------------- Poly Haven (100% CC0) ----------------
def search_polyhaven(query: str, kind: str = "model", limit: int = 10) -> list[dict]:
    t = "hdris" if kind == "hdri" else "models"
    raw = json.loads(http_get(f"{POLYHAVEN_API}/assets", {"t": t}))
    terms = [w for w in re.findall(r"[a-z0-9]+", query.lower()) if w]
    scored = []
    for aid, info in raw.items():
        hay = " ".join([aid, info.get("name", ""), *info.get("tags", []), *info.get("categories", [])]).lower()
        score = sum(3 if w in aid.lower() else 1 for w in terms if w in hay)
        if not terms or score > 0:
            scored.append((score, info.get("download_count", 0), aid, info))
    scored.sort(key=lambda x: (-x[0], -x[1]))
    out = []
    for _, _, aid, info in scored[:limit]:
        out.append({
            "source": "polyhaven",
            "id": aid,
            "name": info.get("name", aid),
            "kind": kind,
            "license": "CC0",
            "author": ", ".join(info.get("authors", {}).keys()) or "Poly Haven",
            "tags": info.get("tags", [])[:8],
            "url": f"https://polyhaven.com/a/{aid}",
        })
    return out


def download_polyhaven(asset_id: str, dest_dir: Path, kind: str = "model", res: str = "2k") -> tuple[Path, dict]:
    info = json.loads(http_get(f"{POLYHAVEN_API}/info/{asset_id}"))
    files = json.loads(http_get(f"{POLYHAVEN_API}/files/{asset_id}"))
    dest_dir.mkdir(parents=True, exist_ok=True)
    authors = ", ".join(info.get("authors", {}).keys()) or "Poly Haven"
    meta = {
        "source": "polyhaven",
        "author": authors,
        "license": "CC0",
        "source_url": f"https://polyhaven.com/a/{asset_id}",
        "tags": info.get("tags", []) + info.get("categories", []),
    }

    if kind == "hdri" or info.get("type") == 0:
        hdri_block = files.get("hdri", {})
        pick_res = res if res in hdri_block else next((r for r in ("2k", "1k", "4k") if r in hdri_block), next(iter(hdri_block)))
        fmt_block = hdri_block[pick_res]
        ext = "exr" if "exr" in fmt_block else "hdr"
        spec = fmt_block[ext]
        out_path = dest_dir / f"{asset_id}_{pick_res}.{ext}"
        out_path.write_bytes(http_get(spec["url"]))
        return out_path, meta

    # 3D Model: prefer gltf (with included textures) or blend
    gltf_block = files.get("gltf", {})
    if gltf_block:
        pick_res = res if res in gltf_block else next((r for r in ("2k", "1k", "4k") if r in gltf_block), next(iter(gltf_block)))
        spec = gltf_block[pick_res]["gltf"]
        sub = dest_dir / asset_id
        sub.mkdir(parents=True, exist_ok=True)
        main_name = Path(urlsplit(spec["url"]).path).name
        main_path = sub / main_name
        main_path.write_bytes(http_get(spec["url"]))
        for rel_inc, inc_spec in (spec.get("include") or {}).items():
            inc_path = sub / rel_inc
            inc_path.parent.mkdir(parents=True, exist_ok=True)
            inc_path.write_bytes(http_get(inc_spec["url"]))
        return main_path, meta

    blend_block = files.get("blend", {})
    if blend_block:
        pick_res = res if res in blend_block else next(iter(blend_block))
        spec = blend_block[pick_res]["blend"]
        sub = dest_dir / asset_id
        sub.mkdir(parents=True, exist_ok=True)
        main_path = sub / Path(urlsplit(spec["url"]).path).name
        main_path.write_bytes(http_get(spec["url"]))
        for rel_inc, inc_spec in (spec.get("include") or {}).items():
            inc_path = sub / rel_inc
            inc_path.parent.mkdir(parents=True, exist_ok=True)
            inc_path.write_bytes(http_get(inc_spec["url"]))
        return main_path, meta

    die(f"Poly Haven asset {asset_id!r} has neither gltf nor blend files")
    raise AssertionError


# ---------------- NASA 3D Resources (Public Domain) ----------------
def search_nasa(query: str, limit: int = 10) -> list[dict]:
    tree = json.loads(http_get(NASA_TREE_API)).get("tree", [])
    terms = [w for w in re.findall(r"[a-z0-9]+", query.lower()) if w]
    hits = []
    for item in tree:
        p = item.get("path", "")
        if not p.lower().endswith((".glb", ".gltf")):
            continue
        score = sum(1 for w in terms if w in p.lower())
        if not terms or score > 0:
            hits.append((score, p))
    hits.sort(key=lambda x: (-x[0], len(x[1])))
    return [
        {
            "source": "nasa",
            "id": p,
            "name": Path(p).stem,
            "kind": "model",
            "license": "Public Domain",
            "author": "NASA",
            "tags": [w.lower() for w in Path(p).parts[:-1]],
            "url": f"https://github.com/nasa/NASA-3D-Resources/blob/master/{p}",
        }
        for _, p in hits[:limit]
    ]


def download_nasa(repo_path: str, dest_dir: Path) -> tuple[Path, dict]:
    dest_dir.mkdir(parents=True, exist_ok=True)
    raw_url = NASA_RAW + repo_path.lstrip("/")
    out_path = dest_dir / Path(repo_path).name
    out_path.write_bytes(http_get(raw_url))
    return out_path, {
        "source": "nasa",
        "author": "NASA",
        "license": "Public Domain",
        "source_url": f"https://github.com/nasa/NASA-3D-Resources/blob/master/{repo_path.lstrip('/')}",
        "tags": ["nasa", "space"],
    }


# ---------------- Sketchfab (Strict CC0 / CC BY only) ----------------
def _sketchfab_headers() -> dict:
    tok = env_key("SKETCHFAB_TOKEN")
    if not tok:
        die("SKETCHFAB_TOKEN is not set in .env (not needed for polyhaven or nasa)")
    return {"Authorization": f"Token {tok}"}


def search_sketchfab(query: str, limit: int = 10) -> list[dict]:
    data = json.loads(
        http_get(
            f"{SKETCHFAB_API}/search",
            {"type": "models", "q": query, "downloadable": "true", "count": min(24, limit * 2)},
        )
    )
    out = []
    for m in data.get("results", []):
        slug = (m.get("license") or {}).get("slug", "").lower()
        if slug not in SKETCHFAB_ALLOWED:
            continue
        out.append({
            "source": "sketchfab",
            "id": m["uid"],
            "name": m.get("name", m["uid"]),
            "kind": "model",
            "license": SKETCHFAB_ALLOWED[slug],
            "author": (m.get("user") or {}).get("displayName", "Sketchfab author"),
            "tags": [t.get("name", "") for t in m.get("tags", [])[:8]],
            "url": m.get("viewerUrl", f"https://sketchfab.com/3d-models/{m['uid']}"),
        })
        if len(out) >= limit:
            break
    return out


def download_sketchfab(uid: str, dest_dir: Path) -> tuple[Path, dict]:
    hdr = _sketchfab_headers()
    info = json.loads(http_get(f"{SKETCHFAB_API}/models/{uid}", headers=hdr))
    slug = (info.get("license") or {}).get("slug", "").lower()
    if slug not in SKETCHFAB_ALLOWED:
        die(f"Sketchfab model {uid} licence {slug!r} is NOT commercial-safe CC0/CC-BY; refused")
    dl = json.loads(http_get(f"{SKETCHFAB_API}/models/{uid}/download", headers=hdr))
    pick = dl.get("glb") or dl.get("gltf")
    if not pick or not pick.get("url"):
        die(f"Sketchfab model {uid} has no glb/gltf download")
    raw = http_get(pick["url"], allow_sketchfab_cdn=True)
    sub = dest_dir / uid
    sub.mkdir(parents=True, exist_ok=True)
    if raw[:2] == b"PK":
        with zipfile.ZipFile(io.BytesIO(raw)) as zf:
            for member in zf.infolist():
                if ".." in Path(member.filename).parts or Path(member.filename).is_absolute():
                    die("unsafe path in archive")
            zf.extractall(sub)
        main = next((p for ext in ("*.glb", "*.gltf") for p in sub.rglob(ext)), None)
        if not main:
            die("downloaded Sketchfab zip contained no .glb/.gltf")
    else:
        main = sub / f"{uid}.glb"
        main.write_bytes(raw)
    return main, {
        "source": "sketchfab",
        "author": (info.get("user") or {}).get("displayName", "Sketchfab author"),
        "license": SKETCHFAB_ALLOWED[slug],
        "source_url": info.get("viewerUrl", f"https://sketchfab.com/3d-models/{uid}"),
        "tags": [t.get("name", "") for t in info.get("tags", [])[:8]],
    }


# ---------------- Film credit integration (mirrors fetch_archival_media.py) ----------------
def film_folder(slug: str, film: str | None = None) -> Path:
    d = ROOT / film if film else ROOT / "night1" / slug
    if "afterhourslore" in re.sub(r"\W|_", "", d.resolve().as_posix().lower()):
        die("only for StrataCurious films")
    if not d.is_dir():
        die(f"no film folder {d}")
    return d


def used_3d(slug: str, film: str | None = None) -> dict:
    d = film_folder(slug, film)
    p = d / "assets_3d.json"
    return json.loads(p.read_text(encoding="utf8")) if p.exists() else {}


def problems(slug: str, film: str | None = None) -> list[str]:
    """Check 3D asset licences for a film before release (returns list of blocking issues)."""
    bad = []
    for name, e in used_3d(slug, film).items():
        lic = str(e.get("license") or "").strip()
        if not FREE_LICENSES.fullmatch(lic):
            bad.append(f"3D asset {name!r}: licence {lic!r} is not allowed")
        elif e.get("needs_credit") and not (e.get("author") and e.get("source_url")):
            bad.append(f"3D asset {name!r}: CC-BY asset is missing author or source_url")
    return bad


def with_credits(slug: str, text: str, film: str | None = None) -> str:
    """Append required CC-BY 3D model credits to YouTube description (before trailing hashtags)."""
    lines = [
        e["attribution_text"]
        for e in used_3d(slug, film).values()
        if e.get("needs_credit") and e.get("source_url") and e["source_url"] not in text
    ]
    if not lines:
        return text
    m = re.search(r"\n\s*(?:#\w+\s*)+$", text)
    head, tags = (text[: m.start()], text[m.start() :].strip()) if m else (text, "")
    return "\n\n".join(x for x in (head.rstrip(), "3D models:\n" + "\n".join(lines), tags) if x)


# ---------------- Preview contact sheet via Blender ----------------
def render_preview(name_or_path: str, blender_bin: str | None = None):
    exe = blender_bin or shutil.which("blender") or os.environ.get("BLENDER_BIN")
    if not exe:
        die("Blender executable not found on PATH; pass --blender /path/to/blender")
    out_dir = ROOT / "out" / "staging" / "3d_preview"
    out_dir.mkdir(parents=True, exist_ok=True)
    slug = sanitize_name(Path(name_or_path).stem)
    script = f"""
import sys, os
sys.path.insert(0, r"{(ROOT / 'templates/blender').as_posix()}")
from kit import *
from assets import load
sc, coll = setup("EEVEE", samples=16, size=(720, 720))
ob = load({name_or_path!r}, height=2.0, at=(0, 0, 0), coll=coll)
softbox(sc, (4, -5, 5), (0, 0, 1), 4.0, 600)
softbox(sc, (-4, -3, 3), (0, 0, 1), 4.0, 250)
w, l, h = ob.size
r = max(w, l, h, 1.0) * 1.9
views = [("front", (0, -r, h * 0.55)), ("three_quarter", (r * 0.72, -r * 0.72, h * 0.75)), ("side", (r, 0, h * 0.55))]
for label, loc in views:
    cam = camera(sc, loc, (0, 0, h * 0.5), fov=40)
    sc.render.filepath = r"{out_dir.as_posix()}/{slug}_" + label + ".png"
    bpy.ops.render.render(write_still=True)
print("PREVIEW_SIZE", ob.size)
"""
    with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf8") as tf:
        tf.write(script)
        tf_path = tf.name
    try:
        r = subprocess.run([exe, "-b", "--factory-startup", "--python-exit-code", "1", "-P", tf_path], check=False)
        if r.returncode:
            die(f"Blender preview failed (exit {r.returncode})")
    finally:
        Path(tf_path).unlink(missing_ok=True)
    print(f"Previews written to {(out_dir.relative_to(ROOT)).as_posix()}/{slug}_*.png")


STARTER_HDRIS = [
    ("clear_sky", "kloppenheim_06_puresky"),
    ("overcast_sky", "kloofendal_overcast_puresky"),
    ("sunset_sky", "belfast_sunset_puresky"),
    ("night_sky", "rogland_clear_night"),
    ("studio_soft", "studio_small_09"),
]


# ---------------- CLI ----------------
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    pb = sub.add_parser("bootstrap", help="download 5 starter CC0 Poly Haven HDRIs into assets/blender/hdris/ and register them")
    pb.add_argument("--res", default="2k", help="Poly Haven resolution (1k, 2k, 4k)")

    ps = sub.add_parser("search", help="search commercial-safe 3D assets or HDRIs")
    ps.add_argument("query")
    ps.add_argument("--source", choices=("polyhaven", "nasa", "sketchfab"), default="polyhaven")
    ps.add_argument("--kind", choices=("model", "hdri"), default="model")
    ps.add_argument("--limit", type=int, default=10)

    pd = sub.add_parser("download", help="download a verified 3D asset or HDRI and register it")
    pd.add_argument("asset_id")
    pd.add_argument("--source", choices=("polyhaven", "nasa", "sketchfab"), required=True)
    pd.add_argument("--kind", choices=("model", "hdri"), default="model")
    pd.add_argument("--res", default="2k", help="Poly Haven resolution (1k, 2k, 4k)")
    pd.add_argument("--name", help="short manifest name (default: sanitized asset_id)")
    pd.add_argument("--category", choices=CATEGORIES, help="library folder (default: hdri or prop)")
    pd.add_argument("--slug", help="if set, store as a one-off film asset under out/assets/3d/SLUG/")
    pd.add_argument("--height", type=float)
    pd.add_argument("--length", type=float)
    pd.add_argument("--width", type=float)
    pd.add_argument("--forward", default="+Y")

    pr = sub.add_parser("register", help="register a local asset (e.g., Mixamo character or .fbx animation) in manifest.json")
    pr.add_argument("path")
    pr.add_argument("--name", required=True)
    pr.add_argument("--category", choices=CATEGORIES, required=True)
    pr.add_argument("--license", required=True)
    pr.add_argument("--author", default="Adobe Mixamo")
    pr.add_argument("--source", default="local")
    pr.add_argument("--url", default="")
    pr.add_argument("--tags", default="")
    pr.add_argument("--height", type=float)
    pr.add_argument("--length", type=float)
    pr.add_argument("--width", type=float)
    pr.add_argument("--forward", default="+Y")
    pr.add_argument("--fps", type=float)

    pl = sub.add_parser("list", help="list registered assets in assets/blender/manifest.json")
    pl.add_argument("--category", choices=CATEGORIES)

    pp = sub.add_parser("preview", help="render front/3-4/side Blender preview stills of an asset")
    pp.add_argument("target")
    pp.add_argument("--blender")

    pc = sub.add_parser("credits", help="print required 3D asset credits and licence problems for a film")
    pc.add_argument("--slug", required=True)
    pc.add_argument("--film")

    a = p.parse_args()

    if a.cmd == "bootstrap":
        dest = ASSETS_DIR / "hdris"
        for short_name, ph_id in STARTER_HDRIS:
            path, meta = download_polyhaven(ph_id, dest, kind="hdri", res=a.res)
            rel = path.resolve().relative_to(ROOT.resolve()).as_posix()
            update_manifest_entry(short_name, rel, "hdri", meta["source"], meta["author"], meta["license"], meta["source_url"], tags=meta.get("tags"))
            print(f"  OK  {short_name:14s} -> {rel} ({meta['license']})")

    elif a.cmd == "search":
        if a.source == "polyhaven":
            hits = search_polyhaven(a.query, a.kind, a.limit)
        elif a.source == "nasa":
            hits = search_nasa(a.query, a.limit)
        else:
            hits = search_sketchfab(a.query, a.limit)
        for h in hits:
            print(f"  [{h['source']:9s}] {h['id']:38s} | {h['license']:13s} | {h['name']} ({h['author']})")
        if not hits:
            print("No matching commercial-safe assets found.")

    elif a.cmd == "download":
        cat = a.category or ("hdri" if a.kind == "hdri" else "prop")
        folder_map = {"character": "characters", "animation": "animations", "prop": "props", "hdri": "hdris"}
        dest = (OUT_3D / a.slug) if a.slug else (ASSETS_DIR / folder_map[cat])
        if a.source == "polyhaven":
            path, meta = download_polyhaven(a.asset_id, dest, a.kind, a.res)
        elif a.source == "nasa":
            path, meta = download_nasa(a.asset_id, dest)
        else:
            path, meta = download_sketchfab(a.asset_id, dest)
        name = sanitize_name(a.name or Path(a.asset_id).stem)
        rel = path.resolve().relative_to(ROOT.resolve()).as_posix()
        if not a.slug:
            entry = update_manifest_entry(
                name, rel, cat, meta["source"], meta["author"], meta["license"], meta["source_url"],
                tags=meta.get("tags"), height=a.height, length=a.length, width=a.width, forward=a.forward,
            )
            print(f"Downloaded & registered {name!r} -> {rel} ({entry['license']})")
        else:
            book = dest / "credits.json"
            have = json.loads(book.read_text(encoding="utf8")) if book.exists() else {}
            have[name] = {**meta, "name": name, "path": rel, "forward_axis": a.forward.upper()}
            book.write_text(json.dumps(have, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
            print(f"Downloaded one-off asset {name!r} -> {rel} ({meta['license']})")

    elif a.cmd == "register":
        src_path = Path(a.path)
        if not src_path.is_absolute():
            src_path = ROOT / src_path
        if not src_path.exists():
            die(f"file does not exist: {src_path}")
        rel = src_path.resolve().relative_to(ROOT.resolve()).as_posix()
        entry = update_manifest_entry(
            sanitize_name(a.name), rel, a.category, a.source, a.author, a.license, a.url,
            tags=[t.strip() for t in a.tags.split(",") if t.strip()],
            height=a.height, length=a.length, width=a.width, forward=a.forward, fps=a.fps,
        )
        print(f"Registered {sanitize_name(a.name)!r} -> {rel} ({entry['license']})")

    elif a.cmd == "list":
        m = load_manifest().get("assets", {})
        for name, e in sorted(m.items()):
            if a.category and e.get("category") != a.category:
                continue
            exists = "OK" if (ROOT / e["path"]).exists() else "MISSING"
            print(f"  {name:24s} | {e.get('category', ''):9s} | {e.get('license', ''):18s} | {exists:7s} | {e['path']}")
        if not m:
            print("No assets registered yet in assets/blender/manifest.json.")

    elif a.cmd == "preview":
        render_preview(a.target, a.blender)

    elif a.cmd == "credits":
        rows = used_3d(a.slug, a.film)
        req = [e["attribution_text"] for e in rows.values() if e.get("needs_credit")]
        print("\n".join(req) or "no CC-BY 3D model credits needed")
        for b in problems(a.slug, a.film):
            print("PROBLEM:", b)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8")
    main()
