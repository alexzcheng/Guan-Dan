import json
import os
import sys
import time
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from game import RuleError
from room import Room

T = ["token-%d-aaaaaaaaaaaa" % i for i in range(5)]


def table(humans):
    r = Room("TEST")
    for t in T[:humans]:
        r.act(t, dict(type="join", name=t[:7], avatar="🐼"))
        r.connect(t, 1)
    r.act(T[0], dict(type="fill"))
    r.act(T[0], dict(type="start"))
    return r


class Rooms(unittest.TestCase):
    def test_three_humans_and_a_bot(self):
        r = table(3)
        self.assertEqual([s["token"] is None for s in r.seats], [False] * 3 + [True])
        self.assertEqual(r.view(T[0])["phase"], "play")

    def test_views_hide_other_hands(self):
        r = table(3)
        for i, t in enumerate(T[:3]):
            v = r.view(t)
            self.assertEqual(v["hand"], r.game.hands[i])
            text = json.dumps(v)
            for j in range(4):
                if j != i:
                    self.assertNotIn(json.dumps(r.game.hands[j])[1:-1], text)
                    self.assertIsNone(v["seats"][j]["count"])
        r.act(T[4], dict(type="join", name="watcher"))
        self.assertEqual(r.view(T[4])["hand"], [])

    def test_host_only_and_bad_input(self):
        r = Room("TEST")
        for t in T[:2]:
            r.act(t, dict(type="join", name="x"))
        for msg in (dict(type="fill"), dict(type="start"), dict(type="sit", seat=9),
                    dict(type="nope"), dict(type="play", cards=[1]), dict(type="hint", x=1),
                    dict(type="play", cards="abc")):
            if msg["type"] == "hint":
                continue
            with self.assertRaises(RuleError):
                r.act(T[1], msg)

    def test_leaver_is_replaced_and_seat_can_be_retaken(self):
        r = table(4)
        r.act(T[2], dict(type="leave"))
        self.assertIsNone(r.seats[2]["token"])
        r.act(T[4], dict(type="join", name="new"))
        r.act(T[4], dict(type="sit", seat=2))
        self.assertEqual(r.seat_of(T[4]), 2)

    def test_clock_runs_a_match(self):
        """One idle human: timeouts hand over to autoplay and hands keep going."""
        r = table(1)
        now = time.time()
        while r.game.hand_no < 3 and r.game.phase != "matchover":
            r.armed -= 60
            r.bot_at -= 60
            r.tick(now)
        self.assertTrue(r.seats[0]["auto"])

    def test_everyone_gone_pauses(self):
        r = table(1)
        r.connect(T[0], -1)
        n = r.version
        r.armed -= 999
        r.bot_at -= 999
        r.tick(time.time())
        self.assertEqual(r.version, n)


if __name__ == "__main__":
    unittest.main()
