"""Does the storyboard keep people watching? Hints only (WARN), from what the channel's own retention curves and its best Short show. Called by continuity.py; it never stops a film.

What the numbers of 27 to 30 December 2026 say (small samples: a direction, not a law):
- Nearly all viewers who leave do so in the first 10 to 15% of a Short, after that the line is almost flat. So the first seconds need the most new pictures.
- The Blast That Left No Crater (over 12,000 views in 31 hours, four times the next one) shows something new every 2.6 s and ends on the very thing it opened with.
- In all four films with a curve the steepest early loss stands on a line that only gives a name, a date or a place: "This is Mponeng, in South Africa", "It's called the Darvaza crater", "August twenty-seventh, 1883" (12 to 20 points in 2 to 3 s; part of it is the normal loss of the first seconds).
- A leftover line after the answer loses 12 to 24 points: "And it's still active", "And nobody knows for sure who opened it". End on the answer.
Fresh numbers: python night1/pipeline/retention.py --pull"""
import re

FIRST, OPENING, TURN, SAME, LONG = 3.6, 3, 12.0, 6, 70.0  # seconds the first picture may stand; new pictures in the first 10 s; seconds without a turn; beats with the same camera; seconds of a Short
TURNS = re.compile(r"(^|[.?!]\s+)(but|so|instead|because|except|only|then|now|no,|not|until|suddenly|nobody|here's|and yet|yet|still)\b|\?", re.I)

PLATE = re.compile(r"^(this is (?!not\b|a simulation\b|how\b|why\b|what\b|where\b)[^.]*|it'?s called|its name is|it'?s about [\w -]+ (wide|deep|long|tall|high)|(january|february|march|april|may|june|july|august|september|october|november|december)\b[^.]{0,40}\.?$|in (nineteen|eighteen|seventeen|twenty|1\d|20)[\w -]*\.?$|an? [\w ]+ called )", re.I)  # a name, size, date or place and nothing else
EXTRA = re.compile(r"^(and (it'?s|he'?s|she'?s|they'?re|nobody|no one|that'?s|to this day)|to this day|today,? it'?s|so next time|and that'?s (how|why)|which (means|proves|shows) that)\b", re.I)
REACTION = re.compile(r"\b(would you|could you|you'?d think|most people|guess|imagine|what happens if|how (much|far|long|deep|high|many)|right\?|wouldn'?t you)\b|\?", re.I)


def said(b):
    """[(second, sentence)]"""
    out, cur, t0 = [], [], 0
    for x in b["beats"]:
        w = x["say"].split(); n = len(w)
        for i, q in enumerate(w):
            if not cur: t0 = (x["from"] + (x["to"] - x["from"]) * i / max(1, n)) / b["fps"]
            cur.append(q)
            if q.rstrip("\"”'").endswith((".", "?", "!")): out.append((t0, " ".join(cur))); cur = []
    return out + ([(t0, " ".join(cur))] if cur else [])


def lines_that_lose(S, warn=15):
    """Sentences that lose viewers or leave them passive. S: [(second, sentence)]"""
    clock = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
    out = [f"at {clock(t)} a line that only gives a name, size, date or place: \"{s[:60]}\". Such lines lost the most viewers in every film so far: put the name into a sentence in which something happens" for t, s in S if t < warn and PLATE.match(s)]
    if len(S) > 1 and EXTRA.match(S[-1][1]): out.append(f"the last line looks like an extra or museum-plaque wrap-up after the answer: \"{S[-1][1][:60]}\". Lines like it lost 8 to 23 points: end on the twist")
    if len(S) > 3 and not any(REACTION.search(s) for t, s in S if t >= 8.0):
        out.append("no viewer-facing intuition check or choice after 0:08: add one natural wrong-guess challenge or visceral 'would you?' beat so viewers react (like/comment/share) instead of watching passively")
    return out


def pace(b):
    """beats in every 10 seconds"""
    return len(b["beats"]) / b["total"] * b["fps"] * 10


def loops(b):
    """the last beat ends on the thing the first one started on"""
    return bool(b["beats"]) and b["beats"][-1]["continuity"]["exit_anchor"] is not None and b["beats"][-1]["continuity"]["exit_anchor"] == b["beats"][0]["continuity"]["entry_anchor"]


def hints(b):
    B, fps, out = b["beats"], b["fps"], []; tall = b["size"][1] > b["size"][0]
    if not b["declared"] or not tall or len(B) < 4: return out  # long films and old storyboards have their own rhythm
    clock = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"; end = b["total"] / fps
    if B[0]["duration_s"] > FIRST: out.append(f"the first picture stands for {B[0]['duration_s']:.1f} s: most viewers who leave go right here. Bring the second beat within {FIRST:g} s (Blast: 2.7)")
    if (n := sum(x["from"] < 10 * fps for x in B)) < OPENING: out.append(f"only {n} beats in the first 10 s (Blast has 4): give the opening more to look at")
    turns = sorted({0.0, end, *(q["from"] / fps for q in b["sequences"][1:]), *(x["from"] / fps for x in B if x["text"]["layer"] == "label" or TURNS.search(x["say"]))})
    for s, e in zip(turns, turns[1:]):
        if e - s > TURN: out.append(f"nothing turns from {clock(s)} to {clock(e)}: no new act, no label, no but, so or question. Break it with a surprise or cut it")
    out += lines_that_lose(said(b))
    i = 0
    while i < len(B):
        j = i
        while j + 1 < len(B) and B[j + 1]["continuity"]["camera_axis"] == B[i]["continuity"]["camera_axis"]: j += 1
        if j - i + 1 >= SAME: out.append(f"{j - i + 1} beats in a row with the same camera ({B[i]['continuity']['camera_axis']}) from {B[i]['id']} to {B[j]['id']}: turn it once (pull back, pan or orbit)")
        i = j + 1
    if not loops(b): out.append(f"the film ends on {B[-1]['continuity']['exit_anchor']}, but it opened on {B[0]['continuity']['entry_anchor']}: end on the same thing and the Short runs into itself without a seam")
    if end > LONG: out.append(f"{end:.0f} s is over {LONG:.0f} s (target 35–45 s short or 55–68 s usual; longer Shorts like 94 s Sunken Ship lost completion %): what could go?")
    ways = {q["scene"]: q.get("method") for q in b["sequences"]}
    if any(ways.values()):
        if bare := [k for k, v in ways.items() if not v]: out.append(f"no way of making it named for {', '.join(bare)} (python night1/pipeline/methods.py)")
        used = {}; [used.__setitem__(q["method"], used.get(q["method"], 0) + q["to"] - q["from"]) for q in b["sequences"] if q.get("method")]
        for m, n in used.items():
            if n / b["total"] > .7: out.append(f"{n / b['total']:.0%} of the film is {m}: a second way of showing it wakes people up (python night1/pipeline/methods.py {b['film']})")
        if len(used) > 5: out.append(f"{len(used)} different ways in one Short: it starts to feel like a clip show, keep the best four")
        if used.get("map_dive") and sum(q.get("method") == "map_dive" for q in b["sequences"]) > 2: out.append("more than two map dives: keep the first, and one at the end if the film loops")
    return out
