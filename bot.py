"""Planning a hand: how to split it so that few turns are needed to go out.

Auto group and Hint use the plan directly. The bots feed it to brain.py, which
judges their moves.
"""
from functools import lru_cache

from engine import (BIG, LEVEL_VALUE, SMALL, Combo, classify, generate, is_wild,
                    rank, straight_flushes, value, value_of_rank)

# Cost of holding one combination: about 1 turn for weak ones, near 0 for
# ones that win their trick back, negative for bombs.
SINGLE = {11: .95, 12: .9, 13: .8, 14: .6, 15: .4, SMALL: .15, BIG: -.1}
PAIR = {11: .95, 12: .85, 13: .7, 14: .45, 15: .25, SMALL: .05, BIG: -.15}
TRIPLE = {11: .85, 12: .75, 13: .6, 14: .4, 15: .2}


def _bomb(n):
    return -.8 - .3 * (n - 4)


def _leaf(counts, level, wilds):
    """Cost of ranks 2..14 held only as singles, pairs, triples and bombs."""
    total, trips, pairs, singles = 0.0, [], [], []
    bombs = 0
    for i, c in enumerate(counts):
        if not c:
            continue
        v = value_of_rank(i + 2, level)
        if c >= 4:
            total += _bomb(c)
            bombs += 1
        elif c == 3:
            trips.append(v)
        elif c == 2:
            pairs.append(v)
        else:
            singles.append(v)
    for _ in range(wilds):
        if trips:                       # a wild turns a triple into a bomb
            trips.remove(max(trips))
            total += _bomb(4)
            bombs += 1
        elif bombs:
            total -= .3
        elif pairs:
            v = max(pairs)
            pairs.remove(v)
            trips.append(v)
        elif singles:
            v = max(singles)
            singles.remove(v)
            pairs.append(v)
        else:
            total += SINGLE[LEVEL_VALUE]
    pairs.sort()
    free = len(trips)
    total += sum(TRIPLE.get(v, .92) for v in trips)
    total += sum(PAIR.get(v, 1.0) for v in pairs[free:])
    total += sum(SINGLE.get(v, 1.0) for v in singles)
    return total


_RUNS = []
for _s in range(1, 11):
    _RUNS.append(("straight", _s + 4, [14 if r == 1 else r for r in range(_s, _s + 5)], 1, .93))
for _s in range(1, 13):
    _RUNS.append(("tube", _s + 2, [14 if r == 1 else r for r in range(_s, _s + 3)], 2, .85))
for _s in range(1, 14):
    _RUNS.append(("plate", _s + 1, [14 if r == 1 else r for r in range(_s, _s + 2)], 3, .75))


@lru_cache(maxsize=60000)
def _split(counts, level, wilds, first, depth):
    """Best (cost, runs used) for these rank counts."""
    best = (_leaf(counts, level, wilds), ())
    if depth == 0:
        return best
    for i in range(first, len(_RUNS)):
        _, top, ranks, each, cost = _RUNS[i]
        for r in ranks:
            if counts[r - 2] < each:
                break
        else:
            c = list(counts)
            for r in ranks:
                c[r - 2] -= each
            sub = _split(tuple(c), level, wilds, i, depth - 1)
            total = sub[0] + cost - .02 * max(0, top - 10)
            if total < best[0] - 1e-9:
                best = (total, (i,) + sub[1])
    return best


def _counts(cards):
    c = [0] * 13
    for x in cards:
        c[rank(x) - 2] += 1
    return tuple(c)


def _plan(hand, level):
    """(cost, straight flushes used, runs used) of the best split found."""
    jokers = [c for c in hand if rank(c) >= SMALL]
    rest = [c for c in hand if rank(c) < SMALL]
    s = sum(rank(c) == SMALL for c in jokers)
    b = len(jokers) - s
    if s == 2 and b == 2:
        base = -2.0
    else:
        base = (PAIR if s == 2 else SINGLE)[SMALL] * bool(s) \
            + (PAIR if b == 2 else SINGLE)[BIG] * bool(b)

    def tail(cards):
        wild = sum(is_wild(c, level) for c in cards)
        return _split(_counts([c for c in cards if not is_wild(c, level)]), level, wild, 0, 3)

    cost, runs = tail(rest)
    best = (cost, (), runs)
    flushes = straight_flushes(rest, level)[:8]
    for i, f in enumerate(flushes):
        left = [c for c in rest if c not in f.cards]
        cost, runs = tail(left)
        cost -= 1.15
        if cost < best[0]:
            best = (cost, (f,), runs)
        for h in flushes[i + 1:]:
            if set(f.cards) & set(h.cards):
                continue
            cost, runs = tail([c for c in left if c not in h.cards])
            cost -= 2.3
            if cost < best[0]:
                best = (cost, (f, h), runs)
    return best[0] + base, best[1], best[2]


def hand_cost(hand, level):
    return _plan(hand, level)[0] if hand else -5.0


def groups(hand, level):
    """The planned split as actual combos."""
    if not hand:
        return []
    _, flushes, runs = _plan(hand, level)
    left = list(hand)
    out = []

    def take(cards):
        c = classify(cards, level)
        out.append(c[0])
        for x in cards:
            left.remove(x)

    for f in flushes:
        out.append(f)
        for x in f.cards:
            left.remove(x)
    for i in runs:
        _, _, ranks, each, _ = _RUNS[i]
        cards = []
        for r in ranks:
            cards += [c for c in left if rank(c) == r and not is_wild(c, level)][:each]
        take(cards)
    if sum(rank(c) >= SMALL for c in left) == 4:
        take([c for c in left if rank(c) >= SMALL])
    wild = [c for c in left if is_wild(c, level)]
    by = {}
    for c in left:
        if c not in wild:
            by.setdefault(rank(c), []).append(c)
    for w in wild:                      # same priorities as _leaf
        def pick(n):
            rs = [r for r in by if len(by[r]) == n and r < SMALL]
            return max(rs, key=lambda r: value_of_rank(r, level)) if rs else None
        big = [r for r in by if len(by[r]) >= 4]
        r = pick(3) or (big[0] if big else None) or pick(2) or pick(1)
        by.setdefault(r or level, []).append(w)
    trips = sorted((r for r in by if len(by[r]) == 3), key=lambda r: value_of_rank(r, level))
    pairs = sorted((r for r in by if len(by[r]) == 2), key=lambda r: value_of_rank(r, level))
    for t in trips:
        take(by.pop(t) + (by.pop(pairs.pop(0)) if pairs else []))
    for cards in list(by.values()):
        take(cards)
    return out


@lru_cache(maxsize=20000)
def _outline(hand, level):
    return hand_cost(hand, level), [(g.type, g.key, len(g.cards)) for g in groups(hand, level)]


def outline(hand, level):
    """(cost, [(type, key, cards) of each planned group]), remembered between turns."""
    return _outline(tuple(hand), level)


def choose_return(hand, level, options):
    """Tribute card to give back: whichever leaves the best hand."""
    return min(options, key=lambda c: (round(hand_cost([x for x in hand if x != c], level), 3),
                                       value(c, level)))


def hints(hand, level, current):
    """Suggested moves for a human, most natural first."""
    if current is None:
        gs = groups(hand, level)
        return sorted(gs, key=lambda g: (g.tier, g.key - .7 * len(g.cards)))
    base = hand_cost(hand, level)
    scored = []
    for m in generate(hand, level, current):
        after = hand_cost([c for c in hand if c not in m.cards], level)
        scored.append((bool(m.tier), after - base + .04 * m.key + .05 * m.tier, m))
    scored.sort(key=lambda x: x[:2])
    return [m for _, _, m in scored]
