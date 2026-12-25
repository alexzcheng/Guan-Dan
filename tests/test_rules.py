import os
import random
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bot
import engine as e
import game

SUITS = "SHCD"
NAMES = {"J": 11, "Q": 12, "K": 13, "A": 14, "T": 10}


def cards(text):
    """'H5 S5 sj bj' -> ids; a repeated card uses the second deck."""
    out = []
    for t in text.split():
        if t in ("sj", "bj"):
            k = 52 if t == "sj" else 53
        else:
            r = NAMES.get(t[1]) or int(t[1])
            k = (r - 2) * 4 + SUITS.index(t[0])
        out.append(k + 54 if k in out else k)
    return out


def kind(text, level=2):
    r = e.classify(cards(text), level)
    return (r[0].type, r[0].key) if r else None


class Classify(unittest.TestCase):
    def check(self, text, want, level=2):
        self.assertEqual(kind(text, level), want, text)

    def test_basic(self):
        self.check("S3", ("single", 3))
        self.check("S2", ("single", 15))
        self.check("bj", ("single", 17))
        self.check("S3 D3", ("pair", 3))
        self.check("sj sj", ("pair", 16))
        self.check("sj bj", None)
        self.check("S3 D4", None)
        self.check("S3 D3 C3", ("triple", 3))
        self.check("S3 D3 C3 S9 D9", ("full", 3))
        self.check("S3 D3 C3 sj sj", ("full", 3))
        self.check("S3 D3 C3 sj bj", None)

    def test_runs(self):
        self.check("SA D2 C3 S4 S5", ("straight", 5))
        self.check("ST DJ CQ SK SA", ("straight", 14))
        self.check("SJ DQ CK SA S2", None)
        self.check("S3 D4 C5 S6 S7 S8", None)
        self.check("SA DA S2 D2 S3 D3", ("tube", 3))
        self.check("SQ DQ SK DK SA DA", ("tube", 14))
        self.check("SK DK SA DA S2 D2", None)
        self.check("SA DA CA S2 D2 C2", ("plate", 2))
        self.check("SK DK CK SA DA CA", ("plate", 14))
        self.check("S5 S6 S7 S8 S9", ("sf", 9))

    def test_level_card_in_run_is_natural(self):
        self.check("S5 D6 C7 S8 S9", ("straight", 9), level=7)

    def test_wild(self):
        self.check("H2", ("single", 15))
        self.check("H2 S9", ("pair", 9))
        self.check("H2 sj", None)
        self.check("H2 sj sj", None)
        self.check("H2 S9 D9 C9", ("bomb", 9))
        self.check("H2 S5 S6 S7 S8", ("sf", 9))
        self.check("H2 S5 D6 S7 S8", ("straight", 9))
        self.check("H2 S3 D3 S4 D4", ("full", 4))
        self.check("H2 H2 S9 D9 C9", ("bomb", 9))
        self.check("H2 S3 D3 sj sj", ("full", 3))

    def test_ambiguous(self):
        types = {c.type for c in e.classify(cards("H2 H2 S3 D3 S4 D4"), 2)}
        self.assertEqual(types, {"tube", "plate"})

    def test_bomb_order(self):
        order = ["S3 D3 C3 H3", "SA DA CA HA", "S3 D3 C3 H3 S3", "SA S3 S4 S5 H2",
                 "S9 ST SJ SQ SK", "S3 D3 C3 H3 S3 D3", "S4 D4 C4 H4 S4 D4 C4 H4",
                 "sj sj bj bj"]
        cs = [e.classify(cards(t), 2)[0] for t in order]
        for i, a in enumerate(cs):
            for j, b in enumerate(cs):
                self.assertEqual(e.beats(a, b), i > j, (order[i], order[j]))
        single = e.classify(cards("bj"), 2)[0]
        self.assertTrue(e.beats(cs[0], single))
        self.assertFalse(e.beats(single, cs[0]))

    def test_types_must_match(self):
        a = e.classify(cards("S9 D9"), 2)[0]
        b = e.classify(cards("S3"), 2)[0]
        self.assertFalse(e.beats(a, b))


class Generate(unittest.TestCase):
    def test_all_generated_moves_are_legal(self):
        rng = random.Random(1)
        for _ in range(150):
            level = rng.randint(2, 14)
            deck = list(range(108))
            rng.shuffle(deck)
            hand, other = deck[:27], deck[27:54]
            cur = rng.choice(e.generate(other, level) + [None])
            for m in e.generate(hand, level, cur):
                self.assertTrue(set(m.cards) <= set(hand))
                self.assertTrue(any(c.type == m.type and c.key == m.key
                                    for c in e.readings(m.cards, level, cur)), m)

    def test_plan_is_a_partition(self):
        rng = random.Random(2)
        for _ in range(150):
            level = rng.randint(2, 14)
            deck = list(range(108))
            rng.shuffle(deck)
            hand = deck[:rng.randint(1, 27)]
            used = [c for g in bot.groups(hand, level) for c in g.cards]
            self.assertEqual(sorted(used), sorted(hand))


def finished(order, levels=(2, 2), declarer=0, fails=(0, 0)):
    g = game.Game(random.Random(0))
    g.levels, g.declarer, g.a_fails = list(levels), declarer, list(fails)
    g.order = list(order)
    g._score()
    return g


class Match(unittest.TestCase):
    def test_level_gain(self):
        self.assertEqual(finished([0, 2, 1, 3]).levels, [5, 2])
        self.assertEqual(finished([0, 1, 2, 3]).levels, [4, 2])
        self.assertEqual(finished([1, 0, 2, 3]).levels, [2, 3])

    def test_stops_at_ace(self):
        g = finished([0, 2, 1, 3], (13, 2))
        self.assertEqual((g.levels, g.phase), ([14, 2], "handover"))

    def test_winning_at_ace(self):
        self.assertEqual(finished([0, 1, 2, 3], (14, 5)).winner, 0)
        self.assertIsNone(finished([0, 1, 3, 2], (14, 5)).winner)
        # The other team's ace does not count while this team is declarer.
        self.assertIsNone(finished([1, 3, 0, 2], (6, 14), 0).winner)

    def test_three_failures_at_ace(self):
        g = finished([1, 0, 3, 2], (14, 5), 0, (2, 0))
        self.assertEqual(g.levels, [2, 7])

    def deal(self, prev, tops, level=2):
        """Deal with chosen cards forced into seats, then start the tribute."""
        g = game.Game(random.Random(3))
        g.declarer, g.levels = prev[0] % 2, [level, level]
        forced = {s: cards(t) if isinstance(t, str) else t for s, t in tops.items()}
        taken = {c for cs in forced.values() for c in cs}
        # Everyone else gets nothing above ten, so the forced cards are top.
        rest = [c for c in range(108) if c not in taken and e.rank(c) <= 10
                and e.rank(c) != level]
        hands = []
        for s in range(4):
            h = list(forced.get(s, []))
            while len(h) < 12:
                h.append(rest.pop())
            hands.append(h)
        g.order = list(prev)
        g.deal(hands)
        return g

    def test_single_tribute(self):
        g = self.deal([0, 1, 2, 3], {3: "SA H2"})
        self.assertEqual(g.phase, "tribute")
        t = g.tribute[0]
        self.assertEqual((t["giver"], t["taker"], e.rank(t["card"])), (3, 0, 14))
        with self.assertRaises(game.RuleError):
            g.give_back(0, t["card"])
        g.give_back(0, g.return_options(0)[0])
        self.assertEqual((g.phase, g.turn), ("play", 3))

    def test_double_tribute(self):
        g = self.deal([0, 2, 1, 3], {1: "SK", 3: "SA"})
        self.assertEqual([(t["giver"], t["taker"]) for t in g.tribute], [(3, 0), (1, 2)])
        g = self.deal([0, 2, 3, 1], {1: "SA", 3: "DA"})
        self.assertEqual([(t["giver"], t["taker"]) for t in g.tribute], [(1, 0), (3, 2)])
        for s in (2, 0):
            g.bot_act(s)
        self.assertEqual((g.phase, g.turn), ("play", 1))

    def test_resist(self):
        for prev, tops in (([0, 1, 2, 3], {3: [53, 107]}),
                           ([0, 2, 1, 3], {1: [53], 3: [107]}),
                           ([0, 2, 1, 3], {1: [53, 107]})):
            g = self.deal(prev, tops)
            self.assertEqual((g.phase, g.turn), ("play", 0))
        # One big joker is not enough.
        self.assertEqual(self.deal([0, 1, 2, 3], {3: [53], 1: [107]}).phase, "tribute")

    def table(self, hands, turn=0):
        g = game.Game(random.Random(0))
        g.hands = [cards(h) for h in hands]
        g.turn, g.declarer = turn, None
        return g

    def test_partner_inherits_lead(self):
        g = self.table(["S9", "S3 D3", "S4 D5", "S6 D6"])
        g.play(0, cards("S9"))
        for s in (1, 2, 3):
            g.pass_turn(s)
        self.assertEqual((g.turn, g.current), (2, None))

    def test_turn_skips_finished_and_hand_ends(self):
        g = self.table(["S9", "ST D3", "S4 D5", "S6 D6"])
        g.play(0, cards("S9"))
        g.play(1, cards("ST"))
        g.pass_turn(2)
        g.pass_turn(3)
        self.assertEqual(g.turn, 1)
        g.play(1, cards("D3"))
        g.play(2, cards("S4"))
        g.play(3, cards("S6"))
        g.pass_turn(2)
        g.play(3, cards("D6"))
        self.assertEqual(g.phase, "handover")
        self.assertEqual(g.order, [0, 1, 3, 2])

    def test_guards(self):
        g = self.table(["S9 S3", "ST D3", "S4 D5", "S6 D6"])
        for bad in (lambda: g.pass_turn(0), lambda: g.play(1, cards("ST")),
                    lambda: g.play(0, cards("SK")), lambda: g.play(0, cards("S9 S3")),
                    lambda: g.play(0, [])):
            with self.assertRaises(game.RuleError):
                bad()


class Arrange(unittest.TestCase):
    def types(self, text, level=2):
        g = game.Game(random.Random(0))
        g.levels, g.declarer = [level, level], 0
        g.hands[0] = cards(text)
        out = g.arrange(0)
        self.assertEqual(sorted(c for x in out for c in x["cards"]), sorted(g.hands[0]))
        return [x["type"] for x in out]

    def test_finds_straight_flush_first(self):
        self.assertEqual(self.types("S5 S6 S7 S8 S9 D9 C9 DK CK"), ["sf", "pair", "pair"])

    def test_straight_flush_with_wild(self):
        self.assertEqual(self.types("H2 S6 S7 S8 S9 DK CK"), ["sf", "pair"])

    def test_straight_and_full_house(self):
        self.assertEqual(self.types("S3 D4 C5 S6 D7 SJ DJ CJ S9 D9"), ["straight", "full"])

    def test_two_straight_flushes(self):
        self.assertEqual(self.types("S3 S4 S5 S6 S7 D8 D9 DT DJ DQ CK"), ["sf", "sf", "single"])

    def test_breaks_a_bomb_only_when_worth_it(self):
        self.assertEqual(self.types("S5 D5 C5 H5 S6 D7 C8 S9 DK"), ["straight", "triple", "single"])
        self.assertEqual(self.types("S5 D5 C5 H5 S6 D6 C7 D7"), ["bomb", "pair", "pair"])

    def test_tube_and_plate(self):
        self.assertEqual(self.types("S3 D3 S4 D4 S5 D5"), ["tube"])
        self.assertEqual(self.types("S8 D8 C8 S9 D9 C9"), ["plate"])

    def test_never_more_turns_than_plain_ranks(self):
        """Arranging should need no more turns than leaving ranks as dealt."""
        rng = random.Random(5)
        for _ in range(200):
            deck = list(range(108))
            rng.shuffle(deck)
            hand = deck[:27]
            ranks = {}
            for c in hand:
                ranks[e.rank(c)] = ranks.get(e.rank(c), 0) + 1
            self.assertLessEqual(len(bot.groups(hand, 2)), len(ranks) + 1)


class Bots(unittest.TestCase):
    def test_full_matches_finish(self):
        for seed in range(4):
            g = game.Game(random.Random(seed))
            hands = 0
            while g.phase != "matchover":
                self.assertLess(hands, 200)
                if g.phase == "handover":
                    hands += 1
                    g.deal()
                elif g.phase == "tribute":
                    for t in g.tribute:
                        g.bot_act(t["taker"])
                    self.assertEqual([len(h) for h in g.hands], [27] * 4)
                else:
                    g.bot_act(g.turn)


if __name__ == "__main__":
    unittest.main()
