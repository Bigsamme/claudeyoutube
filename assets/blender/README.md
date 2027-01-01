# StrataCurious Blender 3D Asset Library

Curated, commercial-safe 3D models, rigged Mixamo characters, motion clips, and CC0 HDRI skies loaded by `templates/blender/assets.py`.

## Folders
- `characters/` — 1–3 cohesive rigged base characters (`.fbx` or `.glb`, e.g. from Adobe Mixamo).
- `animations/` — Reusable Mixamo motion-capture clips (`.fbx`: `idle`, `walk`, `run`, `look_up`, `duck`, `swim`, `reach`, `climb`, `sit`).
- `props/` — Reusable CC0 / Public Domain / CC-BY vehicles, ships, buildings, rocks, foliage (`.glb`, `.gltf`, `.blend`).
- `hdris/` — CC0 Poly Haven HDRI skies (`.exr`, `.hdr`) for realistic lighting under AgX.
- `manifest.json` — Tracked index of asset names, real-world metric dimensions, forward axes, licences, and attribution lines.

Heavy binary assets (`.glb`, `.gltf`, `.fbx`, `.exr`, `.hdr`, `.bin`, textures) inside these subfolders are gitignored; `manifest.json`, `strata_lookdev_base.blend`, and `strata_lookdev_base.json` stay tracked.

## Quick Commands

```bash
# One-command starter HDRI kit (5 CC0 Poly Haven skies: clear, overcast, sunset, night, studio)
python scripts/fetch_3d_asset.py bootstrap

# Search and download CC0 Poly Haven HDRIs or 3D models
python scripts/fetch_3d_asset.py search "overcast sea" --source polyhaven --kind hdri
python scripts/fetch_3d_asset.py download kloppenheim_06_puresky --source polyhaven --kind hdri --name clear_sky --res 2k

python scripts/fetch_3d_asset.py search "rock" --source polyhaven --kind model
python scripts/fetch_3d_asset.py download <id> --source polyhaven --kind model --name boulder --height 1.5

# Search Public Domain NASA 3D spacecraft / asteroids
python scripts/fetch_3d_asset.py search "apollo" --source nasa

# Register a Mixamo character + motion clip you downloaded once
python scripts/fetch_3d_asset.py register assets/blender/characters/explorer.fbx --name human_explorer --category character --license "Mixamo Royalty-Free" --author "Adobe Mixamo" --height 1.78
python scripts/fetch_3d_asset.py register assets/blender/animations/look_up.fbx --name look_up --category animation --license "Mixamo Royalty-Free" --author "Adobe Mixamo" --fps 30

# List registered assets
python scripts/fetch_3d_asset.py list
```

## Using in a Scene Script

```python
from kit import *
from assets import load, play, hdri, write_credits

hdri(sc, "clear_sky", strength=1.0, yaw=35)
person = load("human_explorer", height=1.78, at=(0, 0, 0), style="stylized_strata", coll=sc.collection)
play(person, "look_up", start=0, speed=0.9, loop=True)
write_credits("night1/SLUG")
```
