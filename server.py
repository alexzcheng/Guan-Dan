"""Guan Dan web server. Standard library only: `python server.py`.

Players send actions with POST /api/act and receive table state over a
server-sent event stream at /api/events.
"""
import gzip
import hashlib
import json
import os
import re
import secrets
import threading
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

from game import RuleError
from room import Room

HERE = os.path.dirname(os.path.abspath(__file__))
STATIC = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/app.js": ("app.js", "text/javascript; charset=utf-8"),
    "/art.js": ("art.js", "text/javascript; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
    "/table.js": ("table.js", "text/javascript; charset=utf-8"),
    "/icon.svg": ("icon.svg", "image/svg+xml"),
    **{f"/{n}.webp": (n + ".webp", "image/webp") for n in ("faces", "props", "hero", "blast")},
}
CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"     # no 0/O, 1/I/L
TOKEN = re.compile(r"[A-Za-z0-9_-]{16,64}\Z")
MAX_ROOMS, MAX_STREAMS, MAX_BODY = 300, 500, 4096
ROOM_TTL = 30 * 60

files = {}                              # path -> (mtime, body, gzipped body, etag)
rooms = {}
rooms_lock = threading.Lock()
streams = threading.BoundedSemaphore(MAX_STREAMS)


def static_file(path):
    """Read a file once, and again only after it changes on disk."""
    full = os.path.join(HERE, "static", STATIC[path][0])
    mtime = os.stat(full).st_mtime_ns
    hit = files.get(path)
    if not hit or hit[0] != mtime:
        with open(full, "rb") as f:
            body = f.read()
        zipped = None if path.endswith(".webp") else gzip.compress(body, 6)
        hit = files[path] = (mtime, body, zipped, f'W/"{hashlib.md5(body).hexdigest()}"')
    return hit[1:]


def new_room():
    with rooms_lock:
        if len(rooms) >= MAX_ROOMS:
            raise RuleError("err_busy")
        while True:
            code = "".join(secrets.choice(CODE_CHARS) for _ in range(4))
            if code not in rooms:
                rooms[code] = Room(code)
                return rooms[code]


def find_room(code):
    room = rooms.get(str(code or "").upper())
    if not room:
        raise RuleError("err_room")
    return room


def clock():
    """Drives bots, turn timers and removal of abandoned rooms."""
    while True:
        time.sleep(.15)
        now = time.time()
        for code, room in list(rooms.items()):
            try:
                room.tick(now)
                idle = not any(m["conns"] for m in list(room.members.values()))
                if idle and now - room.empty_since > ROOM_TTL:
                    with rooms_lock:
                        rooms.pop(code, None)
            except Exception:
                traceback.print_exc()


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "GuanDan"
    sys_version = ""
    timeout = 60

    def log_message(self, *args):
        pass

    def reply(self, status, body, ctype="application/json", extra=()):
        if isinstance(body, (dict, list)):
            body = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path == "/healthz":
            return self.reply(200, b"ok", "text/plain")
        if url.path == "/api/events":
            return self.stream(parse_qs(url.query))
        if url.path not in STATIC:
            return self.reply(404, b"Not found", "text/plain")
        body, zipped, tag = static_file(url.path)
        extra = [("Vary", "Accept-Encoding"), ("ETag", tag)]
        if self.headers.get("If-None-Match") == tag:
            return self.reply(304, b"", STATIC[url.path][1], extra)
        if zipped and "gzip" in self.headers.get("Accept-Encoding", ""):
            body = zipped
            extra.append(("Content-Encoding", "gzip"))
        self.reply(200, body, STATIC[url.path][1], extra)

    do_HEAD = do_GET

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            size = -1
        if not 0 <= size <= MAX_BODY:
            self.close_connection = True
            return self.reply(413, {"error": "err_unknown"})
        raw = self.rfile.read(size)
        try:
            msg = json.loads(raw)
            if not isinstance(msg, dict) or not TOKEN.match(str(msg.get("token"))):
                raise ValueError
        except ValueError:
            return self.reply(400, {"error": "err_unknown"})
        try:
            if self.path == "/api/create":
                room = new_room()
                room.act(msg["token"], dict(msg, type="join"))
                return self.reply(200, {"code": room.code})
            if self.path == "/api/act":
                out = find_room(msg.get("room")).act(msg["token"], msg)
                return self.reply(200, dict(out, ok=True))
            if self.path == "/api/ping":
                return self.reply(200, {"ok": True})
            self.reply(404, {"error": "err_unknown"})
        except RuleError as e:
            self.reply(409, {"error": str(e)})

    def stream(self, query):
        token = query.get("token", [""])[0]
        room = rooms.get(query.get("room", [""])[0].upper())
        if not room or token not in room.members:
            # 204 tells EventSource to stop retrying.
            return self.reply(204, b"")
        if not streams.acquire(blocking=False):
            return self.reply(503, {"error": "err_busy"})
        self.close_connection = True
        try:
            self.connection.settimeout(20)
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache, no-transform")
            self.send_header("X-Accel-Buffering", "no")
            self.send_header("Connection", "close")
            self.end_headers()
            room.connect(token, 1)
            try:
                seen = -1
                while True:
                    with room.cond:
                        if room.version == seen:
                            room.cond.wait(15)
                        if token not in room.members:
                            break
                        fresh = room.version != seen
                        seen = room.version
                        view = room.view(token) if fresh else None
                    data = b": still here\n\n" if view is None else \
                        b"data: " + json.dumps(view, separators=(",", ":")).encode() + b"\n\n"
                    self.wfile.write(data)
                    self.wfile.flush()
            finally:
                room.connect(token, -1)
        except OSError:
            pass                        # the browser went away
        finally:
            streams.release()


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128


def main():
    port = int(os.environ.get("PORT", "8000"))
    threading.Thread(target=clock, daemon=True).start()
    print(f"Guan Dan is running on http://localhost:{port}", flush=True)
    Server(("0.0.0.0", port), Handler).serve_forever()


if __name__ == "__main__":
    main()
