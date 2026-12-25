"""One Guan Dan match: dealing, tribute, tricks, levels. No networking here.

Seats run 0..3 in playing order; 0 and 2 are partners, 1 and 3 are partners.
"""
import random

import bot
import brain
from engine import BIG, is_wild, rank, readings, sort_hand, straight_flushes, value


class RuleError(Exception):
    """An illegal action. The message is a translation key for the client."""


class Game:
    def __init__(self, rng=None, start_level=2):
        self.rng = rng or random.SystemRandom()
        self.levels = [start_level, start_level]
        self.a_fails = [0, 0]
        self.declarer = None            # team whose level is being played
        self.order = []                 # finishing order of the current hand
        self.hand_no = 0
        self.phase = "idle"             # tribute | play | handover | matchover
        self.winner = None
        self.result = None
        self.events = []                # drained by the room after each action
        self.deal()

    def emit(self, kind, **data):
        self.events.append(dict(kind=kind, **data))

    @property
    def level(self):
        return self.levels[self.declarer or 0]

    def active(self, s):
        return s not in self.order

    # ------------------------------------------------------------------- deal
    def deal(self, hands=None):
        prev, self.order = self.order, []
        self.hand_no += 1
        self.result = None
        deck = list(range(108))
        self.rng.shuffle(deck)
        self.hands = [sort_hand(h, self.level) for h in
                      (hands or [deck[i::4] for i in range(4)])]
        self.current = None
        self.owner = None
        self.table = [None] * 4         # what each seat shows this trick
        self.played = []
        self.led = [None] * 4           # what each seat last opened a trick with
        self.tribute = None
        self.turn = None
        self.idea = None                # a bot's move, worked out ahead of time
        self.emit("deal", hand=self.hand_no, level=self.level)
        if not prev:
            self.turn = self.rng.randrange(4)
            self.phase = "play"
            self.emit("first", seat=self.turn)
        else:
            self._start_tribute(prev)

    # ---------------------------------------------------------------- tribute
    def _start_tribute(self, prev):
        head, second, _, last = prev
        double = head % 2 == second % 2
        givers = [prev[2], last] if double else [last]
        bigs = sum(rank(c) == BIG for s in givers for c in self.hands[s])
        if bigs == 2:
            self.phase = "play"
            self.turn = head
            self.emit("resist", seats=givers, lead=head)
            return
        gifts = {}
        for s in givers:
            pool = [c for c in self.hands[s] if not is_wild(c, self.level)]
            gifts[s] = max(pool, key=lambda c: value(c, self.level))
        if double:
            a, b = givers
            va, vb = value(gifts[a], self.level), value(gifts[b], self.level)
            if va == vb:                # tie: the seat after the winner gives to them
                first = (head + 1) % 4
            else:
                first = a if va > vb else b
            other = b if first == a else a
            pairs = [(first, head), (other, second)]
        else:
            pairs = [(last, head)]
        self.tribute = []
        for giver, taker in pairs:
            card = gifts[giver]
            self.hands[giver].remove(card)
            self.hands[taker] = sort_hand(self.hands[taker] + [card], self.level)
            self.tribute.append(dict(giver=giver, taker=taker, card=card, back=None))
            self.emit("tribute", **{"from": giver, "to": taker, "card": card})
        self.phase = "tribute"
        self.lead_after = pairs[0][0]

    def pending_return(self, seat):
        if self.phase != "tribute":
            return None
        return next((t for t in self.tribute if t["taker"] == seat and t["back"] is None), None)

    def return_options(self, seat):
        """Cards that may be returned: 10 or lower and not the level card."""
        t = self.pending_return(seat)
        if not t:
            return []
        hand = [c for c in self.hands[seat] if c != t["card"]]
        ok = [c for c in hand if rank(c) <= 10 and rank(c) != self.level]
        if not ok:                      # nothing low enough: the smallest card
            low = min(value(c, self.level) for c in hand)
            ok = [c for c in hand if value(c, self.level) == low]
        return ok

    def give_back(self, seat, card):
        t = self.pending_return(seat)
        if not t:
            raise RuleError("err_not_now")
        if card not in self.return_options(seat):
            raise RuleError("err_return")
        t["back"] = card
        self.hands[seat].remove(card)
        g = t["giver"]
        self.hands[g] = sort_hand(self.hands[g] + [card], self.level)
        self.emit("giveback", **{"from": seat, "to": g, "card": card})
        if all(x["back"] is not None for x in self.tribute):
            self.phase = "play"
            self.turn = self.lead_after

    # ------------------------------------------------------------------- play
    def _check_turn(self, seat):
        if self.phase != "play" or self.turn != seat:
            raise RuleError("err_turn")

    def play(self, seat, cards, as_type=None):
        """Play cards. Returns a list of types if the player must pick one."""
        self._check_turn(seat)
        if not cards or len(set(cards)) != len(cards) or \
                not set(self.hands[seat]).issuperset(cards):
            raise RuleError("err_cards")
        opts = readings(cards, self.level, self.current)
        if not opts:
            raise RuleError("err_beat" if readings(cards, self.level) else "err_combo")
        if as_type:
            opts = [o for o in opts if o.type == as_type]
            if not opts:
                raise RuleError("err_combo")
        if len(opts) > 1:
            return [o.type for o in opts]
        combo = opts[0]
        if self.current is None:
            self.table = [None] * 4
            self.led[seat] = None if combo.tier else combo.type
        for c in combo.cards:
            self.hands[seat].remove(c)
        self.played += combo.cards
        self.current, self.owner = combo, seat
        self.table[seat] = combo
        self.emit("play", seat=seat, type=combo.type, n=len(combo.cards),
                  left=len(self.hands[seat]))
        if not self.hands[seat]:
            self.order.append(seat)
            self.emit("finish", seat=seat, place=len(self.order))
            if self._hand_done():
                return None
        self._advance()
        return None

    def pass_turn(self, seat):
        self._check_turn(seat)
        if self.current is None:
            raise RuleError("err_lead")
        self.table[seat] = "pass"
        self.emit("pass", seat=seat)
        self._advance()

    def _advance(self):
        self.idea = None
        s = self.turn
        while True:
            s = (s + 1) % 4
            if s == self.owner:         # everyone else passed
                if not self.active(s):
                    s = (s + 2) % 4     # partner inherits the lead
                    self.emit("inherit", seat=s)
                self.current = None
                self.owner = None
                break
            if self.active(s):
                break
        self.turn = s
        if self.current is not None:
            self.table[s] = None

    def _hand_done(self):
        o = self.order
        if not (len(o) == 3 or (len(o) == 2 and o[0] % 2 == o[1] % 2)):
            return False
        rest = [s for s in range(4) if s not in o]
        # With both losers still in, the one holding fewer cards ranks higher.
        rest.sort(key=lambda s: len(self.hands[s]))
        self.order = o + rest
        self._score()
        return True

    def _score(self):
        head = self.order[0]
        team = head % 2
        mate_place = self.order.index((head + 2) % 4) + 1
        gain = {2: 3, 3: 2, 4: 1}[mate_place]
        before = list(self.levels)
        declarer = self.declarer
        at_a = declarer is not None and self.levels[declarer] == 14
        won = at_a and declarer == team and mate_place != 4
        dropped = None
        if at_a and not won:
            self.a_fails[declarer] += 1
            if self.a_fails[declarer] >= 3:
                self.a_fails[declarer] = 0
                self.levels[declarer] = 2
                dropped = declarer
        if not won and dropped != team:
            self.levels[team] = min(14, self.levels[team] + gain)
        self.declarer = team
        self.turn = None
        self.phase = "matchover" if won else "handover"
        self.winner = team if won else None
        self.result = dict(order=self.order, team=team, gain=gain, won=won,
                           before=before, after=list(self.levels), dropped=dropped,
                           hands={str(s): self.hands[s] for s in range(4) if self.hands[s]})
        self.emit("handover", team=team, gain=gain, won=won)

    # -------------------------------------------------------------- assistance
    def hints(self, seat):
        if self.phase != "play" or self.turn != seat:
            return []
        return [c.cards for c in bot.hints(self.hands[seat], self.level, self.current)]

    def arrange(self, seat):
        """The hand split into the combinations that go out in fewest turns."""
        order = ("tube", "plate", "straight", "full", "triple", "pair", "single")
        gs = bot.groups(self.hands[seat], self.level)
        gs.sort(key=lambda g: (-g.tier, 0 if g.tier else order.index(g.type), -g.key))
        return [dict(type=g.type, cards=g.cards) for g in gs]

    def flushes(self, seat):
        return [c.cards for c in straight_flushes(self.hands[seat], self.level)]

    def bot_think(self, seat):
        """Work out the bot's move early, so that its pause is not made longer."""
        if self.phase == "play" and self.turn == seat and self.idea is None:
            self.idea = (brain.choose(self, seat),)

    def bot_act(self, seat):
        """Make the bot's move for this seat."""
        if self.phase == "tribute":
            opts = self.return_options(seat)
            if opts:
                self.give_back(seat, bot.choose_return(self.hands[seat], self.level, opts))
            return
        self._check_turn(seat)
        self.bot_think(seat)
        move, = self.idea
        if move is None:
            self.pass_turn(seat)
        elif self.play(seat, move.cards, move.type):
            raise AssertionError("ambiguous bot move")
