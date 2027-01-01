"""StrataCurious: rewrite a script in three passes and compare it with the old one. Nothing here renders, speaks, uploads or goes online.

  python scripts/story_ab_eval.py prompt SLUG outline|draft|polish|critique   the brief for one pass, with everything the passes before it wrote
  python scripts/story_ab_eval.py check SLUG       are all passes there, do the facts, the beats and the handoffs hold?
  python scripts/story_ab_eval.py run [SLUG ...]   score old and new, write comparison_SLUG.md and summary.json
  python scripts/story_ab_eval.py calibrate        does the score agree with what real viewers did? (the channel's own retention curves)
  python scripts/story_ab_eval.py selftest

The writing is done by the Claude session that runs this, as in night1/AUTO.md: `prompt` prints the brief, the session saves the answer. No key, no cost outside the Claude plan.
Everything lives in out/staging/story_eval/. One folder for each topic:
  topic.json     {"title", "old": "path of the old script", "why", "claims": [{"id", "says", "match": regex, "status", "sources": [...]}], "slots": [{"kind", "where", "credits"}]}
                 status: supported, estimate or contested (both need "about", "most likely" and the like in the sentence), imprecise (say it differently: "better")
  outline.json   pass 1: the beats of the story, each with "because": what in the beat before makes this one happen
  draft.txt      pass 2: the first spoken version        beats.txt   pass 2: camera, entry_anchor > exit_anchor and the one text layer, in the format of night1/SLUG/beats.txt
  script.txt     pass 3: the version that is scored
  critique.json  {"by", "old": [...], "new": [...], "lost": [...], "failure_modes": [...], "pick": "new" or "old", "verdict"}

The score (0 to 100) is counted by rules, the same text always gets the same number: hook 25, momentum 25, continuity 20, cadence 15, facts 15.
8 points of continuity need declared anchors, which scripts from before 28 December 2026 never had. So there is a second number, `like_for_like`, without those points; a script only wins when both numbers agree."""
import argparse, json, re, statistics, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "out/staging/story_eval"
sys.path[:0] = [str(ROOT / "night1/pipeline"), str(ROOT / "scripts")]
import continuity, engage, hook_lab, roles  # noqa: E402

WPM, CLOSE = 185, 5                 # script words a minute; fewer points apart than this is a draw
PARTS = {"hook": 25, "momentum": 25, "continuity": 20, "cadence": 15, "facts": 15}
DECLARED = 8                        # points of continuity that need beats.txt with anchors
STEPS = ("hook", "stakes", "escalation", "scale", "payoff", "loop")
PASSES = ("outline", "draft", "polish", "critique")

LECTURE = re.compile(r"^(in \d{4}|in (the )?(nineteen|eighteen|year)|(january|february|march|april|may|june|july|august|september|october|november|december)\b|did you know|imagine|have you ever|welcome|today we|this is the (story|tale)|what if i told)", re.I)
CONTRA = re.compile(r"\b(but|no|not|never|nothing|nobody|without|instead|only|still|should(n't)?|can't|couldn't|wasn't|doesn't|didn't|impossible|hiding|alive|vanish\w*|wrong)\b", re.I)
LINK = re.compile(r"^(and )?(but|so|because|instead|until|then|that's why|which is why|only|except|now|yet|still|no[.,]|if|when|whenever|every time|without|to (find|get|reach)|by the time|after|nothing|nobody)\b", re.I)
CAUSE = re.compile(r"\b(because|so that|so \w+ that|which means|that's why|until|to find out|in order to|makes?|forces?|as a result)\b", re.I)
LISTY = re.compile(r"\b(number (one|two|three|four|five|\d)|(first|second|third|fourth|fifth) (surprise|reason|fact|thing)|firstly|secondly|also|another (fact|thing)|fun fact)\b", re.I)
HYPE = re.compile(r"\b(insane|crazy|mind-?blowing|shocking|unbelievable|incredibl[ey]|terrifying|horrifying|epic|jaw-?dropping|you won't believe|literally|absolutely|truly|stunning|nightmare|beyond imagination)\b", re.I)
FILLER = re.compile(r"\b(here's what|here is what|the (truth|thing|fact) is|you might have heard|as you (can|may)|it turns out|believe it or not|interestingly|of course|basically|actually|really|very|just (getting|imagine)|let's|in fact|sounds like a lot)\b", re.I)
HEDGE = re.compile(r"\b(about|around|roughly|nearly|almost|more than|over|at least|up to|most likely|probably|may|might|by one estimate|works out to|thought to|scientists think|reported(ly)?|as far as)\b", re.I)
NUMBER = re.compile(r"\d|\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|half|percent)\b", re.I)
STOP = set("a an the and or but so to of in on at by for from with into onto over under up down out off it its it's this that that's these those there here they them their he she his her him we you your you're i is are was were be been being has have had do does did not no as if then than when where what which who how why all just only one more most about very can could would will".split())
POINTS = re.compile(r"\b(it|its|it's|this|that|that's|these|those|they|them|their|he|she|his|her|him|there|inside|below|above|underneath)\b", re.I)


def stop(m): raise SystemExit(f"STOPPED: {m}")


def ours(p):
    """a path that may be read here: inside the project and not of the other channel"""
    p = Path(p).resolve()
    if not p.is_relative_to(ROOT): stop(f"{p} is outside the project")
    if re.search(r"afterhours|test_channel|night_?bus|secrets|\.env", p.relative_to(ROOT).as_posix(), re.I): stop(f"{p.name} is not StrataCurious material")
    return p


def save(name, text):
    f = (OUT / name).resolve()
    if not f.is_relative_to(OUT.resolve()): stop(f"{name}: this script only writes in out/staging/story_eval")
    f.parent.mkdir(parents=True, exist_ok=True); f.write_text(text, encoding="utf8", newline="\n"); return f.relative_to(ROOT).as_posix()


def spoken(text): return " ".join(p for _, _, p in roles.parse(text))
def sentences(text): return [s.strip() for s in re.split(r"(?<=[.?!])[\"”']?\s+", re.sub(r"\.\.\.", ",", text)) if s.strip()]
def count(s): return len(re.findall(r"[\w'’-]+", s))
def stem(w): w = w.lower().replace("’", "'"); w = re.sub(r"'s$", "", w); return re.sub(r"(ies)$", "y", w) if w.endswith("ies") else re.sub(r"(?<=\w{3})(ing|ed|es|s)$", "", w)
def things(s): return {stem(w) for w in re.findall(r"[A-Za-z'’-]+", s) if w.lower() not in STOP and len(w) > 2}
def ramp(x, bad, good): return max(0.0, min(1.0, (x - bad) / (good - bad)))


class Card:
    """points with their reasons"""
    def __init__(self): self.got = {k: 0.0 for k in PARTS}; self.why = {k: [] for k in PARTS}
    def add(self, part, share, of, what): self.got[part] += share * of; self.why[part].append(f"{share * of:.1f}/{of} {what}")


def timed(S):
    """[(second, sentence)] at the usual pace"""
    t, out = 0.0, []
    for s in S: out.append((t, s)); t += count(s) * 60 / WPM
    return out, t


def measure(text, board=None, claims=None):
    """board: the storyboard of continuity.py, or None for a script without one. claims: the ledger, or None (then the facts part only counts words)."""
    c, say = Card(), spoken(text); S = sentences(say); T, end = timed(S); first = S[0]; words = say.split(); bare = [re.sub(r"^[\"“]", "", s) for s in S]

    # hook: about the first three seconds (nine or ten words), then the first fifteen seconds
    n = count(first); early = " ".join(words[:12]); odd, far = hook_lab.odd(early), hook_lab.extreme(early)
    c.add("hook", 1 - ramp(n, 9, 18), 5, f"first sentence has {n} words")
    signs = [x for x in (odd and f"clash ({odd})", far and "extreme number", CONTRA.search(early) and f"contradiction (\"{CONTRA.search(early)[0]}\")", "?" in early and "question", re.search(hook_lab.SUPERLATIVE, early.lower()) and "superlative") if x]
    c.add("hook", min(1, len(signs) / 2), 9, "curiosity gap in the first 12 words: " + (", ".join(signs) or "none"))
    c.add("hook", 0 if LECTURE.match(bare[0]) else 1, 4, "opens like a lecture (date or definition)" if LECTURE.match(bare[0]) else "no lecture opening")
    plates = [s for t, s in T if t < 15 and (engage.PLATE.match(re.sub(r"[\"“]", "", s)) or LECTURE.match(s) and count(s) < 9)]
    c.add("hook", 1 - min(1, len(plates) / 2), 7, f"{len(plates)} name, date or size lines in the first 15 s" + (f": \"{plates[0][:50]}\"" if plates else ""))

    # momentum
    L = [i for i in range(1, len(S)) if LINK.match(S[i]) or CAUSE.search(S[i]) or S[i - 1].endswith("?")]; share = len(L) / max(1, len(S) - 1)
    c.add("momentum", ramp(share, .08, .38), 10, f"{share:.0%} of the sentences follow from the one before (but, so, because, until, an answer)")
    k = LISTY.findall(say); c.add("momentum", 1 - min(1, len(k) / 3), 5, f"{len(k)} list markers (number one, also, another)")
    turns = [0.0] + [t for i, (t, s) in enumerate(T) if i in L or "?" in s] + [end]; gap = max(b - a for a, b in zip(turns, turns[1:]))
    c.add("momentum", 1 - ramp(gap, 10, 22), 6, f"longest stretch without a turn: {gap:.0f} s")
    flat = [s for s in S[1:] if engage.PLATE.match(s)]; c.add("momentum", 1 - min(1, len(flat) / 3), 4, f"{len(flat)} sentences that only state a name, size or date")

    # continuity: 12 points from the words alone, 8 from declared anchors
    carry = sum(bool(things(a) & things(b) or POINTS.search(" ".join(b.split()[:8]))) for a, b in zip(S, S[1:])) / max(1, len(S) - 1)
    c.add("continuity", ramp(carry, .35, .85), 7, f"{carry:.0%} of the sentences pick up the thing before them")
    back = things(" ".join(S[:2])) & things(" ".join(S[-2:])); c.add("continuity", min(1, len(back) / 2), 5, "the end returns to the opening" + (f" ({', '.join(sorted(back))})" if back else ": no shared thing"))
    if board and board["declared"]:
        B = board["beats"]; hand = sum(b["enters"] != "cut" for b in B[1:]) / max(1, len(B) - 1)
        c.add("continuity", ramp(hand, .4, .95), 4, f"{hand:.0%} of the beats start on the anchor the last one ended on"); c.add("continuity", engage.loops(board), 2, "last anchor is the first one" if engage.loops(board) else "anchors do not loop")
        c.add("continuity", 1, 2, "one text layer for each beat")
    else: c.add("continuity", 0, DECLARED, "no declared anchors or text layers")

    # cadence
    N = [count(s) for s in S]; mean = statistics.mean(N); same = sum(max(N[i:i + 3]) - min(N[i:i + 3]) <= 1 for i in range(len(N) - 2)); longest = max(N)
    c.add("cadence", 1 - ramp(abs(mean - 8.5), 2.5, 7), 3, f"{mean:.1f} words a sentence"); c.add("cadence", ramp(statistics.pstdev(N), 1.5, 4) * (1 - min(1, same / 4)), 4, f"lengths vary by {statistics.pstdev(N):.1f}, {same} times three alike")
    c.add("cadence", 1 - ramp(longest, 20, 32), 2, f"longest sentence {longest} words")
    c.add("cadence", 1 - ramp(end, 90, 150) if end > 75 else ramp(end, 30, 55), 3, f"{end:.0f} s at {WPM} words a minute")
    extra = bool(engage.EXTRA.match(S[-1])) or S[-1].endswith("?"); c.add("cadence", 0 if extra else 1, 3, "ends on an extra line or an open question" if extra else "ends on a finished thought")

    # facts
    h, f = HYPE.findall(say), FILLER.findall(say); c.add("facts", 1 - min(1, len(h) / 2), 3, f"{len(h)} hype words"); c.add("facts", 1 - min(1, len(f) / 4), 4, f"{len(f)} filler phrases" + (f": {', '.join(sorted({(x[0] if isinstance(x, tuple) else x).lower() for x in f}))[:60]}" if f else ""))
    found = {"used": [], "open": [], "loose": [], "imprecise": []}
    if claims is not None:
        for i, s in enumerate(S):
            hit = [q for q in claims if re.search(q["match"], s, re.I)]; near = " ".join(S[max(0, i - 1):i + 2])
            found["used"] += [q["id"] for q in hit if q["id"] not in found["used"]]
            if NUMBER.search(s) and not hit: found["open"].append(s)
            for q in hit:
                if q["status"] in ("estimate", "contested") and not HEDGE.search(near): found["loose"].append((q["id"], s))
                if q["status"] == "imprecise": found["imprecise"].append((q["id"], s))
        bad = len(found["open"]) + len(found["loose"]) + len(found["imprecise"]); c.add("facts", 1 - min(1, bad / 4), 8, f"{len(found['open'])} numbers outside the ledger, {len(found['loose'])} estimates said as fact, {len(found['imprecise'])} imprecise claims")
    total = sum(c.got.values()); top = 100 - (0 if claims is not None else 8); got2 = total - sum(float(w.split("/")[0]) for w in c.why["continuity"][2:])
    return {"total": round(total / top * 100 if claims is None else total, 1), "like_for_like": round(got2 / (top - DECLARED) * 100, 1), "parts": {k: round(v, 1) for k, v in c.got.items()}, "why": c.why, "facts": found, "seconds": round(end), "words": len(words), "sentences": S}


def topic(slug):
    d = ours(OUT / slug)
    if not (d / "topic.json").exists(): stop(f"out/staging/story_eval/{slug}/topic.json is missing")
    return d, json.loads((d / "topic.json").read_text(encoding="utf8"))


def old_board(script):
    d = script.parent
    return continuity.load(d) if (d / "beats.txt").exists() else None


def fit(d):
    """What is wrong with the new version: [(FAIL or WARN, text)]"""
    out = []; need = {"outline": "outline.json", "draft": "draft.txt", "beats": "beats.txt", "polish": "script.txt", "critique": "critique.json"}
    out += [("FAIL", f"{v} is missing ({k})") for k, v in need.items() if not (d / v).exists()]
    if out: return out, None
    o = json.loads((d / "outline.json").read_text(encoding="utf8")); steps = [b["step"] for b in o["beats"]]
    out += [("FAIL", f"the outline has no {s}") for s in STEPS if s not in steps]
    out += [("FAIL", f"outline beat {i + 1} has no \"because\"") for i, b in enumerate(o["beats"]) if i and not b.get("because")]
    b = continuity.load(d); out += continuity.problems(b)
    for x in b["beats"]:  # captions and a label never together; a label in the caption band would be the second layer
        if x["text"]["layer"] == "label" and len(x["text"]["show"]) > 2: out.append(("WARN", f"{x['id']} carries {len(x['text']['show'])} labels"))
    return out, b


def brief(slug, name):
    d, t = topic(slug); old = ours(ROOT / t["old"]); get = lambda f: (d / f).read_text(encoding="utf8") if (d / f).exists() else stop(f"{f} has to be written first")
    ledger = "\n".join(f"- [{q['id']}] ({q['status']}) {q['says']}" + (f"  BETTER: {q['better']}" if q.get("better") else "") for q in t["claims"])
    voice = "Voice: a calm, dry documentary narrator who never sells anything. Short statements, one thought each, 3 to 14 words, now and then a longer one. The facts are strange enough; no adjectives of excitement. Turns come from but, so, because and until. Spoken numbers, no more than one in a sentence."
    return {"outline": f"""PASS 1, OUTLINE for "{t['title']}"
Write outline.json: {{"expect": what a viewer expects, "learn": what they know afterwards, "beats": [{{"step": {'|'.join(STEPS)}, "what": ..., "because": ..., "claims": [ids]}}]}}
1. hook: two facts that do not fit together, both visible. 2. stakes: why the contradiction matters to somebody in the story. 3. escalation (several): every beat exists BECAUSE of the one before; if "and then" fits better than "but" or "so", cut or move it.
4. scale: one physical comparison, on the scene's own ground. 5. payoff: one answer that explains the first picture. 6. loop: the last line stands on the thing the first line stood on.
Leave out true facts that change nothing, and name them under "left_out". Invent no motive, scene or person. Only these claims:
{ledger}

The old script, for its facts, not its order:
{old.read_text(encoding='utf8')}""",
            "draft": f"""PASS 2, DRAFT for "{t['title']}"
{voice}
Write draft.txt (only what is spoken, 60 to 90 s, 185 words a minute) and beats.txt (format: night1/AUTO.md step 7). Each beat names entry_anchor > exit_anchor and starts on the thing the last one ended on. Text: either nothing (captions) or one label, never both.
{get('outline.json')}""",
            "polish": f"""PASS 3, POLISH AND FACTS for "{t['title']}"
Write script.txt from draft.txt. Cut throat-clearing, repeated meaning and every sentence whose loss nobody would notice. Say estimates as estimates. Every number must stand in the ledger. Mark places for real pictures or quotes in topic.json "slots", each with its credits.json or "none yet".
Then read it against the old script: what got lost, and is the new one more dramatic than the evidence?
{ledger}

{get('draft.txt')}""",
            "critique": f"""CRITIQUE for "{t['title']}": write critique.json. Judge as a viewer who has seen neither text. For both: the first sentence where you would leave, the weakest causal link, the line that sounds written and not spoken. For the new one also: where it is over-dramatic, what number or fact is gone, whether the old one does anything better. Say in "by" who judges, and in "pick" which one you would publish; the author of a text is not an independent critic.
OLD:
{old.read_text(encoding='utf8')}
NEW:
{get('script.txt')}"""}[name]


def verdict(a, b):
    x, y = b["total"] - a["total"], b["like_for_like"] - a["like_for_like"]
    return "new" if x >= CLOSE and y >= CLOSE else "old" if x <= -CLOSE and y <= -CLOSE else "draw"


def final(win, pick):
    """The winner. The old script has already met viewers, so the new one has to win by the rules and with the critic; otherwise the old one stays."""
    return "new" if win == pick == "new" else "old"


def compare(slug):
    d, t = topic(slug); old = ours(ROOT / t["old"]); marks, b = fit(d)
    if fails := [m for k, m in marks if k == "FAIL"]: stop(f"{slug}: " + "; ".join(fails))
    ot, nt = old.read_text(encoding="utf8").strip(), (d / "script.txt").read_text(encoding="utf8").strip(); crit = json.loads((d / "critique.json").read_text(encoding="utf8"))
    A, N = measure(ot, old_board(old), t["claims"]), measure(nt, b, t["claims"]); win = verdict(A, N); best = final(win, crit["pick"]); says = {q["id"]: q["says"] for q in t["claims"]}
    gone = [says[i] for i in A["facts"]["used"] if i not in N["facts"]["used"]]; new = [says[i] for i in N["facts"]["used"] if i not in A["facts"]["used"]]
    table = ["| Part | Old | New | Old, why | New, why |", "|---|---|---|---|---|"] + [f"| {k} ({m}) | {A['parts'][k]} | {N['parts'][k]} | {'; '.join(A['why'][k])} | {'; '.join(N['why'][k])} |" for k, m in PARTS.items()]
    flags = lambda r: [f"- number outside the ledger: \"{s}\"" for s in r["facts"]["open"]] + [f"- estimate said as fact ({i}): \"{s}\"" for i, s in r["facts"]["loose"]] + [f"- imprecise ({i}): \"{s}\" Better: {next(q.get('better', '') for q in t['claims'] if q['id'] == i)}" for i, s in r["facts"]["imprecise"]]
    li = lambda L: "\n".join(x if x.startswith("- ") else f"- {x}" for x in L) or "- none"
    beats = "\n".join(f"| {x['id']} | {x['say']} | {x['continuity']['entry_anchor']} > {x['continuity']['exit_anchor']} | {x['continuity']['camera_axis']} | {' / '.join(x['text'].get('show', [])) or x['text']['layer']} |" for x in b["beats"])
    md = f"""# {t['title']}: old against new

**Winner: {best.upper()}.** By the rules: {win}. Critic: {crit['pick']}. The new one has to win both, because the old one has already met viewers.
Old {A['total']}, new {N['total']}. Without the points for declared anchors: old {A['like_for_like']}, new {N['like_for_like']}. Under {CLOSE} points apart in either number is a draw.
**Critic's verdict:** {crit['verdict']}

{t['why']}

## old_script ({t['old']}, {A['words']} words, about {A['seconds']} s)

{ot}

## new_script ({N['words']} words, about {N['seconds']} s)

{nt}

## Score

{chr(10).join(table)}

## Facts the new script lost
{li(gone)}

## Facts only the new script has
{li(new)}

## Fact guard
**Old**
{li(flags(A))}

**New**
{li(flags(N))}

## Critique ({crit['by']})
**Old**
{li(crit['old'])}

**New**
{li(crit['new'])}

**Where the new one fails or overreaches**
{li(crit['failure_modes'])}

## Pictures and quotes that need credits.json
{li([f"{s['kind']}, at \"{s['where']}\": {s['credits']}" for s in t.get('slots', [])])}

## Beats of the new script
| Beat | Spoken | Anchors | Camera | Text layer |
|---|---|---|---|---|
{beats}

Hints of the pipeline's own dry run: {'; '.join(m for _, m in marks) or 'none'}

## Sources of the ledger
{li([f"{q['id']} ({q['status']}): {q['says']} {' '.join(q['sources'])}" for q in t['claims']])}
"""
    save(f"comparison_{slug}.md", md); keep = lambda r: {k: r[k] for k in ("total", "like_for_like", "parts", "seconds", "words")} | {"fact_flags": {k: len(r["facts"][k]) for k in ("open", "loose", "imprecise")}}
    return {"slug": slug, "title": t["title"], "channel": t.get("channel"), "winner": best, "by_rules": win, "by_critic": crit["pick"], "gain": round(N["total"] - A["total"], 1), "gain_like_for_like": round(N["like_for_like"] - A["like_for_like"], 1), "old_script": {"file": t["old"], "text": ot} | keep(A), "new_script": {"file": f"out/staging/story_eval/{slug}/script.txt", "text": nt} | keep(N),
            "lost_facts": gone, "failure_modes": crit["failure_modes"], "critic": {"by": crit["by"], "verdict": crit["verdict"]}, "warnings": [m for _, m in marks]}


def ranks(x):
    s = sorted(x); return [statistics.mean(i for i, v in enumerate(s) if v == q) for q in x]


def rho(x, y):
    a, b = ranks(x), ranks(y); return statistics.correlation(a, b) if len(set(a)) > 1 and len(set(b)) > 1 else 0.0


def calibrate():
    """Old, public films: their score against the audience. Only films with enough views; words only, because most of them have no anchors and no ledger."""
    import retention
    C, rows = retention.curves(), []
    for vid, (d, title) in retention.films().items():
        if vid not in C or C[vid][1] < 1000 or not (d / "script.txt").exists() or tuple(continuity.size_of(d)) != continuity.SHORT: continue
        r, views, _ = C[vid]; m = measure((ours(d / "script.txt")).read_text(encoding="utf8")); rows.append({"film": d.name, "score": m["like_for_like"], "hook": m["parts"]["hook"], "momentum": m["parts"]["momentum"], "seconds": m["seconds"], "views": views, "at_15": round(retention.at(r, .15)), "middle": round(retention.at(r, .5)), "near_end": round(retention.at(r, .9))})
    rows.sort(key=lambda r: -r["score"]); S = [r["score"] for r in rows]; out = {"films": rows, "rank_correlation_with_score": {k: round(rho(S, [r[k] for r in rows]), 2) for k in ("views", "at_15", "middle", "near_end")}, "hook_with_at_15": round(rho([r["hook"] for r in rows], [r["at_15"] for r in rows]), 2)}
    out["read_it_like_this"] = f"{len(rows)} films. 1 would be perfect agreement, 0 none. With so few films anything between about -0.6 and 0.6 can be chance."
    return out


def selftest():
    good = "This blast left no crater. So where did it go? Nobody knew, because the trees were still standing. But the ground was flat for miles. That's why they drained the swamp, and found only a stump. It never landed, so there was no crater."
    flat = "In 1970, people started work on a large project in the north of the country near the border. This is the site. It's called the Site. It's about ten meters wide. Surprise number one: it was hot. Surprise number two: it was wet. Surprise number three: it was deep. And it's still there."
    a, b = measure(good), measure(flat); assert a["total"] > b["total"] + 25, (a["total"], b["total"]); assert measure(good) == a
    q = [{"id": "c1", "says": "", "match": "five miles", "status": "estimate", "sources": []}]
    assert measure("It burst five miles up. Nothing fell.", None, q)["facts"]["loose"] and not measure("It burst about five miles up. Nothing fell.", None, q)["facts"]["loose"]; assert measure("It burst nine miles up. Nothing fell.", None, q)["facts"]["open"]
    for p in ("out/test_channel_x/a.txt", "night_bus/script.txt", "secrets/token.json"):
        try: ours(ROOT / p)
        except SystemExit: continue
        raise AssertionError(p)
    try: save("../x.txt", "")
    except SystemExit: pass
    else: raise AssertionError("wrote outside")
    print("selftest OK")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest="do", required=True)
    x = s.add_parser("prompt"); x.add_argument("slug"); x.add_argument("step", choices=PASSES); s.add_parser("check").add_argument("slug"); s.add_parser("run").add_argument("slugs", nargs="*"); s.add_parser("calibrate"); s.add_parser("selftest"); a = p.parse_args()
    for f in (sys.stdout, sys.stderr): f.reconfigure(encoding="utf8")
    if a.do == "selftest": return selftest()
    if a.do == "prompt": return print(brief(a.slug, a.step))
    if a.do == "check":
        marks, b = fit(topic(a.slug)[0]); [print(k, m) for k, m in marks]
        if b: r = measure((OUT / a.slug / "script.txt").read_text(encoding="utf8"), b, topic(a.slug)[1]["claims"]); print(json.dumps({k: r[k] for k in ("total", "like_for_like", "parts", "seconds", "facts")}, ensure_ascii=False, indent=1))
        sys.exit(any(k == "FAIL" for k, _ in marks))
    cal = calibrate(); save("calibration.json", json.dumps(cal, indent=1, ensure_ascii=False))
    if a.do == "calibrate":
        for r in cal["films"]: print(r)
        return print(cal["rank_correlation_with_score"], "hook with audience at 15%:", cal["hook_with_at_15"], "\n" + cal["read_it_like_this"])
    slugs = a.slugs or sorted(d.name for d in OUT.iterdir() if (d / "topic.json").exists()); R = sorted((compare(x) for x in slugs), key=lambda r: -r["gain"])
    save("summary.json", json.dumps({"rubric": PARTS, "draw_under": CLOSE, "wins": {k: sum(r["winner"] == k for r in R) for k in ("new", "old")}, "calibration": {k: cal[k] for k in ("rank_correlation_with_score", "hook_with_at_15", "read_it_like_this")},
         "caution": "The new scripts were written by the session that also wrote the rules and the critique. The score shows whether a script follows the rules, not whether people will watch it.", "topics": R}, indent=1, ensure_ascii=False))
    for r in R: print(f"{r['slug']:12} {r['winner']:4} (rules {r['by_rules']}, critic {r['by_critic']}) old {r['old_script']['total']:5} new {r['new_script']['total']:5}  like for like {r['old_script']['like_for_like']:5} {r['new_script']['like_for_like']:5}  lost facts {len(r['lost_facts'])}  {r['new_script']['parts']}")


if __name__ == "__main__": main()
