"""Hook Lab for StrataCurious: writes six opening hooks (0-3 s), scores them with fixed rules and commits the best one.

  python scripts/hook_lab.py lituya                      the draft in night1/lituya/script.txt
  python scripts/hook_lab.py path/to/script.txt [--slug NAME]
  python scripts/hook_lab.py "Tunguska, 1908: the blast that flattened a forest and left no crater"
  --long    a 16:9 film: compare with the long-form winners instead of the Shorts

Writes out/staging/selected_hook_SLUG.json (for the voice and the first picture) and out/staging/hook_lab_SLUG.md (all six, scores, reasons).
Only the narrator's paragraphs are used for that. A draft that opens with [voice_role: quote NAME] also puts that quote in the race, word for word, as a seventh line.
If it wins it is the hook and its own voice speaks it; if not, the Short keeps one voice and the quote has to go (rules: night1/pipeline/roles.py).
No AI model, no network, no questions: the same input always gives the same result. Lines use only the words and numbers of the input and
keep its "almost" and "about", so they are as true as the draft. A topic line is not a checked source: the JSON says so.
Exit code 0: hook committed. 1: no hook survived, nothing committed. 2: wrong input.
"""
import argparse
import json
import math
import re
import sys
from collections import Counter
from itertools import product
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parents[1] / "night1" / "pipeline")]
import roles
from thumbnail import ROOT, off_limits

STAGING, PATTERNS = ROOT / "out" / "staging", ROOT / "out" / "research" / "winning_patterns.md"
OURS = ("night1", "kola", "mponeng", "gps", "out")  # folders of this channel; the others in the project belong to other channels
ANGLES = {"scale": "Impossible Scale / Number", "contradiction": "Direct Contradiction", "mystery": "Visual Mystery / Anomaly",
          "stakes": "High-Stakes Consequence", "myth": "Myth-Bust", "question": "Question With Immediate Tension", "quote": "Eyewitness Quote"}
WPM = 180  # middle of the 175-185 target
WEAK = 60  # a winner below this gets a warning

# ---------- vocabulary ----------
words = lambda s: set(s.split())
DRAWABLE = words("""wave mountain mountainside lake sea ocean river water flood rain ice glacier iceberg snow volcano lava magma ash crater hole pit cave
cavern crystal rock boulder cliff canyon gorge valley desert sand dune forest tree treetop jungle island beach coast shore reef bay earth planet moon sun star
comet asteroid meteor sky cloud storm lightning tornado hurricane fire flame smoke steam geyser mud ground soil seafloor tunnel mine shaft borehole drill rig
pump pipe dam bridge tower skyscraper building house town village city road ship boat submarine plane jet rocket satellite telescope telegraph reactor uranium
gold silver salt diamond gas bubble blood bone skull fossil skeleton dinosaur mammoth whale shark squid fish bird bat insect ant spider snake microbe bacteria
animal human person people man woman child father son crew miner explorer scientist geologist face hand eye body suit cage rope chain anchor door wall roof bus
car train truck clock gauge whirlpool tsunami landslide rockslide avalanche earthquake eruption explosion blast scar pool stone fault cable mammal park magnet
textbook map statue pyramid temple tomb wheel engine wing probe antenna glass mirror heart brain egg root leaf flower ridge layer waterfall canal barge stalagmite lighthouse""")
STILL = words("lake sea ocean wave volcano mountain glacier river ice cave crater island hole desert rock stone earth sound crystal sand dune tree forest valley cloud gas water beach")  # nobody expects these to act alive
EVENTS = words("blast storm eruption flood landslide rockslide avalanche earthquake tsunami explosion meteor asteroid comet lightning tornado hurricane fire drill")
SCENIC = STILL | EVENTS | words("planet moon canyon cliff whirlpool jungle iceberg geyser")  # better in Blender than in Remotion
MATERIAL = words("water gas gold rock stone ground salt mud sand ice soil silver uranium blood")
UNDERGROUND = words("cave cavern crystal mine tunnel shaft borehole reactor uranium magma microbe")
ABSTRACT = words("idea theory story legend myth history science reason mystery secret truth fact question answer problem concept energy process system kind type way thing part number amount record claim")
MEASURED = words("sound noise heat temperature pressure light depth species mineral metal signal")  # not drawable, but a superlative about them is not vague
ALIVE = words("bleed eat breathe climb sing scream sleep walk steal hunt cook drink build")
ALONE = ALIVE - words("eat steal hunt cook drink build") | words("explode burn vanish")  # verbs that need no object
ODD = {frozenset(p.split()) for p in """lake explode|cave explode|lake burn|lake whirlpool|lake vanish|lake drain|lake stone|lake kill|cave kill|crystal kill|cloud kill
sound kill|animal stone|sea dry|ocean dry|sea vanish|hole fire|hole burn|ground fire|ground burn|town fire|crater fire|crater burn|desert fire|wave mountain|wave mountainside
wave forest|water mountainside|earth reactor|rock reactor|glacier blood|ice blood|ice fire|ice lake|cave jungle|cave cloud|cancel summer|island born|storm telegraph
sun telegraph|people shrink|boat treetop|boat mountain|ship desert|ship forest|microbe uranium|life radiation|alive radiation|mountain vanish|river vanish|rock float|stone float
planet diamond|earth own|blast crater|crystal bus|drill whirlpool|forest crater""".replace("\n", "|").split("|")}
DANGER = r"\b(kill\w*|die[sd]?|dead\w*|death|drown\w*|crush\w*|swallow\w*|buried|bury|trapped|vanish\w*|disappear\w*|never seen again|escaped?|suffocat\w*|destroy\w*|flatten\w*|snapped|poison\w*|lethal|fatal|heat stroke|asleep|explod\w*|erupt\w*|itself apart|ripped|gives? way|gave way|collaps\w*|closing|fading|running out|surviv\w*|you'd have)\b"
BELIEF = r"\b(myth|legend|believed?|supposed|everyone|wrong|expected|fit|stole|call it|nobody knows|really)\b"
NEGATION = r"\b(no|not|never|nobody|nothing|none|without)\b|n't\b"
FILLER = r"\b(really|very|just|actually|basically|literally|quite|simply|kind of|sort of|there's|there is|there are)\b"
CAUSE = r"\b(because|due to|caused? by|thanks to|turned out|which is why|that's why|made of|so that)\b"
BANNED = r"\b(today|ever wondered|have you ever|did you know|welcome|hello|hi|hey|in this video|let's|imagine|let me|fun fact|you won't believe|here's|what's up)\b"
SUPERLATIVE = r"\b(most|(?!(?:for|r|w|n|ch|inter|t|b|qu|gu|requ|honest|harv|mod|prot|sugg|inv|dig|arr|cr)est\b)\w{2,}est|only|first)\b"
VAGUE = r"\b(most|best|greatest|incredible|amazing|insane|unbelievable|crazy|craziest|mind-blowing|epic|awesome|weirdest|strangest|biggest|largest|loudest)\b"
GIANTS = r"((?:the )?(?:Empire State Building|Eiffel Tower|Burj Khalifa|Mount Everest|Statue of Liberty|Golden Gate Bridge)s?|jumbo jets?|city bus|football fields?|(?:\w+-story|\w+-storey) building|dinner plate|skyscrapers?)"

# verbs: only a sentence whose verb is known is ever taken apart
REGULAR = """absorb anchor appear arrive attack believe boil bounce burn call cancel carry carve cause change claim climb close collapse collide cool cover crack crash create
cross crush destroy disappear dissolve double drain drill drop dry empty end erase erupt escape exist expect explode explore fade fill flatten float flood flow form glow happen
heat hover jump kill land last launch leak lift live lock look lower melt move open pass pour power pull pump punch push race rain reach record reveal rip roar roll rush save scrape
seal seem shift show slam slow smash snap soak sound spark spill spiral split start stay steer stop stretch survive swallow terrify trap travel trigger turn uncover use vanish wash
weigh wipe work wrap bury name pinch believe""".split()
IRREGULAR = """be was been|become became become|begin began begun|bend bent bent|bite bit bitten|bleed bled bled|blow blew blown|break broke broken|bring brought brought|dig dug dug
build built built|burst burst burst|catch caught caught|come came come|cut cut cut|do did done|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feel felt felt
find found found|fly flew flown|freeze froze frozen|get got gotten|give gave given|go went gone|grow grew grown|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held
keep kept kept|know knew known|lay laid laid|lead led led|leave left left|light lit lit|lose lost lost|make made made|put put put|rise rose risen|run ran run|see saw seen|win won won
send sent sent|set set set|shake shook shaken|shoot shot shot|shrink shrank shrunk|shut shut shut|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid|sing sang sung
spin spun spun|spread spread spread|stand stood stood|steal stole stolen|stick stuck stuck|strike struck struck|sweep swept swept|swim swam swum|take took taken|tear tore torn
throw threw thrown|wake woke woken|think thought thought|say said said|write wrote written|bear bore born""".replace("\n", "|")
DOUBLED = words("drop stop slam rip trap wrap snap")
FORMS = {}  # form -> (base, "past" | "part" | "s" | "ing" | "base")


def ing(v):
    if v in ("be", "see"): return v + "ing"
    if v.endswith("ie"): return v[:-2] + "ying"
    if v in DOUBLED or v in ("run", "sit", "cut", "hit", "put", "set", "shut", "spin", "dig", "win", "swim", "get"): return v + v[-1] + "ing"
    return (v[:-1] if v.endswith("e") else v) + "ing"


def s_form(v):
    return {"have": "has", "do": "does", "go": "goes", "be": "is"}.get(v) or (v[:-1] + "ies" if re.search(r"[^aeiou]y$", v) else v + ("es" if re.search(r"(s|sh|ch|x|z)$", v) else "s"))


for v in REGULAR:
    past = v + "d" if v.endswith("e") else v[:-1] + "ied" if re.search(r"[^aeiou]y$", v) else v + v[-1] + "ed" if v in DOUBLED else v + "ed"
    for form, kind in ((v, "base"), (s_form(v), "s"), (ing(v), "ing"), (past, "past")): FORMS.setdefault(form, (v, kind))
for row in IRREGULAR.split("|"):
    v, past, part = row.split()
    for form, kind in ((part, "part"), (v, "base"), (s_form(v), "s"), (ing(v), "ing"), (past, "past")): FORMS[form] = (v, kind)
FORMS.update({"are": ("be", "base"), "were": ("be", "past"), "cancelled": ("cancel", "past"), "cancelling": ("cancel", "ing"), "travelled": ("travel", "past"), "travelling": ("travel", "ing")})
AUX = words("is are was were has have had can could will would may might must do does did")
PREPS = words("in on at up down under into from by for with near across through along over above below beneath inside toward towards against around behind onto between to off out")
DETS = words("a an the this these its their his her some two three four five six seven eight nine ten")
PRONOUNS = words("i you he she it they we that who which what there everything everyone nobody somebody something here this these those one")
INTRANSITIVE = words("vanish disappear explode erupt collapse happen appear arrive fall go come rise sink sleep die exist")
CUTS = words("in on at near across along under beneath below above over through around inside between for and")  # a sentence may end before one of these
SUBORDINATE = words("if unless when while although because until since as though whether how why where before after without")
PEOPLE = words("people person man woman child father son crew miner explorer scientist geologist human researcher local worker engineer team company soviet")
REPORT = words("say think mean do believe expect know look seem suggest claim name call want try help")  # verbs that carry somebody's view or nothing to see
ADVERBS = words("once almost completely only just still slowly even never nearly finally suddenly actually really simply ever")

ONES = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split())}
TENS = {w: 10 * i for i, w in enumerate("- - twenty thirty forty fifty sixty seventy eighty ninety".split()) if w != "-"}
SCALES = {"hundred": 100, "thousand": 1000, "million": 10**6, "billion": 10**9, "trillion": 10**12}
BIG = {**dict.fromkeys(words("feet foot"), 300), **dict.fromkeys(words("meters metres"), 100), **dict.fromkeys(words("kilometers kilometres miles"), 1), **dict.fromkeys(words("tons tonnes"), 1000),
       **dict.fromkeys(words("years degrees"), 30), **dict.fromkeys(words("stories floors people decibels"), 100), **dict.fromkeys(words("centimeters centimetres millimeters millimetres inches"), 10**9), **dict.fromkeys(words("species kilowatts days hours minutes percent"), 1000)}  # from this value on, a number is extreme
UNITS, LENGTHS = set(BIG), words("feet foot meters metres kilometers kilometres centimeters centimetres inches miles tons tonnes degrees people stories floors")  # LENGTHS can be shown on a ruler, gauge or stack


# ---------- numbers and words ----------
class Tok(str):
    """A word, a punctuation mark, or a whole number phrase ("seventeen hundred and twenty") with its value n and whether it is a year."""
    n, year = None, False


def tok(s, n=None, year=False):
    t = Tok(s); t.n, t.year = n, year
    return t


def small(w):
    """Value of one to ninety-nine, or None."""
    if w in ONES: return ONES[w]
    if w in TENS: return TENS[w]
    a, _, b = w.partition("-")
    return TENS[a] + ONES[b] if a in TENS and b in ONES and 0 < ONES[b] < 10 else None


def say(n):
    """A number the way a narrator says it."""
    if n != int(n):
        a, b = f"{n:g}".split("."); return f"{say(int(a))} point {' '.join(say(int(d)) for d in b)}"
    n = int(n)
    if n < 20: return list(ONES)[n]
    if n < 100: return list(TENS)[n // 10 - 2] + (f"-{say(n % 10)}" if n % 10 else "")
    for size, name in ((10**12, "trillion"), (10**9, "billion"), (10**6, "million")):
        if n >= size: return f"{say(n // size)} {name}" + (f" {say(n % size)}" if n % size else "")
    if n >= 1000 and (n % 1000 < 100 or n >= 10000):
        return f"{say(n // 1000)} thousand" + (f"{' and' if n % 1000 < 100 else ''} {say(n % 1000)}" if n % 1000 else "")
    return f"{say(n // 100)} hundred" + (f" and {say(n % 100)}" if n % 100 else "")


def say_year(y):
    if 2000 <= y < 2010: return "two thousand" + (f" and {say(y % 100)}" if y % 100 else "")
    return f"{say(y // 100)} " + ("hundred" if y % 100 == 0 else f"oh {say(y % 100)}" if y % 100 < 10 else say(y % 100))


def show(n):
    """A number for the screen: 1,720 or 90 MILLION."""
    for size, name in ((10**9, "BILLION"), (10**6, "MILLION")):
        if n >= size: return f"{n / size:g} {name}"
    return f"{n:,.10g}"


def number_at(raw, i):
    """(value, last word, is a year) of the spoken number that starts at word i, or None."""
    low = [w.lower() for w in raw[i:i + 14]]; a = small(low[0]); b = small(low[1]) if len(low) > 1 else None
    if low[0] == "half" and low[1:2] == ["a"] and low[2:3] and low[2] in SCALES: cur, j = 0.5, 2
    elif low[0] == "a" and low[1:2] and low[1] in SCALES: cur, j = 1, 1
    elif a is None: return None
    elif a and b is not None and 10 <= a <= 20 and b >= 10: return 100 * a + b, i + 1, True  # nineteen fifty-eight
    else: cur, j = a, 1
    total, last = 0, max(0, j - 1)
    while j < len(low):
        x = low[j]; nxt = small(low[j + 1]) if j + 1 < len(low) else None
        if small(x) is not None and cur % 100 == 0 and low[j - 1] not in ONES and low[j - 1] not in TENS: cur += small(x)
        elif x == "hundred" and cur: cur *= 100
        elif x in SCALES and cur: total += cur * SCALES[x]; cur = 0
        elif x in ("and", ",") and nxt is not None and low[j - 1] in SCALES: j += 1; continue
        elif x == "and" and low[j + 1:j + 3] == ["a", "half"]: cur += 0.5; j += 3; last = j - 1; continue
        elif x == "point" and nxt is not None and nxt < 10:
            digits = ""
            while j + 1 < len(low) and (small(low[j + 1]) or 0 if low[j + 1] in ONES else 99) < 10: digits += str(small(low[j + 1])); j += 1
            cur = float(f"{int(cur)}.{digits}")
        else: break
        last = j; j += 1
    return total + cur, i + last, False


def tokens(text):
    text = re.sub(r"(?<=\d)\s?(km|m|ft|mi)\b", lambda m: {"km": " kilometers", "m": " meters", "ft": " feet", "mi": " miles"}[m[1]], text.replace("’", "'")); text = re.sub(r"(?<=\d)\s?%", " percent", text)
    raw = re.findall(r"\d[\d,]*\d(?:\.\d+)?|\d+(?:\.\d+)?|[A-Za-z]+(?:[-'][A-Za-z]+)*|\.\.\.|[.,;:?!]", text); out, i = [], 0
    while i < len(raw):
        if raw[i][0].isdigit():
            n = float(raw[i].replace(",", "")); after = raw[i + 1].lower() if i + 1 < len(raw) else ""; year = "," not in raw[i] and 1000 <= n <= 2100 and n == int(n) and after not in UNITS
            if after in SCALES: n *= SCALES[after]; i += 1
            out.append(tok(say_year(int(n)) if year else say(n), n, year)); i += 1; continue
        found = number_at(raw, i)
        if not found: out.append(tok(raw[i])); i += 1; continue
        n, last, year = found
        out.append(tok(re.sub(r" ,", ",", " ".join(raw[i:last + 1])), n, year or ("year" in [t.lower() for t in out[-2:]] and 1000 <= n <= 2100))); i = last + 1
    return out


def spoken(text):
    return re.sub(r"\d[\d,.]*\d|\d", lambda m: str(tokens(m[0])[0]), text)


def join(ts):
    s = re.sub(r" ([.,;:?!])", r"\1", " ".join(t for t in ts if t)).strip(" ,;:")
    return s[:1].upper() + s[1:]


lows = lambda ts: [t.lower() for t in ts]


def singular(w):
    w = w.lower().removesuffix("'s"); w = {"men": "man", "women": "woman", "children": "child"}.get(w, w)
    if w in DRAWABLE or not w.endswith("s"): return w
    return next((c for c in (w[:-1], w[:-2], w[:-3] + "y") if c in DRAWABLE | PEOPLE | MEASURED), w)


def lemmas(line):
    """Nouns in the singular, verbs in their base form; "you" is a person in the picture."""
    out = set()
    for t in tokens(line): out |= {singular(t), FORMS.get(t.lower(), (t.lower(),))[0]}
    return out | ({"fire"} if "burn" in out else set()) | ({"person"} if re.search(r"\byou\b", line.lower()) else set())


def plural(noun):
    return noun + ("es" if re.search(r"(s|sh|ch|x)$", noun) else "s")


def odd(line):
    """Two things that do not belong together ("lake" and "explode"), or a thing that acts alive ("a wave climbed"). None if there are none."""
    lem = lemmas(line); ts = lows(tokens(line))
    if pair := next((p for p in sorted(map(sorted, ODD)) if set(p) <= lem), None): return " + ".join(pair)
    if "this one" in " ".join(ts): ts = [next((x for x in ts if singular(x) in STILL), t) if t == "one" else t for t in ts]
    for i, t in enumerate(ts):
        if FORMS.get(t, ("",))[0] in ALIVE or t in ("alive", "asleep"):
            before = [x for x in ts[max(0, i - 3):i] if x not in AUX | ADVERBS | {"."} and not x.endswith("n't")]
            if before and singular(before[-1]) in STILL: return f"{singular(before[-1])} + {FORMS.get(t, (t,))[0]}"
    return None


def extreme(line):
    """The numbers in the line that are extreme for their unit."""
    ts = tokens(line)
    return [t for i, t in enumerate(ts) if t.n and not t.year and (t.n >= 1000 or any(t.n >= BIG[u] for u in lows(ts[i + 1:i + 3]) if u in BIG))]


FRACTION = r"\b(half|third|quarters?|thirds) of (its|the|all)\b"


def striking(line):
    return bool(odd(line) or extreme(line) or re.search(DANGER + "|" + NEGATION + "|" + FRACTION, line.lower()) or re.search(GIANTS, line) or re.search(r"\bits own\b|\b(by|tears?) itself\b|" + SUPERLATIVE, line.lower()))


# ---------- facts ----------
def finite(ts, i, many):
    """Is word i the clause's main verb? Returns (first index of the verb group, index of the verb) or None."""
    w = ts[i].lower(); before = ts[i - 1].lower() if i else ""
    if w in AUX or re.fullmatch(r"\w+n't", w):
        j = i + 1
        while j < len(ts) and ts[j].lower() in AUX | ADVERBS | {"been", "not", "ever", "also", "already"}: j += 1
        if j < len(ts) and FORMS.get(ts[j].lower(), ("", "s"))[1] != "s": return i, j
        return i, i if j == i + 1 or ts[i + 1].lower() not in AUX | {"been"} else i + 1
    if w not in FORMS or before in DETS | PREPS | {"of"}: return None
    kind = FORMS[w][1]
    if kind in ("s", "base") and singular(w) in DRAWABLE and not (i + 1 < len(ts) and (ts[i + 1].lower() in DETS | ADVERBS | {"itself"} or ts[i + 1].n)): return None  # "the floods that..." is no verb
    return (i, i) if kind == "past" or (kind == "s" and not many) or (kind == "base" and many) else None


class Clause:
    """One statement: subject | words before the verb | verb | the rest. "A wave | once | climbed | seventeen hundred and twenty feet up a mountainside"."""

    def __init__(self, subj, pre, verb, rest, source, lead=(), topic=False):
        self.pre, self.verb, self.rest, self.source, self.lead, self.topic = list(pre), verb, list(rest), source, list(lead), topic
        self.core = subj if re.search(SUPERLATIVE, " ".join(subj).lower()) else subj[:next((i for i, t in enumerate(subj) if i and (t == "," or t.lower() in PREPS - {"to"} | {"that", "which", "called"})), len(subj))]; low = lows(self.core)
        of = next((i for i, t in enumerate(low) if i and t in PREPS | {"of", "ever", "humans"}), len(low)); noun = low[of - 1]; quantity = of < len(low) and noun in UNITS
        self.head = singular(low[-1] if quantity else noun); self.name = " ".join(t for t in self.core if t.lower() not in DETS)
        self.many = quantity or noun in ("people", "bacteria") or noun != self.head or any(t.n and t.n > 1 and not t.year for t in self.core)
        self.base, self.kind = FORMS.get(verb.lower(), (verb.lower(), "?"))
        self.aux = next((t for t in self.pre if t.lower() in AUX), verb if self.base == "be" else None)

    def subject(self, main):
        """The subject as a hook says it, pointing at the picture: "a wave" becomes "This wave"."""
        first, rest = self.core[0].lower(), self.core[1:]; plain = not any(t[0].isupper() for t in rest)
        if first in ("a", "an") or (first == "the" and rest and plain and self.head == main and not re.match(SUPERLATIVE + r"|\b(second|third|other)\b", " ".join(rest).lower())):
            return " ".join(["These" if self.many else "This", *rest])
        return f"These {' '.join(self.core)}" if self.topic and self.many and first not in DETS and not self.core[0].n else join(self.core)

    def endings(self):
        """(words before the verb, rest): whole, then shorter. Dropping a place or an aside keeps it true, unless the sentence denies or ranks something."""
        stop = next((i for i, t in enumerate(self.rest) if t in (",", ";", ":", "...") or t.lower() in ("but", "where", "which", "while", "because", "so", "until", "when", "as")), len(self.rest))
        rest = self.rest[:stop]; out = [(self.pre, self.rest)] + ([(self.pre, rest)] if stop < len(self.rest) and rest[-1:] != ["just"] else [])
        if not re.search(NEGATION + "|" + SUPERLATIVE + r"|\b(more|less|than|like)\b", " ".join([*self.pre, *rest]).lower()):
            lasting = {"has", "have", "had"} & set(lows(self.pre))
            out += [(self.pre, rest[:i]) for i in range(len(rest) - 1, 0, -1) if not (lasting and rest[i].lower() in ("for", "since")) and (rest[i].lower() in CUTS and singular(rest[i - 1]) in DRAWABLE) or (rest[i].lower() in PREPS | CUTS and rest[i - 1].lower() in UNITS)]
        out += [([t for t in p if t.lower() not in ("once", "actually", "just", "simply")], r) for p, r in out if p]
        return [(p, r) for k, (p, r) in enumerate(out) if (r or self.kind == "ing" or self.base in ALONE or self.base in ("collapse", "erupt", "disappear", "die", "snap")) and (p, r) not in out[:k]]


def clause(ts, source, lead=(), topic=False):
    """The statement in these words, or None when its subject is a pronoun or unclear."""
    low = lows(ts)
    if len(ts) < 2: return None
    there = re.match(r"(there's|there (?:is|are|was|were)) ", " ".join(low[:2]) + " ")
    if there:  # there's a hole in the ground that has been on fire
        k = len(there[1].split()); that = next((i for i in range(k + 1, len(ts)) if low[i] in ("that", "which", "who")), None); v = finite(ts, that + 1, False) if that and that + 1 < len(ts) else None
        return Clause(ts[k:that], ts[that + 1:v[1]], ts[v[1]], ts[v[1] + 1:], source, lead, topic) if v else None
    if "," in ts[:9] and low[0] in DETS:  # an aside: "a volcano called Krakatoa, in Indonesia, tears itself apart"
        a = ts.index(","); b = ts.index(",", a + 1) if "," in ts[a + 1:] else None
        if b and b - a <= 5 and b + 1 < len(ts) and finite(ts, b + 1, False): ts = [*ts[:a], *ts[b + 1:]]; low = lows(ts)
    if (low[0] in PRONOUNS and not (low[0] in ("this", "these") and any(singular(t) in DRAWABLE for t in ts[1:3]))) or low[0] in PREPS | AUX | SUBORDINATE or "'" in ts[0] or FORMS.get(low[0], ("", ""))[1] in ("ing", "past", "part") or low[0] in ("another", "other", "more", "most", "both", "each", "every", "second", "third"): return None
    for i in range(1, min(len(ts), 10)):
        if low[i] in PRONOUNS - {"one"} or low[i] in SUBORDINATE or ts[i] in (",", ";", ":", "."): return None
        if "called" in low[i - 1:i + 1]: continue
        noun = singular(ts[i - 1]); v = finite(ts, i, noun != low[i - 1] or noun == "people")
        if v:
            k = i
            while k > 1 and low[k - 1] in ADVERBS: k -= 1
            if i == 1 and noun in MATERIAL and v[0] == v[1] and i + 1 < len(ts) and low[i + 1] in PREPS: return None  # "water sealed off from the surface" has no verb
            return Clause(ts[:k], ts[k:v[1]], ts[v[1]], ts[v[1] + 1:], source, lead, topic)
    return None


CONNECT = r"^(and|but|then|so|now|well|still|also|yes|no|or|yet|eventually|finally)[, ]+"


def sentences(text):
    return [re.sub(r"\s+", " ", s).strip() for p in re.split(r"\n\s*\n", text) for s in re.split(r"(?<=[.?!])\s+(?=[\"'A-Z0-9])", p.strip()) if s.strip()]


def without_connect(s):
    while (t := re.sub(CONNECT, "", s, flags=re.I)) != s: s = t
    return s[:1].upper() + s[1:]


def statements(s):
    """Clauses found in one sentence: as it stands, and without the time or place it starts with."""
    ts = tokens(without_connect(s)); ts = ts[:-1] if ts and ts[-1] in (".", "!", "?", "...") else ts; out = [clause(ts, s)]
    if ts and (ts[0].lower() in PREPS - words("with for") | words("one just deep during after since about hopefully maybe perhaps") or ts[0].n):
        for i in [i for i, t in enumerate(ts[:16]) if t == ","]:
            c = clause(ts[i + 1:], s, ts[:i]) if not re.search(r"\b(some|most|many|places|first)\b", " ".join(ts[:i]).lower()) else None
            if not c: continue
            if c.rest[:1] and c.rest[0].lower() == "one":  # "before humans built a nuclear reactor, the Earth built one by itself"
                k = next((k for k in range(i - 1) if FORMS.get(ts[k].lower(), ("",))[0] == c.base and ts[k + 1].lower() in ("a", "an")), None)
                c = Clause(c.core, c.pre, c.verb, [*ts[k + 1:i], *c.rest[1:]], s) if k else None
            out.append(c); break
    return [c for c in out if c]


class Input:
    """What a draft or topic line offers: clauses, whole sentences, a noun phrase, questions, a name and the main thing to draw."""

    def __init__(self, text, topic):
        self.text, self.topic, self.phrase, self.asked, self.doubtful, self.the, self.wonder = text.strip(), topic, "", [], False, "", ""
        if topic: self.sentences = []; self.read_topic()
        else:
            self.sentences = [s for s in sentences(self.text)]; self.name = self.find_name()
            self.clauses = [c for s in self.sentences[:60] for c in statements(s) if c.head in DRAWABLE and c.base not in REPORT]
        heads = [c.head for c in self.clauses if c.head in DRAWABLE - PEOPLE] + [singular(t) for t in tokens(self.phrase or " ".join(self.sentences[:8])) if singular(t) in DRAWABLE - PEOPLE]
        things = [h for h in heads if h not in MATERIAL] or heads; count = {h: sum(singular(t) == h for t in tokens(self.text)) for h in things}
        self.main = max(things[:6], key=lambda h: (count[h], -things.index(h))) if things else None
        self.main_word = Counter(t.lower() for t in tokens(self.text) if singular(t) == self.main).most_common(1)[0][0] if self.main else ""
        self.giant = next(iter(re.findall(GIANTS, self.text)), ""); self.answers = {without_connect(b) for a, b in zip(self.sentences, self.sentences[1:]) if a.endswith("?")}

    def find_name(self):
        """The place or thing the draft is about, as it names it."""
        cap = r"((?:[A-Z][a-z]+)(?: (?:of )?[A-Z][a-z]+)*)"; head = " ".join(self.sentences[:14])
        skip = r"((?:In|On|At|The|This) .*|The|This|It|In|On|At|By|Two|One|But|And|So|Then|Scientists|Celsius|Fahrenheit|Earth|Jupiter|(January|February|March|April|May|June|July|August|September|October|November|December).*|Soviet.*|Empire.*|Eiffel.*|Burj.*|Mount Everest|New York|Los Angeles)$"
        place = r"\b((?:Lake|Mount|Cape) [A-Z][a-z]+|(?:[A-Z][a-z]+ )+(?:Cave|River|Bay|Crater|Sea|Glacier|Falls|Canyon|Island|Pit|Valley|Basin|Trench|Desert|Volcano|Borehole))\b"
        for rx in (place, r"\b(?:called|This is|named|It's called)(?: the)? " + cap, r"\b[Tt]he " + cap, r"\b[Ii]n " + cap):
            for m in re.finditer(rx, head):
                if not re.match(skip, m[1]) and self.set_the(m) and (len(re.findall(rf"\b{m[1]}\b", self.text)) > 1 or m.start() < 200 or rx.startswith(r"\b(?:called")): return m[1]
        return ""

    def set_the(self, m):
        """Remember whether the draft says "the Cave of Crystals"."""
        self.the = "the " if re.search(r"\b[Tt]he $", m.string[:m.start(1)]) else ""; return True

    def called(self):
        """The name inside a sentence, or "this lake" when there is none."""
        name = re.split(r",| and ", self.name)[0]
        return self.the + re.sub(r"^The ", "the ", name) if name else f"this {self.main}" if self.main and self.main != "earth" else "the Earth" if self.main else ""

    def read_topic(self):
        """Name, Place, Year: the X that Y. Knows the usual shapes; anything else is used only as a noun phrase."""
        line = self.text; name, _, desc = line.partition(":") if ":" in line else ("", "", line); self.name = name.strip(); self.clauses = []
        if aside := re.search(r"\([^)]*\)", desc): self.doubtful = bool(re.search(r"\b(true|myth|really|legend)\b", aside[0])); desc = desc.replace(aside[0], "")
        desc = desc.strip(" ."); ts = tokens(desc); low = lows(ts); past = any(t.year for t in tokens(name)); add = lambda *a: self.clauses.append(Clause(*a, line, (), True))
        if m := re.match(r"(why|how) (.+)$", desc, re.I):
            self.wonder = m[1].capitalize()
            if c := clause(tokens(m[2]), line, (), True): self.clauses.append(c)
            return
        if low[:1] == ["what"]:
            m = re.match(r"what (the|a|an) (.+?) (does|did|is|was|can) ?(.*)$", desc, re.I)
            self.asked.append(f"What {m[3]} {m[1]} {m[2]} {'do ' if m[3] in ('does', 'did', 'can') else ''}{m[4]}".strip() + "?" if m else join(ts) + "?"); return
        c = clause(ts, line, (), True)
        if c and (c.base in INTRANSITIVE or c.aux or c.kind in ("s", "base") or (c.rest and c.rest[0].lower() not in PREPS | {"ever"})): self.clauses.append(c); return  # a drill turned a lake into a whirlpool
        self.phrase = spoken(desc) if low[:1] and low[0] in ("a", "an", "the") and not re.match(r"a .*\b(years|days|people)\b", desc) else ""
        noun = lambda i: singular(ts[i]) in DRAWABLE or ts[i].lower() in ("life", "place", "years", "people")
        for i in range(1, len(ts)):
            if any(t in PREPS for t in low[:i]) or not (noun(i - 1) or low[i] == "that") or (low[i] in PREPS and re.search(SUPERLATIVE, " ".join(low[:i]))): continue
            many = any(t.n and t.n > 1 for t in ts[:i]) or low[i - 1] in ("years", "people") or singular(ts[i - 1]) != low[i - 1]; be = ("were" if many else "was") if past else "are" if many else "is"
            if low[i] == "that" and i + 1 < len(ts):  # the blast that flattened a forest and left no crater
                rest = ts[i + 1:]; v = finite(rest, next((k for k, t in enumerate(rest[:-1]) if t.lower() not in ADVERBS), 0), many)
                if v:
                    add(ts[:i], rest[:v[1]], rest[v[1]], rest[v[1] + 1:]); k = next((k for k in range(v[1] + 1, len(rest) - 1) if rest[k].lower() == "and" and finite(rest, k + 1, many)), None)
                    if k: w = finite(rest, k + 1, many); add(ts[:i], rest[k + 1:w[1]], rest[w[1]], rest[w[1] + 1:]); add(ts[:i], rest[:v[1]], rest[v[1]], rest[v[1] + 1:k])
            elif low[i] == "where" and i + 1 < len(ts):  # water where almost nothing survives
                v = next((j for j in range(i + 2, len(ts)) if finite(ts, j, False)), None)
                if v: add(ts[i + 1:v], [], ts[v], [*ts[v + 1:], *tokens(f"in this {join([t for t in ts[:i] if t.lower() not in ('a', 'an', 'the')]).lower()}")])
            elif low[i] == "with": add(ts[:i], [], tok(("had" if past else "have") if many else "had" if past else "has"), ts[i + 1:])
            elif low[i] == "missing" or FORMS.get(low[i], ("", ""))[1] in ("past", "part"):
                lasting = low[i] != "missing" and re.search(r"\bfor .*\b(years|centuries|decades|generations)\b", desc); add(ts[:i], [tok("have" if many else "has"), tok("been")] if lasting else [tok(be)], ts[i], ts[i + 1:])
            elif low[i] in PREPS - {"to"}: add(ts[:i], [], tok(be), ts[i:])
            else: continue
            break


# ---------- lines ----------
def dangles(line, c):
    """True when a word points at something the viewer has not heard of yet."""
    low = line.lower(); own = [] if c is None else ["their", "they", "themselves"] if c.many else ["its", "itself"]
    if any(w not in own for w in re.findall(r"\b(them|they|their|he|she|his|her|those|its|we|our|themselves)\b", low)): return True
    if re.search(r"\b(built|make|made|got|get|scratch|have|found|find|need) (one|ones)\b|\bones\b|\b(longest|biggest|deepest|largest|oldest|second|first|third|last) one\b|\bthat (temperature|number|recording|story|time)\b|\b(down|in|up|out|over|and) there\b", low): return True
    return bool(re.search(r"\bit\b|\bit's\b", low)) and not re.search(r"\bor (does|did) it\?$|\. (does|did) it really |^(nobody|no one|it looks|it sounds)|(call|believe|explain|knows?|knew) (about )?it\b", low)


STARTS_BADLY = r"(it(?! looks| sounds)|its|it's|they|they're|their|he|she|his|her|that|that's|this|these|those|which|because|just|only|here|look|let|or|than|another|other|more|some|both|most|each|the same|the other|first|second|third|at first|in some|spread|not|older|smaller|deeper|longer|farther|higher|over|missing|maybe|around|under|flip|take|stand|how it|what it|what they|you need|if)\b"


def as_opening(s, i):
    """Sentence i of the draft as a first line, or None when it cannot stand on its own."""
    line = spoken(without_connect(s)); low = line.lower(); ts = tokens(line)
    if not i: return line
    if m := re.search(r"^(?:that's|this is|it's|it was)\b.*?\b(the (?:\w+est|only|first) [^.,;:]+)", low):  # that's the deepest hole humans have ever made
        return "This " + ("was " if low.startswith("it was") else "is ") + line[m.start(1):m.end(1)] + "."
    if re.match(STARTS_BADLY, low) or dangles(line, None) or "..." in line or not 3 <= len(line.split()) <= 12: return None
    if low.endswith("?"): return line
    if FORMS.get(ts[0].lower(), ("", ""))[1] in ("base", "part", "ing", "past"): return None
    start = next((k + 1 for k, t in enumerate(ts[:8]) if t == ","), 0) if ts[0].lower() in PREPS | words("without one") or ts[0].n else 0
    end = next((k for k in range(start, len(ts)) if ts[k].lower() in ("that", "which", "who", "from", "before", "after")), len(ts))
    return line if any(finite(ts, k, True) or finite(ts, k, False) for k in range(start + 1, end)) or re.match(r"(you'd|you're|you can|there's)", " ".join(ts[start:start + 2]).lower()) else None


GENERIC = "nothing in the input: a stock line, the last resort"


def lines(d):
    """Every line the input allows, as (angle, line, clause or None, source sentence)."""
    out = []; name = short_name(d.name); rumour = not d.topic and re.search(r"\b(legend|myth|story goes|hoax|faked?|rumou?rs?)\b", d.text, re.I)  # then "no legend" could be untrue

    def add(angle, line, c, src):
        line = re.sub(r"\s+([.,?!])", r"\1", re.sub(r"\s+", " ", line)).strip()
        if not re.search(r"\d|\b(\w+) \1\b|[,;:][.?]", line) and (c is None or not dangles(line, c)): out.append((angle, line[0].upper() + line[1:], c, src))

    def sort(line, c, src, first=False):
        """Put a finished line under every angle it fits."""
        low = line.lower()
        if low.endswith("?"): add("question", line, c, src); return
        if any(t.n and not t.year and t.n >= 10 for t in tokens(line)) or extreme(line) or re.search(GIANTS, line) or re.search(FRACTION, low) or re.search(r"\bthat (big|high|deep|hot|old|far|tall|small)\b|\bthe \w+est\b", low): add("scale", line, c, src)
        if re.search(NEGATION + r"|\bby itself\b|\bits own\b", low): add("contradiction", line, c, src)
        if re.search(DANGER, low): add("stakes", line, c, src)
        if re.search(BELIEF, low): add("myth", line, c, src)
        if first or odd(line) or re.search(r"looks like|call it|nobody (knows|knew)|\bslowly\b|strang", low): add("mystery", line, c, src)

    for c in d.clauses:
        unsure = lows(c.lead[:1]) in (["hopefully"], ["maybe"], ["perhaps"])
        s = c.subject(c.head if d.topic else d.main)
        mid = s[0].lower() + s[1:] if s.split()[0] in ("This", "These", "The", "A", "An", "Some", "Every", "Most", "Many", "No") or singular(s.split()[0]) in DRAWABLE | PEOPLE | ADVERBS | MATERIAL or tokens(s)[0].n else s
        for pre, rest in c.endings():
            tail = " ".join([*pre, c.verb, *rest]).replace(" ,", ","); line = f"{s} {tail}."; r = " ".join(rest).replace(" ,", ","); hot = striking(line); low = lows(pre); src = c.source
            helped = c.aux is not None or any(re.search(r"n't$", t) for t in low)
            no = next((t for t in (*pre, c.verb) if re.search(r"n't$", t.lower())), None)
            if no: ask = f"{no.lower()} {mid} {' '.join(t for t in (*pre, c.verb) if t is not no)} {r}"  # couldn't the drill go any further
            elif c.aux: ask = f"{c.aux.lower()} {mid} {' '.join([t for t in (*pre, c.verb) if t is not c.aux and t.lower() != 'once'])} {r}"  # is this fire under a town
            elif not helped and "never" not in low: ask = f"{ {'past': 'did', 's': 'does'}.get(c.kind, 'do')} {mid} {' '.join(t for t in pre if t.lower() != 'once')} {c.base} {r}"
            else: ask = None
            wonder = d.wonder or ("Why" if c.base in ("be", "have") or re.search(NEGATION, " ".join([*low, c.verb]).lower()) else "How")
            if d.doubtful:  # the topic itself says this may not be true, so no line may claim it
                short = f"{s} {tail}"
                add("contradiction", f"{short}. Or {'did' if c.kind == 'past' else 'do' if c.many else 'does'} it?", c, src); add("myth", f"People say {mid} {tail}.", c, src)
                add("scale", f"Can {mid} {c.base} {r}?", c, src); add("mystery", f"The legend of {d.phrase or mid}.", c, src)
                if ask: add("question", re.sub(rf" {c.base} ", f" really {c.base} ", ask, count=1) + "?", c, src); add("stakes", f"{name}. " + "Does it really " + f"{c.base} {r}?", c, src)
                continue
            gone = "never" in low and rest and rest[-1].lower() == "again"  # it never explodes again: so it did once
            if not unsure and not gone: sort(line, c, src)
            if (hot or d.topic) and not unsure and not gone:
                if ask: add("question", f"{wonder} {ask}?", c, src)
                add("question", f"{line} {wonder}?", c, src); add("myth", f"This is no legend. {line}", c, src) if not rumour and (d.topic or odd(line) or extreme(line)) else None; add("contradiction", f"It sounds impossible. {line}", c, src)
                if name and d.name.split(",")[0].lower() not in line.lower(): add("stakes", f"{name}. {line}", c, src)
                if c.lead and len(c.lead) <= 5: add("stakes", f"{join(c.lead)}, {mid} {tail}.", c, src)
                if c.head in SCENIC and c.base != "be" and (not c.many or (c.kind == "past" and not helped)) and (lemmas(r) & DRAWABLE or any(t.n for t in rest)) and not re.search(NEGATION, " ".join(pre).lower()): add("mystery", f"Something {tail}.", c, src); add("question", f"What {tail}?", c, src)
            if not c.many and c.head in STILL and " ".join(lows(c.core)[:-1]) in ("a", "an", "the", "this") and (not pre or low == ["once"] or gone) and (gone or not unsure):
                verb = f"don't {c.base}"; did = "did" if gone or c.kind == "past" else "does"
                if c.base in ALONE and (c.base in ALIVE or frozenset((c.head, c.base)) in ODD): add("contradiction", f"{plural(c.head)} {verb}. This one {did}.", c, src)
                elif c.base == "have" and lows(rest[:2]) == ["its", "own"] and len(rest) > 2 and frozenset((c.head, rest[2].lower())) in ODD: add("contradiction", f"{plural(c.head)} don't have {plural(rest[2].lower())}. This one does.", c, src)
    if d.phrase and not d.doubtful:  # the tallest wave ever recorded
        p, src = d.phrase, d.text; ts = tokens(p); end = next((i for i, t in enumerate(ts) if i and t.lower() in PREPS | {"that", "of", "where"} or FORMS.get(t.lower(), ("", ""))[1] == "part"), len(ts))
        this = f"{'These are' if singular(ts[end - 1]) != ts[end - 1].lower() else 'This is'} {p}."; sort(this, None, src); add("scale", this, None, src); add("mystery", f"Something made {p}.", None, src) if not d.clauses else None
        add("stakes", f"{name}. {p[0].upper() + p[1:]}.", None, src); add("contradiction", f"It sounds impossible: {p}.", None, src); add("myth", f"This is no legend: {p}.", None, src)
        if m := re.search(r"\bthe ((tall|larg|deep|loud|bigg|old|hott|fast|high|long|strong|heavi|small)est) (.+)$", p):
            how = {"larg": "large", "bigg": "big", "hott": "hot", "heavi": "heavy"}.get(m[2], m[2]); add("question", f"How {how} was the {m[1]} {m[3]}?", None, src)
    for q in d.asked: add("question", q, None, d.text); add("stakes", f"{name}. {q}", None, d.text)
    if len(both := " ".join(d.sentences[:2]).split()) <= 12 and len(d.sentences) > 1: sort(spoken(" ".join(both)), None, " ".join(d.sentences[:2]), first=True)
    for i, s in enumerate(d.sentences[:60]):
        if line := as_opening(s, i): sort(line, None, s, first=not i)
    called = d.called()
    for angle, line in (("scale", f"Look at the size of {called}."), ("contradiction", f"{called} looks simple. It isn't."), ("mystery", f"What is {called} hiding?"), ("stakes", f"Would you survive {called}?"),
                        ("myth", f"You think you know {called}?"), ("question", f"What is so strange about {called}?")):
        if called: out.append((angle, line[0].upper() + line[1:], None, GENERIC))
    return out


def short_name(name):
    """Lake Peigneur, Louisiana, 1980 -> Lake Peigneur, nineteen eighty."""
    parts = [p.strip() for p in name.split(" and ")[0].split(",") if p.strip()]; year = next((p for p in name.split(", ")[1:] if re.fullmatch(r"\d{4}", p)), None)
    return ", ".join([*parts[:1], *([say_year(int(year))] if year else [])])


# ---------- scores ----------
def patterns(kind):
    """How the outlier videos open: {opener: weight}, {trait: weight}, count. None without the report. Each video counts log2(times its channel's median)."""
    if not PATTERNS.is_file(): return None
    m = re.search(r"^## stratacurious\s*$(.*?)(?=^## |\Z)", PATTERNS.read_text(encoding="utf8"), re.M | re.S | re.I); op, tr, n = {}, {}, 0
    for b in re.split(r"^### ", m[1] if m else "", flags=re.M)[1:]:
        f, h = re.search(r", (Short|Long-form), .*?\*\*([\d.]+)x\*\*", b), re.search(r"0-3 s hook:\*\* (.+)", b)
        if not f or not h or f[1] != kind: continue
        w = math.log2(max(float(f[2]), 1.01)); n += 1; op[opener(h[1])] = op.get(opener(h[1]), 0) + w
        for t in traits(h[1]): tr[t] = tr.get(t, 0) + w
    return (op, tr, n) if n >= 5 else None


def opener(line):
    for name, rx in (("question", r"(how|why|what|where|when|who|which|did|does|do|is|are|can|could|would|have|has|was)\b"), ("this", r"(this|these|that|inside this)\b"), ("there", r"there('s| is| are| was)\b"),
                     ("scene", r"(in|on|at|around|about|during|deep|as|by|when|after|before|it's the year|somewhere|inside)\b"), ("chat", r"(i'm|we|i|okay|thanks|hi|hey|if|it|not|look|here)\b")):
        if re.match(rx, line.lower()): return name
    return "subject"


def traits(line):
    low = line.lower(); out = set()
    if any(t.n and t.lower() != "one" for t in tokens(line)): out.add("number")
    if re.search(SUPERLATIVE, low): out.add("superlative")
    if re.search(DANGER, low) or re.search(r"\b(bullied|problem|wrong|annoying|steal|attack|catastrophe|crash)\b", low): out.add("conflict")
    return out


def score(line, d, pat, generic=False):
    """Points per part (25 + 30 + 25 + 20), notes, reasons to disqualify and the scale cue for ties."""
    low, lem, ts, notes, bad = line.lower(), lemmas(line), tokens(line), [], []; n = len(line.split()); big = extreme(line); size = re.search(GIANTS, line)
    economy = {9: 23, 10: 18, 11: 10, 12: 5}.get(n, 25 if n < 9 else 0) - 5 * len(re.findall(FILLER, low))
    gap = 8
    if pair := odd(line): gap += 10; notes.append(f"paradox: {pair}")
    if re.search(NEGATION, low): gap += 7; notes.append("denies something")
    if low.endswith("?"): short = re.search(r"\. (how|why)\?$", low); gap += 5 if short else 8; notes.append("asks how or why" if short else "open question")
    if re.search(r"\bsomething\b|\b(it|that high|that big)[.?]?$|\b(call|believe) it\b|looks like", low): gap += 6; notes.append("hides what it is about")
    if big or size or re.search(r"\bthe \w+est\b", low): gap += 6; notes.append("extreme")
    if re.search(CAUSE, low) or line in d.answers: gap -= 14; notes.append("gives the answer away")
    things = lem & DRAWABLE; acts = {FORMS[t][0] for t in lows(ts) if t in FORMS} - REPORT - {"be", "have", "keep", "get", "make"}
    ruler = any(t.n and set(lows(ts[i + 1:i + 3])) & LENGTHS for i, t in enumerate(ts))
    look = (12 if d.main in things else 9) * bool(things) + 5 * (len(things) > 1) + 4 * bool(things and (acts or "fire" in things)) + 4 * bool(ruler or size) - 5 * len(lem & ABSTRACT)
    notes.append("drawable: " + (", ".join(sorted(things)) or "nothing"))
    if generic: gap = look = 0; notes = ["generic: says nothing about this subject"]
    part = {"word_economy": max(0, economy), "curiosity_gap": max(0, min(30, gap)), "frame1_visual": max(0, min(25, look))}
    if pat:
        op, tr, _ = pat; part["pattern_alignment"] = round(14 * op.get(opener(line), 0) / max(op.values()) + (6 * sum(tr.get(t, 0) for t in traits(line)) / sum(tr.values()) if tr else 0)); notes.append(f"opens like the '{opener(line)}' winners")
    if m := re.search(BANNED, low): bad.append(f'throat-clearing: "{m[0]}"')
    if n > 12: bad.append(f"{n} words, over 12")
    if (m := re.search(VAGUE, low)) and not any(t.n or singular(t) in DRAWABLE | MEASURED for t in ts): bad.append(f'vague superlative: "{m[0]}" with no number or object')
    total = sum(part.values()) if pat else round(sum(part.values()) / 80 * 100)
    return {"line": line, "words": n, "seconds": round(n / WPM * 60, 2), "score": total, "scores": part, "notes": notes, "disqualified": bad, "cue": round(4 * bool(size) + (min(6, math.log10(max(t.n for t in big))) if big else 0), 2)}


# ---------- the picture ----------
def on_screen(line, d, c):
    """2 to 4 words in capitals."""
    low = line.lower(); ts = tokens(line); ask = m[1].upper() if (m := re.search(r"\. (How\?|Why\?)$", line)) else ""; fits = lambda t: 2 <= len(t.split()) <= 4
    for i, t in enumerate(ts):
        unit = next((x for x in ts[i + 1:i + 3] if x.lower() in UNITS or singular(x) in DRAWABLE), None)
        if not t.n or t.n < 2 or t.year or not unit: continue
        before = " ".join(ts[max(0, i - 2):i]).lower(); hedge = next((h.upper() + " " for h in ("almost", "nearly", "about", "up to", "over") if before.endswith(h)), "")
        text = f"{hedge}{show(t.n)}{'+' if before.endswith('more than') else ''} {'DEAD' if unit.lower() == 'people' and re.search(r'kill|die', low) else unit.upper()}"
        if fits(text): return f"{text}. {ask}" if ask and fits(f"{text}. {ask}") else text
    first = line.split(". ")[0].split("? ")[0].rstrip(".?")
    for text in (*(t for rx, t in ((r"never seen again", "NEVER SEEN AGAIN"), (r"didn't believe", "THEY DIDN'T BELIEVE IT"), (r"nobody knows", "NOBODY KNOWS"), (r"nobody knew", "NOBODY KNEW")) if re.search(rx, low)),
                 first if ". " in line and re.search(NEGATION, first.lower()) and "legend" not in first else "", *(m[0] for m in re.finditer(r"\b(?:no|not a) (?!legend)\w+|\b(?:almost )?nothing (?!at)\w+|\b[\w']+ [\w']+ nothing\b", low)),
                 m[1] if (m := re.search(r"\bcall it (.+)\.$", low)) else "", f"{m[2]} {m[1]}" if (m := re.search(r"(\w+) as (?:tall|high|big|wide|long|deep) as an? (\w+-stor\w+) building", low)) else "",
                 m[1] if (m := re.search(r"\bthe (\w+est (?:\w+ ){0,2}?(?:ever|mine|hole|impact|place|sound|wave|lake|cave|mountain|animal|eruption|volcano))\b", low)) else ""):
        if fits(text): return text.upper()
    if c:
        digits = lambda ts: [show(t.n) if t.n and t.n > 1 and not t.year else t for t in ts]
        cut = next((i for i, t in enumerate(c.rest) if t in (",", ";")), len(c.rest)); end = [*(t for t in c.pre if re.search(r"n't$|^(never|not|almost|nearly|may|might|could|partly)$", t.lower())), *([] if c.base in ("be", "have") else [c.verb]), *digits(c.rest[:cut])]; lean = [t for t in end if t.lower() not in ("a", "an", "the", "any")]
        noun = c.core[-1] if c.many else c.head
        for text in (" ".join([c.name, *end]), " ".join([noun, *end]), " ".join([noun, *lean]), *((" ".join(end), " ".join(lean)) if c.head in DRAWABLE else ())):
            if fits(text) and not re.search(r"\b(its|their|it)\b", text): return text.upper() + ("?" if d.doubtful or line.startswith("What") else "")
    name = short_name(d.name).split(",")[0]
    for text in (name, f"{name} {d.main or ''}", f"{name}, {short_name(d.name).split(', ')[-1]}" if "," in short_name(d.name) else "", f"this is {name}" if name else "", f"the {d.main}" if d.main else ""):
        if fits(text): return text.upper()
    return "WATCH THIS"


def frame1(angle, line, d, c):
    """(what the first frame shows, tool)"""
    ts = tokens(line); stop = next((i for i, t in enumerate(ts) if re.fullmatch(NEGATION, t.lower())), len(ts))  # what the line denies is not drawn
    things = [t for t in dict.fromkeys(singular(x) for x in ts[:stop]) if t in DRAWABLE] or ([d.main] if d.main else []); rest = []
    if c and c.head in DRAWABLE and not line.startswith(("What", "Something")):
        for i, t in enumerate(c.rest):  # leave out the measurements: they go on the ruler
            before = c.rest[i - 1].lower() if i else ""; after = c.rest[i + 1] if i + 1 < len(c.rest) else tok("")
            if t in (",", ";"): break
            if (t.n and t.lower() != "one") or t.lower() in UNITS or (before in UNITS and t.lower() in ("of", "ago", "away", "wide", "deep", "tall", "high", "long", "thick", "old")): continue
            if t.lower() in ("only", "than", "more", "about", "almost", "nearly", "over", "around") and (after.n or after.lower() in ("than", "about", "almost", "more")): continue
            rest.append(t)
        while rest and rest[-1].lower() in PREPS | DETS | {"and", "about", "almost"}: rest.pop()
        if not c.aux: rest = [ing(FORMS[t.lower()][0]) if i and rest[i - 1].lower() == "and" and FORMS.get(t.lower(), ("", ""))[1] == c.kind else t for i, t in enumerate(rest)]  # flattening a forest and leaving no crater
        thing = "the " + " ".join(t for t in c.core if t.lower() not in DETS); what = f"{thing} {'with' if c.base == 'have' else '' if c.base == 'be' else c.verb if c.aux else ing(c.base)} {' '.join(rest)}"
        if re.search(NEGATION, " ".join(c.pre).lower()): what = thing
        if c.base in ("kill", "die"): what = f"{thing} at the moment it happens"
    elif m := re.match(r"(?:This is|These are|Something made) (the .+)\.$", line): what = m[1]
    elif re.search(r"\byou\b", line.lower()) and d.main: what = f"a person facing the {d.main_word}"
    else: what = " and the ".join(["the " + things[0], *things[1:2]]) if things else d.name or "the subject"
    what = re.sub(r"\s+", " ", what).strip(); what = what[0].upper() + what[1:]
    if d.main and d.main not in lemmas(what): what += f", with the {d.main_word} in the same frame"
    shot = {"scale": "low angle, so it towers over the frame", "contradiction": "the part that should not be possible lit brightest", "mystery": "close, with the cause left out of the picture",
            "stakes": "a tiny human figure in its path", "myth": "as an old storybook drawing that tears open to the real thing", "question": "stopped at its strangest moment", "quote": "seen from where the speaker stood"}[angle]
    num = next((f"{show(t.n)} {next(u for u in lows(ts[i + 1:i + 3]) if u in LENGTHS)}" for i, t in enumerate(ts) if t.n and set(lows(ts[i + 1:i + 3])) & LENGTHS - {"people"}), None)
    ref = re.sub(r"(Tower|Building|Khalifa|Everest|jet|field|skyscraper)s$", r"\1", d.giant) or "a person"; ref = ref if re.match(r"(a|the) |Mount", ref) else ("the " if ref[0].isupper() else "a ") + ref
    text = f"{what}, already happening in frame 0: {shot}. {ref[0].upper() + ref[1:]} beside it at true scale" + (f", {num} marked." if num else "."); scenic = lemmas(what) & SCENIC
    return text + (" Cold slate with amber accents." if lemmas(what) & UNDERGROUND else ""), "Hybrid" if scenic and num else "Blender" if scenic else "Remotion"


# ---------- the lab ----------
def quote_line(quote):
    """The quote as an opening line, untouched: all of it, or its first sentence."""
    s = re.sub(r"\s+", " ", quote).strip("“”\"«» "); return s if len(s.split()) <= 12 else sentences(s)[0]


def run(text, topic=False, kind="Short", quote=None):
    d = Input(text, topic); pat = patterns(kind); rows, seen = [], set()
    for angle, line, c, src in lines(d):
        if (angle, line) not in seen: seen.add((angle, line)); rows.append({"angle": angle, "clause": c, "source": src, **score(line, d, pat, src == GENERIC)})
    if quote: line = quote_line(quote); rows.append({"angle": "quote", "clause": next(iter(statements(line)), None), "source": quote, **score(line, d, pat)})
    order = lambda r: (-r["score"], r["words"], -r["cue"], list(ANGLES).index(r["angle"]), r["line"])
    plain = lambda r: re.sub(r"\b(once|really|actually|just) ", "", re.sub(r"^(the|these) ", "this ", r["line"].lower())); pools = []
    for a in ANGLES:  # per angle the six best lines, at most two from one sentence of the draft
        pool = []
        for r in sorted((r for r in rows if r["angle"] == a), key=lambda r: (bool(r["disqualified"]), *order(r))):
            if plain(r) not in map(plain, pool) and (topic or sum(x["source"] == r["source"] for x in pool) < 2): pool.append(r)
        pools.append(pool[:6] or [None])

    def worth(combo):
        """Six different lines, then as few rejected ones as possible, then the best line, then the total; a third hook from one sentence costs 8 points."""
        real = [r for r in combo if r]; same = 0 if topic else sum(max(0, n - 2) for n in Counter(r["source"] for r in real).values())
        good = [(r["score"], -r["words"], r["cue"]) for r in real if not r["disqualified"]]; return len(set(map(plain, real))), len(good), max(good, default=()), sum(g[0] for g in good) - 8 * same
    six = [r for r in max(product(*pools), key=worth) if r]
    for r in six: short = re.sub(r"^(the|a|an) ", "", r["line"].rstrip(".!?"), flags=re.I); r["on_screen"] = short.upper() if r["angle"] == "quote" and 2 <= len(short.split()) <= 4 else on_screen(r["line"], d, r["clause"]); r["frame1"], r["tool"] = frame1(r["angle"], r["line"], d, r["clause"])
    opening = score(d.sentences[0], d, pat) if d.sentences else None
    return {"six": six, "ranked": sorted((r for r in six if not r["disqualified"]), key=order), "rejected": list({r["line"]: r for r in sorted(rows, key=lambda r: (r["words"] > 12, *order(r))) if r["disqualified"]}.values()), "opening": opening, "patterns": pat, "input": d, "tried": len(rows)}


def why(a, b):
    """Why hook a beat hook b."""
    if not b: return "It is the only one that survived."
    d = {k.replace("_", " ").replace("frame1 visual", "first-frame visual"): a["scores"][k] - b["scores"][k] for k in a["scores"]}
    if a["score"] == b["score"]:
        return f"Tie at {a['score']}: " + (f"it uses fewer words ({a['words']} against {b['words']})." if a["words"] < b["words"] else f"same length, but a stronger scale cue ({a['cue']} against {b['cue']})." if a["cue"] > b["cue"] else "same length and scale cue, so the order of the angles decides.")
    up, down = [f"{k} (+{v})" for k, v in d.items() if v > 0], [f"{k} ({v})" for k, v in d.items() if v < 0]
    return f"It leads by {a['score'] - b['score']} on " + ", ".join(up) + (f", although it loses on {', '.join(down)}" if down else "") + "."


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("source", help="a film in night1/, a script file, or a topic line"); p.add_argument("--slug"); p.add_argument("--long", action="store_true")
    a = p.parse_args(); src = a.source.strip(); topic = False

    def wrong(m): print("STOPPED:", m, file=sys.stderr); sys.exit(2)
    if "afterhourslore" in re.sub(r"\W", "", src.lower()): wrong("AfterHoursLore is not handled here")
    path = next((f for f in (ROOT / "night1" / src / "script.txt", ROOT / src / "script.txt") if re.fullmatch(r"[a-z0-9_-]+", src) and f.is_file()), Path(src))
    if len(src) < 250 and path.is_file():
        full = path.resolve(); inside = full.is_relative_to(ROOT)
        if off_limits(full) or (inside and full.relative_to(ROOT).parts[0] not in OURS): wrong(f"{src} does not belong to StrataCurious")
        text = path.read_text(encoding="utf8"); slug = a.slug or (full.parent.name if full.stem == "script" else full.stem); origin = full.relative_to(ROOT).as_posix() if inside else full.name
    elif " " in src and not re.search(r"\.(txt|md)$", src): text, topic, origin = src, True, "topic line"; slug = a.slug or re.sub(r"[^a-z0-9]", "", re.split(r"[:,]", src)[0].lower())[:20]
    else: wrong(f"no draft found for {src!r}")
    slug = re.sub(r"[^a-z0-9_-]", "", slug.lower()); quote = who = None
    if not topic:
        try: parts = roles.parse(text)
        except SystemExit as e: wrong(str(e).removeprefix("STOPPED: "))
        if parts and parts[0][0] == "quote": who, quote = parts[0][1:]
        text = "\n\n".join(p for role, _, p in parts if role == "narrator")
    if not slug or not text.strip(): wrong("nothing to work with")
    r = run(text, topic, "Long-form" if a.long else "Short", quote); ranked, pat, o = r["ranked"], r["patterns"], r["opening"]; win, second = (ranked + [None, None])[:2]
    STAGING.mkdir(parents=True, exist_ok=True); out, log = STAGING / f"selected_hook_{slug}.json", STAGING / f"hook_lab_{slug}.md"
    L = [f"# Hook Lab: {slug}", "", f"**Committed:** \"{win['line']}\" ({ANGLES[win['angle']]}, {win['score']}/100)" if win else "**Nothing committed:** no hook survived.", ""]
    if win and win["score"] < WEAK: L += [f"**Weak:** under {WEAK} points. {'A topic line gives little to work with: run the lab again on the finished script.' if topic else 'The draft has no short, concrete, surprising sentence.'}", ""]
    if win: L += [why(win, second) + (f" Runner-up: \"{second['line']}\" ({second['score']})." if second else ""), ""]
    L += [f"Source: {origin}. {r['tried']} lines tried, best one per angle kept. " + (f"Pattern data: {pat[2]} {'long-form' if a.long else 'Short'} outliers in `out/research/winning_patterns.md`." if pat else "No usable `winning_patterns.md`: scored out of 80 and scaled to 100."), "",
          "| Angle | Spoken line | Words | Seconds | On screen | Economy /25 | Curiosity /30 | Frame 1 /25 | Pattern /20 | Total |", "|---|---|---|---|---|---|---|---|---|---|"]
    for h in r["six"]:
        q, b = h["scores"], "**" * (h is win); L.append(f"| {ANGLES[h['angle']]} | {b}{h['line']}{b} | {h['words']} | {h['seconds']:.1f} | {h['on_screen']} | {q['word_economy']} | {q['curiosity_gap']} | {q['frame1_visual']} | {q.get('pattern_alignment', '-')} | {'rejected' if h['disqualified'] else h['score']} |")
    if o: L += ["", f"The draft opens with: \"{o['line']}\" ({o['words']} words, {o['seconds']:.1f} s) " + (f"and would be rejected: {'; '.join(o['disqualified'])}." if o["disqualified"] else f"and scores {o['score']}.")]
    L += ["", "## First frame and reasons", ""] + [f"- **{ANGLES[h['angle']]}** ({h['tool']}): {h['frame1']} _{'; '.join(h['notes'])}._ From: \"{h['source']}\"" for h in r["six"]]
    L += ["", "## Disqualified", ""] + ([f"- \"{h['line']}\" ({'; '.join(h['disqualified'])})" for h in r["rejected"][:12]] or ["- none"]) + ([f"- and {len(r['rejected']) - 12} more"] if len(r["rejected"]) > 12 else [])
    log.write_text("\n".join(L) + "\n", encoding="utf8")
    if not win: out.unlink(missing_ok=True); print(f"NO HOOK: nothing survived, see {log.relative_to(ROOT).as_posix()}"); sys.exit(1)
    data = {"channel": "StrataCurious", "slug": slug, "format": "long" if a.long else "short", "angle": ANGLES[win["angle"]], "spoken_line": win["line"], "words": win["words"], "seconds": win["seconds"], "on_screen_text": win["on_screen"], "voice_role": "quote" if win["angle"] == "quote" else "narrator",
            "frame1_visual": win["frame1"], "tool": win["tool"], "score": win["score"], "scores": win["scores"], "source": origin, "based_on": win["source"], "facts": "unchecked topic line: verify before recording" if topic else "taken from the draft",
            "draft_opening": o and o["line"], "weak": win["score"] < WEAK, "runner_up": second and {"spoken_line": second["line"], "score": second["score"]}, "log": log.relative_to(ROOT).as_posix()}
    tmp = out.with_suffix(".tmp"); tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf8"); tmp.replace(out)
    print(f"COMMITTED {out.relative_to(ROOT).as_posix()}\n  {win['score']}/100  {ANGLES[win['angle']]}: \"{win['line']}\"  [{win['on_screen']}]\n  {why(win, second)}" + (f"\n  WEAK: under {WEAK} points" if win["score"] < WEAK else "")
          + (f"\n  The quote wins: {who or 'the witness'} speaks this line in a second voice." if win["angle"] == "quote" else "\n  The quote does not win: take its paragraph and \"cast\" out, this film opens with the narrator." if quote else ""))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); sys.stderr.reconfigure(encoding="utf8")
    main()
