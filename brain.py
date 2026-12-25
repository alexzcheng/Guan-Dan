"""The bots' judgement: a small neural network that learned by self-play.

For each legal move it looks at the hand that would be left, how that hand
splits into combinations, which cards nobody has seen yet and how close
everyone is to going out, and predicts how many levels the move will win.
It only uses what a player at the table could know: its own cards, the cards
already played and how many each player has left.

tools/bot/ holds the simulator that trained it. The numbering of the inputs
below has to match net.h there.
"""
import sys
from array import array
from operator import mul
from pathlib import Path

import bot
from engine import BIG, LEVEL_VALUE, SMALL, generate, is_wild, rank, value_of_rank

H1, H2, INPUTS = 128, 64, 439
TYPES = ("single", "pair", "triple", "full", "straight", "tube", "plate", "bomb", "sf", "jokers")
NUMBER = {t: i for i, t in enumerate(TYPES)}
RUN = {"straight": (5, 1), "tube": (3, 2), "plate": (2, 3)}
RANKS = range(2, 15)
UNSEEN, COUNTS, REL, KIND, KEY, SIZE, OUT, LED, BOMBS = 13, 89, 134, 138, 148, 164, 168, 173, 194
HAND, LEFT, M_KIND, M_KEY, M_SIZE, M_WILD = 198, 273, 301, 312, 328, 332
TURNS, GROUPS, COST, SURE, LOSE, UNBEATEN, TOP_BOMB, HIGHER = 334, 349, 395, 419, 424, 433, 434, 435
# How many of each kind of planned group are told apart, and where they start.
GROUP_CAPS = (5, 4, 3, 4, 3, 2, 3, 2, 3, 3, 2, 2, 3, 2, 2, 2, 1)
GROUP_AT = [GROUPS + sum(GROUP_CAPS[:i]) for i in range(len(GROUP_CAPS))]


def _load():
    """Weights are 16-bit numbers; each block starts with its own scale."""
    raw = Path(__file__).with_name("brain.bin").read_bytes()
    out, at = [], 0
    for rows, cols in ((INPUTS, H1), (1, H1), (H2, H1), (1, H2), (1, H2), (1, 1)):
        scale, ints = array("f", raw[at:at + 4]), array("h", raw[at + 4:at + 4 + 2 * rows * cols])
        if sys.byteorder == "big":
            scale.byteswap()
            ints.byteswap()
        at += 4 + 2 * rows * cols
        flat = [x * scale[0] for x in ints]
        out.append([flat[i * cols:(i + 1) * cols] for i in range(rows)])
    return out


W1, (B1,), W2, (B2,), (W3,), ((B3,),) = _load()
LAYER2 = list(zip(W2, B2, W3))


def _add(base, active):
    return [sum(c) for c in zip(base, *[W1[i] for i in active])]


def _value(acc):
    h = [x if x > 0 else 0.0 for x in acc]
    total = B3
    for row, b, w in LAYER2:
        s = sum(map(mul, row, h), b)
        if s > 0:
            total += s * w
    return total


def _bucket(n):
    return n if n <= 10 else 11 if n <= 13 else 12 if n <= 17 else 13 if n <= 22 else 14


class View:
    """Everything the player in `seat` may know, plus the cards nobody has seen."""

    def __init__(self, game, seat):
        self.hand, self.level, self.current = game.hands[seat], game.level, game.current
        self.counts = [len(game.hands[(seat + i) % 4]) for i in (1, 2, 3)]
        self.relation = 0 if game.current is None else (game.owner - seat) % 4
        self.out = [(s - seat) % 4 for s in game.order]
        self.led = [game.led[(seat + i) % 4] for i in (1, 2, 3)]
        left = [0, 0] + [8] * 13 + [0, 2, 2]
        left[self.level] = 6
        self.wilds = 2
        for c in game.played + self.hand:
            if is_wild(c, self.level):
                self.wilds -= 1
            else:
                left[rank(c)] -= 1
        self.left = left
        # (strength, how many are unseen, rank) for groups of equal cards
        self.strength = [(value_of_rank(r, self.level), n, r) for r, n in enumerate(left) if n]
        self._beatable = {}

    def beatable(self, kind, key):
        """Could the unseen cards make something higher of the same kind?"""
        k = (kind, key)
        if k not in self._beatable:
            self._beatable[k] = self._can_beat(kind, key)
        return self._beatable[k]

    def _can_beat(self, kind, key):
        w = self.wilds
        if kind == "single":
            return (key < LEVEL_VALUE and w > 0) or any(v > key for v, _, _ in self.strength)
        if kind == "pair":
            return (key < LEVEL_VALUE and w == 2) or \
                any(v > key and n + (w if r < SMALL else 0) >= 2 for v, n, r in self.strength)
        if kind in ("triple", "full"):
            return any(v > key and r < SMALL and n + w >= 3 for v, n, r in self.strength)
        length, each = RUN[kind]
        return any(sum(max(0, each - self.left[14 if r == 1 else r])
                       for r in range(top - length + 1, top + 1)) <= w
                   for top in range(key + 1, 15))

    def bigger_bomb(self, m):
        if m.type == "jokers":
            return False
        if self.left[SMALL] == 2 and self.left[BIG] == 2:
            return True
        return any(n + self.wilds >= 4 and (n + self.wilds > m.tier or (
            m.type == "bomb" and n + self.wilds == m.tier and v > m.key))
            for v, n, r in self.strength if r < SMALL)

    def higher(self, m):
        if m.type == "single":
            return sum(n for v, n, _ in self.strength if v > m.key) + \
                (self.wilds if m.key < LEVEL_VALUE else 0)
        if m.type == "pair":
            return sum(v > m.key and n >= 2 for v, n, _ in self.strength)
        if m.type in ("triple", "full"):
            return sum(v > m.key and n >= 3 and r < SMALL for v, n, r in self.strength)
        return 0

    def situation(self):
        """Inputs that are the same whatever this player does."""
        f, left = [self.level - 2], self.left
        for r in RANKS:
            f += [UNSEEN + 5 * (r - 2) + i for i, need in enumerate((1, 2, 3, 4, 6)) if left[r] >= need]
        f += range(78, 78 + min(5, left[self.level]))
        for at, n in ((83, self.wilds), (85, left[SMALL]), (87, left[BIG])):
            f += range(at, at + n)
        f += [COUNTS + 15 * i + _bucket(n) for i, n in enumerate(self.counts)]
        f.append(REL + self.relation)
        c = self.current
        if c:
            f.append(KIND + NUMBER[c.type])
            if c.type != "jokers":
                f.append(KEY + c.key - 2)
            if c.type == "bomb":
                f.append(SIZE + min(3, len(c.cards) - 4))
        for i, who in enumerate(self.out):
            f.append(OUT + ((1 if i else 0) if who == 2 else 2 if who == 1 else 3))
            if i == 0 and who != 2:
                f.append(OUT + 4)
        f += [LED + 7 * i + NUMBER[t] for i, t in enumerate(self.led) if t]
        fours = sum(left[r] >= 4 for r in RANKS)
        return f + [BOMBS + i for i, need in enumerate((1, 2, 4, 7)) if fours >= need]

    def outcome(self, m, rest):
        """Inputs describing move `m` (None = pass) and the cards it leaves."""
        f, level = [], self.level
        have, wilds = [0] * 18, 0
        for c in rest:
            if is_wild(c, level):
                wilds += 1
            else:
                have[rank(c)] += 1
        for r in RANKS:
            if have[r]:
                f += range(HAND + 5 * (r - 2), HAND + 5 * (r - 2) + min(5, have[r]))
        for at, n in ((263, min(4, have[level])), (267, wilds), (269, have[SMALL]), (271, have[BIG])):
            f += range(at, at + n)
        f.append(LEFT + len(rest))
        if m is None:
            f.append(M_KIND + 10)
        else:
            f.append(M_KIND + NUMBER[m.type])
            if m.type != "jokers":
                f.append(M_KEY + m.key - 2)
            if m.type == "bomb":
                f.append(M_SIZE + min(3, len(m.cards) - 4))
            f += range(M_WILD, M_WILD + sum(is_wild(c, level) for c in m.cards))
            if m.tier:
                if not self.bigger_bomb(m):
                    f.append(TOP_BOMB)
            else:
                if not self.beatable(m.type, m.key):
                    f.append(UNBEATEN)
                n = self.higher(m)
                f += [HIGHER + i for i, need in enumerate((1, 2, 4, 8)) if n >= need]
        cost, plan = bot.outline(rest, level)
        f.append(TURNS + min(14, len(plan)))
        kinds, lose, sure = [0] * 17, 0, 0
        for kind, key, size in plan:
            t = NUMBER[kind]
            if t < 7:
                if self.beatable(kind, key):
                    lose += 1
                else:
                    sure += 1
            if t < 2:
                kinds[3 * t + (0 if key <= 10 else 1 if key < LEVEL_VALUE else 2)] += 1
            elif t < 4:
                kinds[6 + (key >= 12)] += 1
                kinds[8] += t == 3
            elif t < 7:
                kinds[5 + t] += 1
            else:
                kinds[14 if kind == "sf" else 16 if kind == "jokers" else {4: 12, 5: 13}.get(size, 15)] += 1
        for at, cap, n in zip(GROUP_AT, GROUP_CAPS, kinds):
            if n:
                f += range(at, at + min(cap, n))
        f.append(COST + max(0, min(23, int((cost + 6) // .75))))
        f += range(SURE, SURE + min(5, sure))
        f.append(LOSE + min(8, lose))
        return f


def weigh(game, seat):
    """[(expected result, move)] for every sensible move; None means pass."""
    view = View(game, seat)
    moves = generate(view.hand, view.level, view.current)
    if view.current is not None:
        moves.append(None)
    base = _add(B1, view.situation())
    out = []
    for m in moves:
        gone = set(m.cards) if m else ()
        rest = [c for c in view.hand if c not in gone]
        out.append((_value(_add(base, view.outcome(m, rest))), m))
    return out


def choose(game, seat):
    """The move to make: a Combo, or None to pass."""
    hand = game.hands[seat]
    moves = generate(hand, game.level, game.current)
    for m in moves:
        if len(m.cards) == len(hand):
            return m                    # going out is always right
    if not moves:
        return None
    return max(weigh(game, seat), key=lambda x: x[0])[1]
