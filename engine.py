"""Guan Dan card rules: classifying, comparing and generating combinations.

A card is an int 0..107 (two 54-card decks).
  k = card % 54;  k < 52 -> rank = k // 4 + 2 (2..14, 14 = Ace), suit = k % 4
  k == 52 -> small joker, k == 53 -> big joker
Suits: 0 spade, 1 heart, 2 club, 3 diamond.
The two hearts of the current level are wild ("feng ren pei").
"""
from collections import namedtuple

SMALL, BIG = 16, 17
LEVEL_VALUE = 15
HEART = 1

# type: single pair triple full straight tube plate bomb sf jokers
# key:  comparison value inside a type;  tier: 0 for non-bombs, else bomb power
# cards: ids in display order;  wild: {card id: (rank, suit or None)}
Combo = namedtuple("Combo", "type key tier cards wild")


_RANK = [k // 4 + 2 if k < 52 else SMALL if k == 52 else BIG for k in range(54)] * 2
_SUIT = [k % 4 if k < 52 else None for k in range(54)] * 2
rank = _RANK.__getitem__                # looked up millions of times by the bots
suit = _SUIT.__getitem__


def value_of_rank(r, level):
    return LEVEL_VALUE if r == level else r


def value(c, level):
    return value_of_rank(rank(c), level)


def is_wild(c, level):
    return _RANK[c] == level and _SUIT[c] == HEART


def sort_hand(cards, level):
    return sorted(cards, key=lambda c: (-value(c, level), suit(c) or 0, c))


def bomb_tier(n):
    """Bomb power by size. A straight flush (5.5) sits between five and six."""
    return float(n)


SF_TIER = 5.5
JOKER_TIER = 100.0


def _seq_ranks(start, length):
    """Natural ranks of a run. start 1 means the Ace plays low."""
    return [14 if r == 1 else r for r in range(start, start + length)]


def _split(cards, level):
    wild = [c for c in cards if is_wild(c, level)]
    rest = [c for c in cards if not is_wild(c, level)]
    return wild, rest


def _by_rank(cards):
    d = {}
    for c in cards:
        d.setdefault(rank(c), []).append(c)
    return d


def _fill(slots, groups, wilds):
    """Arrange cards into (rank, count) slots, using wilds for the gaps."""
    out, mapping, w = [], {}, list(wilds)
    for r, n in slots:
        have = groups.get(r, [])[:n]
        out += have
        for _ in range(n - len(have)):
            c = w.pop()
            out.append(c)
            mapping[c] = (r, None)
    return out, mapping


def classify(cards, level):
    """All distinct ways to read `cards`, strongest first. [] if illegal."""
    n = len(cards)
    if n == 0 or len(set(cards)) != n:
        return []
    wild, rest = _split(cards, level)
    w = len(wild)
    g = _by_rank(rest)
    out = []

    # Same-rank groups
    if len(g) <= 1:
        r = next(iter(g)) if g else level
        joker = r >= SMALL
        if not (joker and w):
            mapping = {c: (r, None) for c in wild} if r != level else {}
            ordered = rest + wild
            v = value_of_rank(r, level)
            if n <= 3 and not (joker and n > 2):
                out.append(Combo(("single", "pair", "triple")[n - 1], v, 0, ordered, mapping))
            elif n >= 4 and not joker:
                out.append(Combo("bomb", v, bomb_tier(n), ordered, mapping))
    if n == 4 and len(g.get(SMALL, [])) == 2 and len(g.get(BIG, [])) == 2:
        return [Combo("jokers", 99, JOKER_TIER, g[BIG] + g[SMALL], {})]

    has_joker = SMALL in g or BIG in g

    if n == 5:
        # Full house. A pair of matching jokers may be the pair.
        pool = set(g) | {level}
        for t in pool:
            if t >= SMALL or len(g.get(t, [])) > 3:
                continue
            for p in pool:
                if p == t or len(g.get(p, [])) > 2:
                    continue
                if any(r not in (t, p) for r in g):
                    continue
                if p >= SMALL and len(g[p]) != 2:
                    continue
                ordered, m = _fill([(t, 3), (p, 2)], g, wild)
                m = {c: x for c, x in m.items() if x[0] != level}
                out.append(Combo("full", value_of_rank(t, level), 0, ordered, m))

    if not has_joker:
        if n == 5:
            for start in range(10, 0, -1):
                rs = _seq_ranks(start, 5)
                if all(r in rs and len(cs) == 1 for r, cs in g.items()):
                    ordered, m = _fill([(r, 1) for r in rs], g, wild)
                    suits = {suit(c) for c in rest}
                    if len(suits) == 1:
                        s = suits.pop()
                        m = {c: (r, s) for c, (r, _) in m.items()}
                        out.append(Combo("sf", start + 4, SF_TIER, ordered, m))
                    else:
                        out.append(Combo("straight", start + 4, 0, ordered, m))
        if n == 6:
            for name, length, each in (("tube", 3, 2), ("plate", 2, 3)):
                for start in range(15 - length, 0, -1):
                    rs = _seq_ranks(start, length)
                    if all(r in rs and len(cs) <= each for r, cs in g.items()):
                        ordered, m = _fill([(r, each) for r in rs], g, wild)
                        out.append(Combo(name, start + length - 1, 0, ordered, m))

    # Keep only the best reading of each type; a bomb reading wins outright.
    best = {}
    for c in out:
        if c.type not in best or c.key > best[c.type].key:
            best[c.type] = c
    res = sorted(best.values(), key=lambda c: (-c.tier, -c.key))
    if res and res[0].tier:
        return res[:1]
    return res


def beats(a, b):
    """True if combo a can be played on combo b (b None = leading)."""
    if b is None:
        return True
    if a.tier != b.tier:
        return a.tier > b.tier
    return a.type == b.type and a.key > b.key


def readings(cards, level, current=None):
    """Legal readings of `cards` against the current combo."""
    return [c for c in classify(cards, level) if beats(c, current)]


# ---------------------------------------------------------------- generation
_RUN5 = [0] + [sum(1 << r for r in _seq_ranks(s, 5)) for s in range(1, 11)]


def straight_flushes(hand, level):
    """Every straight flush in the hand; those using fewer wilds come first."""
    wild, rest = _split(hand, level)
    by = {}
    for c in rest:
        if rank(c) < SMALL:
            by.setdefault((suit(c), rank(c)), c)
    held = [0] * 4                      # one bit per rank, for each suit
    for s, r in by:
        held[s] |= 1 << r
    out, seen = [], set()
    for s in range(4):
        for start in range(10, 0, -1):
            have = held[s] & _RUN5[start]
            missing = 5 - bin(have).count("1")
            if missing > len(wild) or have in seen:
                continue
            # A wild at the low end reads better at the high end, so take the
            # highest run with these cards and skip repeats of them.
            seen.add(have)
            top = next(t for t in range(10, 0, -1) if not have & ~_RUN5[t])
            spare, cards, mapping = list(wild[:missing]), [], {}
            for r in _seq_ranks(top, 5):
                if have >> r & 1:
                    cards.append(by[s, r])
                else:
                    cards.append(spare.pop())
                    mapping[cards[-1]] = (r, s)
            out.append(Combo("sf", top + 4, SF_TIER, cards, mapping))
        seen.clear()
    out.sort(key=lambda c: (len(c.wild), -c.key))
    return out


def generate(hand, level, current=None):
    """Representative legal moves (one card choice per distinct shape)."""
    wild, rest = _split(hand, level)
    W = len(wild)
    g = _by_rank(rest)
    # Within a rank, spend cards that are not part of a straight flush first.
    sf = straight_flushes(hand, level)
    keep = {c for f in sf if not f.wild for c in f.cards}
    for r in g:
        g[r].sort(key=lambda c: (c in keep, c))
    out = []

    def add(cards):
        for c in classify(cards, level)[:1]:
            if beats(c, current):
                out.append(c)

    want = current.type if current and not current.tier else None
    lead = current is None

    def group(r, n):
        have = g.get(r, [])
        need = max(0, n - len(have))
        if need > W or (need and r >= SMALL):
            return None
        return have[:n] + wild[:need]

    normal = [r for r in range(2, 15) if r in g]
    if W and level not in g:
        normal.append(level)
    jokers = [r for r in (SMALL, BIG) if r in g]

    for r in normal + jokers:
        c = len(g.get(r, []))
        if (lead or want == "single") and c:
            add(g[r][:1])
        if (lead or want == "pair") and c + W >= 2 and (r < SMALL or c == 2):
            add(group(r, 2))
        if (lead or want == "triple") and r < SMALL and c + W >= 3:
            add(group(r, 3))
        if r < SMALL:
            for n in range(max(4, c), c + W + 1):
                add(group(r, n))
            if c > 4:
                for n in range(4, c):
                    add(g[r][:n])
    if (lead or want == "single") and W and level not in g:
        add(wild[:1])

    if lead or want == "full":
        for t in normal:
            ct = len(g.get(t, []))
            if ct + W < 3:
                continue
            trip = group(t, 3)
            left = [x for x in wild if x not in trip]
            pairs = []
            for p in normal + jokers:
                if p == t:
                    continue
                cp = len(g.get(p, []))
                if cp >= 2:
                    pairs.append((cp - 2 + value_of_rank(p, level) / 10, g[p][:2]))
                elif cp == 1 and p < SMALL and left:
                    pairs.append((3 + p / 10, g[p][:1] + left[:1]))
            pairs.sort(key=lambda x: x[0])
            for _, p in pairs[:3]:
                add(trip + p)

    def runs(length, each):
        for start in range(1, 16 - length):
            rs = _seq_ranks(start, length)
            need = sum(max(0, each - len(g.get(r, []))) for r in rs)
            if need > W:
                continue
            cards = [c for r in rs for c in g.get(r, [])[:each]]
            if each == 1 and len({suit(c) for c in cards}) == 1:
                for i, r in enumerate([r for r in rs if r in g]):
                    alt = [c for c in g[r] if suit(c) != suit(cards[i])]
                    if alt:
                        cards[i] = alt[0]
                        break
                else:
                    continue
            add(cards + wild[:need])

    if lead or want == "straight":
        runs(5, 1)
    if lead or want == "tube":
        runs(3, 2)
    if lead or want == "plate":
        runs(2, 3)

    for f in sf:
        if beats(f, current):
            out.append(f)
    if len(g.get(SMALL, [])) == 2 and len(g.get(BIG, [])) == 2:
        add(g[BIG] + g[SMALL])

    seen, uniq = set(), []
    for c in out:
        k = frozenset(c.cards)
        if k not in seen:
            seen.add(k)
            uniq.append(c)
    return uniq
