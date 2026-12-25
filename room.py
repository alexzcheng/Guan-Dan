"""A table of four: seating, bots, turn clocks and what each player may see."""
import random
import threading
import time
from collections import deque

from engine import generate, rank
from game import Game, RuleError

BOT_NAMES = ["Dandan", "Xiao Bai", "Lao Wang", "Momo", "A Fei", "Tangyuan"]
BOT_AVATARS = ["🐼", "🦊", "🐯", "🐰", "🐵", "🐲"]
AVATARS = ["🥚", "🐼", "🦊", "🐯", "🐰", "🐵", "🐲", "🐱", "🐶", "🐸", "🦁", "🐷"]
TIMERS = (0, 20, 30, 60)
PHRASES = 10                    # canned chat lines known to the client
OFFLINE_GRACE = 12              # seconds before a disconnected player is covered
LOBBY_GRACE = 60                # seconds before a disconnected player loses a lobby seat


def clean_name(s):
    s = "".join(ch for ch in str(s or "") if ch.isprintable()).strip()
    return s[:14] or "Player"


class Room:
    def __init__(self, code):
        self.code = code
        self.cond = threading.Condition(threading.RLock())
        self.version = 0
        self.seats = [None] * 4     # {"token": str | None, "name", "avatar", "auto"}
        self.members = {}           # token -> {"name", "avatar", "conns", "gone", "chat"}
        self.host = None
        self.timer = 30
        self.game = None
        self.ready = set()
        self.events = deque(maxlen=40)
        self.event_id = 0
        self.armed = self.bot_at = time.time()
        self.empty_since = time.time()

    # ---------------------------------------------------------------- plumbing
    def changed(self):
        self.version += 1
        self.cond.notify_all()

    def push(self, kind, **data):
        self.event_id += 1
        self.events.append(dict(id=self.event_id, kind=kind, **data))

    def seat_of(self, token):
        return next((i for i, s in enumerate(self.seats) if s and s["token"] == token), None)

    def online(self, token):
        m = self.members.get(token)
        return bool(m and m["conns"] > 0)

    def connect(self, token, delta):
        with self.cond:
            m = self.members.get(token)
            if not m:
                return
            m["conns"] += delta
            if m["conns"] <= 0:
                m["conns"] = 0
                m["gone"] = time.time()
            if not any(x["conns"] for x in self.members.values()):
                self.empty_since = time.time()
            self.changed()

    # ----------------------------------------------------------------- seating
    def join(self, token, name, avatar):
        name = clean_name(name)
        avatar = avatar if avatar in AVATARS else AVATARS[0]
        m = self.members.get(token)
        if m:
            m.update(name=name, avatar=avatar)
        else:
            if len(self.members) >= 24:
                raise RuleError("err_full")
            self.members[token] = dict(name=name, avatar=avatar, conns=0,
                                       gone=time.time(), chat=0)
        self.host = self.host or token
        seat = self.seat_of(token)
        if seat is not None:
            self.seats[seat].update(name=name, avatar=avatar)
        elif not self.game and None in self.seats:
            self._sit(token, self.seats.index(None))

    def _sit(self, token, seat):
        m = self.members[token]
        self.seats[seat] = dict(token=token, name=m["name"], avatar=m["avatar"], auto=False)

    def _bot(self, seat):
        used = {s["name"] for s in self.seats if s}
        i = random.choice([i for i, n in enumerate(BOT_NAMES) if n not in used])
        self.seats[seat] = dict(token=None, name=BOT_NAMES[i], avatar=BOT_AVATARS[i], auto=False)

    def _vacate(self, seat):
        """Empty a lobby seat; mid-match a bot takes over instead."""
        self.seats[seat] = None
        if self.game:
            self._bot(seat)

    def leave(self, token):
        seat = self.seat_of(token)
        if seat is not None:
            self._vacate(seat)
        self.members.pop(token, None)
        self.ready.discard(token)
        self._pick_host()

    def _pick_host(self):
        if self.host in self.members and (self.online(self.host) or not any(
                self.online(t) for t in self.members)):
            return
        seated = [s["token"] for s in self.seats if s and s["token"]]
        pool = [t for t in seated + list(self.members) if self.online(t)] or list(self.members)
        self.host = pool[0] if pool else None

    # ----------------------------------------------------------------- actions
    def act(self, token, msg):
        """Apply one client action. Returns extra data for the reply."""
        with self.cond:
            kind = msg.get("type")
            if kind == "join":
                self.join(token, msg.get("name"), msg.get("avatar"))
                self.changed()
                return {}
            if token not in self.members:
                raise RuleError("err_join")
            fn = getattr(self, "do_" + str(kind), None)
            if not fn:
                raise RuleError("err_unknown")
            out = fn(token, msg)
            if out is None or "options" not in out and "moves" not in out:
                self.changed()
            return out or {}

    def _seat_arg(self, msg):
        s = msg.get("seat")
        if not isinstance(s, int) or isinstance(s, bool) or not 0 <= s < 4:
            raise RuleError("err_unknown")
        return s

    def _host_only(self, token):
        if token != self.host:
            raise RuleError("err_host")

    def _my_seat(self, token):
        s = self.seat_of(token)
        if s is None or not self.game:
            raise RuleError("err_not_now")
        return s

    def do_sit(self, token, msg):
        s = self._seat_arg(msg)
        mine = self.seat_of(token)
        there = self.seats[s]
        if there and there["token"]:
            raise RuleError("err_taken")
        if self.game and (mine is not None or not there):
            raise RuleError("err_not_now")
        if mine is not None:
            self.seats[mine] = there    # swap places with a bot or an empty seat
        self._sit(token, s)
        if self.game:
            self.push("takeover", seat=s)
            self.arm()

    def do_addbot(self, token, msg):
        self._host_only(token)
        s = self._seat_arg(msg)
        if self.game or self.seats[s]:
            raise RuleError("err_not_now")
        self._bot(s)

    def do_fill(self, token, msg):
        self._host_only(token)
        if self.game:
            raise RuleError("err_not_now")
        for i in range(4):
            if not self.seats[i]:
                self._bot(i)

    def do_kick(self, token, msg):
        self._host_only(token)
        s = self._seat_arg(msg)
        there = self.seats[s]
        if not there or there["token"] == token or (self.game and not there["token"]):
            raise RuleError("err_not_now")
        if self.game and self.online(there["token"]):
            raise RuleError("err_not_now")
        self._vacate(s)
        self.arm()

    def do_timer(self, token, msg):
        self._host_only(token)
        if msg.get("value") not in TIMERS:
            raise RuleError("err_unknown")
        self.timer = msg["value"]

    def do_start(self, token, msg):
        self._host_only(token)
        if self.game or None in self.seats:
            raise RuleError("err_seats")
        self.game = Game()
        self.flush()

    def do_lobby(self, token, msg):
        """Return everyone to the lobby (host, or after the match ends)."""
        self._host_only(token)
        self.game = None
        self.ready.clear()
        for s in self.seats:
            s["auto"] = False

    def do_leave(self, token, msg):
        self.leave(token)

    def do_play(self, token, msg):
        s = self._my_seat(token)
        cards = msg.get("cards")
        if not isinstance(cards, list) or len(cards) > 27 or \
                any(type(c) is not int for c in cards):
            raise RuleError("err_cards")
        choice = self.game.play(s, cards, msg.get("as"))
        if choice:
            return {"options": choice}
        self.flush()

    def do_pass(self, token, msg):
        self.game and self.game.pass_turn(self._my_seat(token))
        self.flush()

    def do_giveback(self, token, msg):
        self.game and self.game.give_back(self._my_seat(token), msg.get("card"))
        self.flush()

    def do_hint(self, token, msg):
        return {"moves": self.game.hints(self._my_seat(token)) if self.game else []}

    def do_flush(self, token, msg):
        return {"moves": self.game.flushes(self._my_seat(token)) if self.game else []}

    def do_arrange(self, token, msg):
        return {"moves": self.game.arrange(self._my_seat(token)) if self.game else []}

    def do_auto(self, token, msg):
        self.seats[self._my_seat(token)]["auto"] = bool(msg.get("on"))
        self.arm()

    def do_ready(self, token, msg):
        self._my_seat(token)
        if self.game.phase == "handover":
            self.ready.add(token)
            self._maybe_deal()

    def do_chat(self, token, msg):
        m, now = self.members[token], time.time()
        if now - m["chat"] < 1:
            raise RuleError("err_slow")
        m["chat"] = now
        seat, p = self.seat_of(token), msg.get("phrase")
        if type(p) is int and 0 <= p < PHRASES:
            self.push("chat", seat=seat, name=m["name"], phrase=p)
        else:
            text = "".join(c for c in str(msg.get("text") or "") if c.isprintable()).strip()[:80]
            if not text:
                raise RuleError("err_unknown")
            self.push("chat", seat=seat, name=m["name"], text=text)

    # ------------------------------------------------------------------ clocks
    def arm(self, delay=0.0):
        self.armed = time.time() + delay
        self.bot_at = self.armed + random.uniform(.8, 1.5)

    def flush(self):
        """Publish what the game just did and restart the clocks."""
        delay = 0.0
        for e in self.game.events:
            kind = e.pop("kind")
            if e.get("left", 0) > 10:
                del e["left"]           # card counts are only announced at ten
            delay += {"deal": 1.6, "tribute": 1.2, "giveback": .9, "resist": 1.8}.get(kind, 0)
            if kind == "play" and e["type"] in ("bomb", "sf", "jokers"):
                delay += 1.1
            self.push(kind, **e)
        self.game.events = []
        self.arm(delay)

    def _maybe_deal(self):
        waiting = [s["token"] for s in self.seats
                   if s["token"] and self.online(s["token"]) and s["token"] not in self.ready]
        if not waiting:
            self.ready.clear()
            self.game.deal()
            self.flush()

    def tick(self, now):
        with self.cond:
            if self._tick(now):
                self.changed()

    def _tick(self, now):
        if not any(m["conns"] for m in self.members.values()):
            return False                # nobody watching: the table waits
        moved = False
        if not self.online(self.host):
            m = self.members.get(self.host)
            if not m or now - m["gone"] > OFFLINE_GRACE:
                before = self.host
                self._pick_host()
                moved = self.host != before
        g = self.game
        if not g:
            for i, s in enumerate(self.seats):
                if s and s["token"] and not self.online(s["token"]) and \
                        now - self.members[s["token"]]["gone"] > LOBBY_GRACE:
                    self.seats[i] = None
                    moved = True
            return moved
        if g.phase == "handover":
            if now > self.armed + 45:
                self.ready = {s["token"] for s in self.seats if s["token"]}
            if self.ready:
                n = g.hand_no
                self._maybe_deal()
                moved |= g.hand_no != n
            return moved
        if g.phase == "tribute":
            waiting = [t["taker"] for t in g.tribute if t["back"] is None]
        elif g.phase == "play":
            waiting = [g.turn]
        else:
            return moved
        for seat in waiting:
            s = self.seats[seat]
            if s["token"] and not s["auto"]:
                gone = not self.online(s["token"]) and \
                    now - max(self.members[s["token"]]["gone"], self.armed) > OFFLINE_GRACE
                late = self.timer and now > self.armed + self.timer + .7
                if not gone and not late:
                    continue
                s["auto"] = True
            elif now < self.bot_at:
                g.bot_think(seat)
                continue
            g.bot_act(seat)
            self.flush()
            return True
        return moved

    # -------------------------------------------------------------------- view
    def view(self, token):
        """Everything this member is allowed to know, as plain JSON data."""
        me = self.seat_of(token)
        g = self.game
        v = dict(code=self.code, you=me, host=token == self.host, timer=self.timer,
                 phase=g.phase if g else "lobby", events=list(self.events),
                 watching=[m["name"] for t, m in self.members.items()
                           if self.seat_of(t) is None and m["conns"]],
                 seats=[s and dict(name=s["name"], avatar=s["avatar"], bot=s["token"] is None,
                                   auto=s["auto"], host=s["token"] == self.host,
                                   online=s["token"] is None or self.online(s["token"]),
                                   ready=s["token"] in self.ready)
                        for s in self.seats])
        if not g:
            return v
        for i, s in enumerate(v["seats"]):
            n = len(g.hands[i])
            s["count"] = n if n <= 10 or i == me else None
            s["place"] = g.order.index(i) + 1 if i in g.order else None
        combo = lambda c: c if c is None or c == "pass" else dict(
            type=c.type, cards=c.cards, wild={str(k): x[0] for k, x in c.wild.items()})
        played = [0] * 18
        for c in g.played:
            played[rank(c)] += 1
        left = self.armed + self.timer - time.time() if self.timer else None
        v.update(level=g.level, levels=g.levels, declarer=g.declarer, fails=g.a_fails,
                 hand_no=g.hand_no, turn=g.turn, table=[combo(c) for c in g.table],
                 lead=g.current is None, played=played, left=left,
                 tribute=g.tribute, result=g.result, hand=[], mate=None)
        if me is not None:
            v["hand"] = g.hands[me]
            if g.phase == "play" and not g.active(me):
                v["mate"] = g.hands[(me + 2) % 4]
            if g.phase == "tribute":
                v["returns"] = g.return_options(me)
            if g.phase == "play" and g.turn == me:
                v["can"] = g.current is None or bool(generate(g.hands[me], g.level, g.current))
        return v
