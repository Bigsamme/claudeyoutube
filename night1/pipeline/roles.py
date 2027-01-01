"""Who says which paragraph of a film's script.txt, and whether that film may have more than one voice.

A paragraph is the narrator's unless it starts with a tag:
  [voice_role: quote witness] “The sky split in two.”
  [voice_role: secondary pilot] From the cockpit, the same minute looked very different.
The name after the role is an entry of "cast" in video.json (it can be left out when there is only one):
  "cast": {"witness": {"voice": "ElevenLabs voice id", "who": "S. SEMENOV, EYEWITNESS", "source": "https://the page that has these words"}}
  "secondary" also needs "shift": what this point of view adds that the narrator cannot say.

quote      real words, exactly as the source prints them, in quotation marks: witnesses, scientists, mission logs
secondary  another point of view on the same event, never a chat with the narrator
Shorts (9:16)      one voice. The only exception: a quote that opens the film as its hook.
Long films (16:9)  quotes and changes of point of view, apart from each other and short. Never co-host banter.
A film is long when video.json says "format": "long", or when its film.tsx is 1920 wide.

  python night1/pipeline/roles.py SLUG     who says what, or why it is not allowed"""
import json, re, sys
from pathlib import Path

import niches

ROLES = ("narrator", "quote", "secondary")
TAG = re.compile(r"\s*\[\s*voice_role\s*[:=]\s*([a-z]+)(?:[\s,]+([a-z]{3,12}))?\s*\]\s*", re.I)
QUOTED = re.compile(r"""^[“"«](?=\S)[^“”"«»]+[”"»]$""", re.S)
CHAT = r"\b(yeah|yep|wow|whoa|haha|exactly|totally|no way|great (question|point)|good (question|point)|you know what|tell (me|us)|thanks|hey|hold on|so true|i mean|right\?|really\?|what do you (think|mean)|let's)(?!\w)"
SHORT = {"turn": 25}                                            # words in the opening quote, at most
LONG = {"turn": 60, "share": 0.25, "voices": 4, "apart": 30}    # words in one turn, share of the script, other voices, narrator words between two turns


def stop(m): raise SystemExit(f"STOPPED: {m}")


def parse(text):
    """[(role, name or None, paragraph without its tag)] in script order"""
    out = []
    for p in filter(None, (p.strip() for p in re.split(r"\n\s*\n", niches.TAG.sub("", text).strip()))):  # the tag of the niche test is never spoken
        m = TAG.match(p); role, name = (m[1].lower(), (m[2] or "").lower() or None) if m else ("narrator", None); p = p[m.end():] if m else p
        if role not in ROLES: stop(f"unknown voice_role {role!r}: use {', '.join(ROLES)}")
        if "voice_role" in p or p.startswith("["): stop(f"a tag stands alone at the start of its paragraph, like [voice_role: quote witness]: {p[:60]!r}")
        if not p: stop("a tag without words")
        out.append((role, name, p))
    return out


def is_long(folder, cfg):
    if cfg.get("format"):
        if cfg["format"] not in ("short", "long"): stop('"format" in video.json is "short" or "long"')
        return cfg["format"] == "long"
    film = Path(folder) / "src/film.tsx"
    return film.exists() and bool(re.search(r"width=\{1920\}", film.read_text(encoding="utf8")))


def load(folder):
    """(cast, [(speaker, paragraph)]) of night1/SLUG; stops when the voices break the rules above"""
    folder = Path(folder); cfg = json.loads((folder / "video.json").read_text(encoding="utf8")); cast = cfg.get("cast") or {}; parts = parse((folder / "script.txt").read_text(encoding="utf8")); long = is_long(folder, cfg); out = []
    for role, name, p in parts:
        if role == "narrator": out.append(("narrator", p)); continue
        name = name or (next(iter(cast)) if len(cast) == 1 else None)
        if name not in cast: stop(f"{role}: {name or 'no name'} is not in \"cast\" of video.json")
        if role == "quote" and not QUOTED.match(p): stop(f"{name}: a quote is one paragraph in quotation marks, word for word as the source prints it")
        if role == "secondary":
            if len(str(cast[name].get("shift", ""))) < 15: stop(f'{name}: a secondary voice needs "shift" in video.json, what its point of view adds')
            if m := re.search(CHAT, p, re.I): stop(f"{name}: {m[0]!r} sounds like co-host banter. A second voice shows another side, it never chats with the narrator")
        out.append((name, p))
    for name, c in cast.items():
        if not re.fullmatch(r"[a-z]{3,12}", name) or name == "narrator": stop(f"cast: {name!r} must be a short name in small letters")
        if name not in dict(out): stop(f"cast {name}: no paragraph of script.txt has the tag [voice_role: quote {name}]")
        if not re.fullmatch(r"[A-Za-z0-9]{20}", str(c.get("voice", ""))): stop(f"cast {name}: no ElevenLabs voice id")
        if not 3 <= len(str(c.get("who", ""))) <= 40: stop(f'cast {name}: "who" is the name shown on screen, 3 to 40 characters')
        if not str(c.get("source", "")).startswith("https://"): stop(f'cast {name}: "source" is the link to the page behind these words')
    n = [len(p.split()) for _, p in out]; other = [i for i, (by, _) in enumerate(out) if by != "narrator"]; most = (LONG if long else SHORT)["turn"]
    if "narrator" not in dict(out): stop("the narrator has nothing to say")
    if not long and (other not in ([], [0]) or (other and parts[0][0] != "quote")): stop("a Short has one voice, unless a quote is its opening hook: give the other lines to the narrator, or put the quote first")
    for i in other:
        if n[i] > most: stop(f"{out[i][0]}: {n[i]} words in one go, {most} at most")
    if long:
        if len(cast) > LONG["voices"]: stop(f"{len(cast)} other voices, {LONG['voices']} at most")
        if (share := sum(n[i] for i in other) / sum(n)) > LONG["share"]: stop(f"the other voices say {share:.0%} of the words, {LONG['share']:.0%} at most: the narrator leads")
        for a, b in zip(other, other[1:]):
            if (gap := sum(n[a + 1:b])) < LONG["apart"]: stop(f"only {gap} narrator words between {out[a][0]} and {out[b][0]}, {LONG['apart']} at least: voices that take turns sound like banter")
    return cast, out


if __name__ == "__main__":
    if len(sys.argv) != 2: sys.exit(__doc__)
    folder = Path(__file__).resolve().parents[1] / sys.argv[1]; cast, out = load(folder)
    print(f"{'long film' if is_long(folder, json.loads((folder / 'video.json').read_text(encoding='utf8'))) else 'Short'}, {len(cast) + 1} voice{'s' if cast else ''}")
    for by, p in out: print(f"  {by:12} {len(p.split()):>3} words  {p[:70]}")
