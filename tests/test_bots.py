import os
import random
import sys
import unittest

sys.path[:0] = [os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                os.path.dirname(os.path.abspath(__file__))]
import brain
import engine as e
import game
import test_rules as rules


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

    def test_bots_do_not_peek(self):
        """Dealing the unseen cards out differently must not change a move."""
        rng = random.Random(5)
        for seed in range(6):
            g = game.Game(random.Random(seed))
            while g.phase == "play":
                me = g.turn
                move = brain.choose(g, me)
                real = [list(h) for h in g.hands]
                others = [s for s in range(4) if s != me]
                pool = [c for s in others for c in g.hands[s]]
                rng.shuffle(pool)
                for s in others:
                    n = len(g.hands[s])
                    g.hands[s], pool = pool[:n], pool[n:]
                self.assertEqual(brain.choose(g, me), move)
                g.hands = real
                g.bot_act(me)

    def test_bots_go_out_when_they_can(self):
        g = game.Game(random.Random(1), start_level=5)
        g.deal([rules.cards("H9 S9 C9 D4 S4"), rules.cards("SK"), rules.cards("S3 C7"), rules.cards("CA")])
        g.turn = 0
        g.bot_act(0)
        self.assertEqual(g.order, [0])

    def test_bots_beat_a_simple_player(self):
        """Seats 1 and 3 always play the first hint; the bots should win most hands."""
        won = 0
        for seed in range(30):
            g = game.Game(random.Random(seed))
            while g.phase == "play":
                s = g.turn
                if s % 2 == 0:
                    g.bot_act(s)
                    continue
                moves = g.hints(s)
                kind = moves and e.readings(moves[0], g.level, g.current)[0].type
                g.play(s, moves[0], kind) if moves else g.pass_turn(s)
            won += g.result["team"] == 0
        self.assertGreaterEqual(won, 20)


if __name__ == "__main__":
    unittest.main()
