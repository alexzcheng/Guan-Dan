"""Local art studio: run this, open http://localhost:8770 and call all() in the
console. The 3D models are rendered on the GPU and saved to tools/art/out, ready
to copy into static/. The game itself never uses this folder."""
import os, re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
D = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(D, "out"), exist_ok=True)
class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=D, **k)
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def do_POST(self):
        m = re.fullmatch(r"/save/([a-z0-9_]+\.(?:webp|png))", self.path)
        n = int(self.headers.get("Content-Length") or 0)
        if not m or not 0 < n < 8_000_000: return self.send_error(400)
        with open(os.path.join(D, "out", m[1]), "wb") as f: f.write(self.rfile.read(n))
        self.send_response(204); self.end_headers()
ThreadingHTTPServer(("127.0.0.1", 8770), H).serve_forever()
