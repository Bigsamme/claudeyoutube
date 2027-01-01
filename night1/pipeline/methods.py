"""Ways to make a picture, and which one suits which moment. Used by continuity.py (the seventh field of a ## line in beats.txt) and by engage.py.

  python night1/pipeline/methods.py               the list: what each is for, when not to take it, how to build it
  python night1/pipeline/methods.py SLUG          reads night1/SLUG/script.txt and suggests one or two ways for every sentence, plus a mix for the whole film
  python night1/pipeline/methods.py NAME          everything about one of them

It suggests from words, so it is a start and not a verdict: the picture that makes the sentence impossible to look away from wins. One way per act, two to four different ones in a Short."""
import re, sys
from pathlib import Path

# name: (media_mode, what it is, take it when, not when, how, words that call for it)
METHODS = {
    "scene_3d": ("blender_3d", "a built scene in Blender", "the event itself, the hook, anything nobody filmed", "a map or a measuring task: slow to build", "templates/blender/rig.py (Act, Hold), sets in templates/blender/sets/; example night1/example/blender/evidence.py",
                 r"explod|erupt|crash|collaps|burst|storm|attack|jump|fall(s|ing)?\b|fell\b|ran\b|swam|climb|fire|burn"),
    "real_terrain": ("blender_3d", "the real relief of the real place with its satellite picture", "canyons, volcanoes, slides, craters, coasts, routes over mountains", "flat land, open sea, indoors, anything smaller than about 1 km", "python scripts/fetch_map.py LAT LON --slug S --as N --terrain 16, then templates/blender/terrain.py; example night1/methods/blender/land.py",
                     r"mountain|valley|canyon|cliff|volcano|crater|ridge|slope|glacier|landslide|island|coast|desert|peak|summit|fjord"),
    "map_dive": ("continuous_camera_rig", "one fall from the whole globe to the true spot", "where is this, how far, how big an area; a jaw-dropping way in or out", "a place that does not matter to the story; more than once in a film", "python scripts/fetch_map.py LAT LON --slug S --as N, then MapDive in templates/remotion/MapDive.tsx",
                 r"\bmiles? (away|from|across|wide)|kilomet(er|re)s? (away|across|wide)|\b(in|off|near|over|across|between) (the )?(north|south|east|west|[A-Z][a-z]{3,})|country|border|continent|ocean|around the (world|globe|earth)|as big as|the size of"),
    "cutaway": ("continuous_camera_rig", "a drawn world cut open, one camera", "what is inside or under it, step by step; anything hidden", "the emotional peak: a scene is stronger", "Rig and Layer (templates/remotion/Rig.tsx), drawings in templates/remotion/shorts/ and ocean/; examples night1/jascon, night1/everest",
                r"inside|under(neath|ground)?\b|below|beneath|deep|layer|pipe|tunnel|shaft|hull|cabin|room|because|works?\b|pressure|heat"),
    "simulation": ("continuous_camera_rig", "water, lava or grains that really flow, computed", "a flood, a drain, a dam, a wave in a lake, lava, a rock fall, salt or sand that caves in", "air and gas, single objects; to prove a number", "night1/pipeline/sim.mjs and Fluid (templates/remotion/Fluid.tsx); example night1/methods/sims/drain.json",
                   r"water|flood|drain|pour|spill|leak|wave|lava|magma|mud|sand|avalanche|rock ?fall|dam\b|swallow|sink ?hole|whirlpool|flow"),
    "versus": ("continuous_camera_rig", "the wrong guess and the truth in one picture, an edge sweeps from one to the other", "everybody expects A, the evidence shows B; before and after", "two things that differ only in a number: use line_up", "Versus (templates/remotion/Versus.tsx) round two versions of the same world in one Rig",
               r"expect|should have|you'd think|thought|supposed|instead|but (there|it|they)|wrong|before|after|used to|no crater|looks like|actually|in fact|turns? out"),
    "line_up": ("continuous_camera_rig", "known things in a row at true size, the camera pulls back until the subject dwarfs them", "how tall, long or big, in one second", "areas (use map_dive with a Footprint) and depths (Ruler)", "lineup and Lineup (templates/remotion/Lineup.tsx): person, car, bus, house, whale, airliner, ship, Statue of Liberty, Eiffel, Empire State, Burj, or your own",
                r"taller|bigger|larger|longer|higher|as (tall|high|big|long|heavy)|feet|foot|met(er|re)s?\b|stor(y|ey|ies)|building|tower|size|times"),
    "real_picture": ("archival_plate", "one real photo or clip as proof", "right after the reconstruction: it really happened", "no true, clear, free one exists", "scripts/fetch_archival_media.py and Evidence (templates/remotion/Evidence.tsx)",
                     r"real|photo|picture|filmed|camera|proof|still (there|stands)|today|you can (see|visit)|seen"),
    "photo_board": ("archival_plate", "several real pictures as prints on a desk, one camera from print to print", "three to six real pictures that belong together: people, before and after, evidence", "one picture only; pictures that show nearly the same", "boardWorld and PhotoBoard (templates/remotion/PhotoBoard.tsx)",
                    r"evidence|clue|scientists?|expedition|they (looked|searched|found)|years later|witness|crew|photos|records|mystery|solved"),
    "first_person": ("remotion_overlay", "you are there: shaking view, torch, foggy mask, frost, rising water over any shot", "survival, darkness, narrow places, the moment of danger", "explanations and numbers; longer than about 10 s", "Handheld, Torch and Visor (templates/remotion/Pov.tsx) round a Plate or Rig",
                     r"dark|alone|trapped|breath|cold|froze|freez|crawl|heard|torch|flashlight|lamp|survive|alive|air\b|oxygen|swim|dive|you\b"),
    "instrument": ("continuous_camera_rig", "what the needles and screens showed", "nobody saw it: a quake, a sound, something under water, a signal from far away", "when the thing itself can be shown", "Seismograph, quake and Sonar (templates/remotion/Instruments.tsx), charts in Charts.tsx",
                   r"earthquake|quake|magnitude|seism|sonar|radar|signal|recorded|heard|sound|instruments?|needle|detected|pressure wave|decibel"),
}
by_name = METHODS.get


def suggest(sentence, k=2):
    """[(name, the words that called for it)], best first"""
    out = []
    for name, m in METHODS.items():
        hits = list(dict.fromkeys(h.group(0).lower() for h in re.finditer(m[5], sentence, 0 if name == "map_dive" else re.I)))
        if hits: out.append((len(hits) + (.5 if name in ("versus", "simulation", "instrument", "real_picture") else 0), name, hits))
    return [(n, h) for _, n, h in sorted(out, key=lambda x: -x[0])[:k]]


def film(slug):
    d = Path(__file__).resolve().parents[1] / slug / "script.txt"
    if not d.exists(): sys.exit(f"STOPPED: night1/{slug}/script.txt is missing")
    text = re.sub(r"\[[^\]]*\]", " ", d.read_text(encoding="utf8")); lines = [s for s in re.split(r"(?<=[.?!])[\"”]?\s+", " ".join(text.split())) if s]; votes = {}
    for i, s in enumerate(lines):
        got = suggest(s); print(f"{i + 1:>3}  {s[:86]:88}" + ("; ".join(f"{n} ({', '.join(h[:3])})" for n, h in got) or "stay in the act that is running"))
        for r, (n, _) in enumerate(got): votes[n] = votes.get(n, 0) + (1 if r == 0 else .4)
    top = sorted(votes, key=lambda n: -votes[n]); media = set(); mix = []
    for n in top:  # the strongest ones, but not three of the same kind
        if len(mix) < 4 and sum(METHODS[m][0] == METHODS[n][0] for m in mix) < 2: mix.append(n)
    print("\nA mix for this film: " + ", ".join(mix) + "\nPut the name at the end of each act's ## line in beats.txt. Open with the one that shows the impossible thing itself; never open on a chart or a photo that needs explaining.")


def show(name):
    m = METHODS[name]; print(f"{name}  ({m[0]})\n  what:     {m[1]}\n  take it:  {m[2]}\n  not:      {m[3]}\n  how:      {m[4]}\n")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); a = sys.argv[1:]
    if not a: print(__doc__.split("\n\n")[0] + "\n"); [show(n) for n in METHODS]
    elif a[0] in METHODS: show(a[0])
    elif len(a) == 1 and not a[0].startswith("-"): film(a[0])
    else: sys.exit(__doc__)
