"""
Sakura's English voice: a tiny Kokoro TTS server with the same API as Kokoro-FastAPI
(POST /v1/audio/speech {"input", "voice", "speed", "response_format": "wav"} → WAV), so a server can run the
ghcr.io/remsky/kokoro-fastapi-cpu Docker image instead without code changes.

Setup (once):  uv venv -p 3.12 tools/kokoro/.venv && uv pip install -p tools/kokoro/.venv/bin/python kokoro-onnx soundfile
               model files kokoro-v1.0.onnx + voices-v1.0.bin from
               https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 into tools/kokoro/
Run:           npm run kokoro   (listens on 127.0.0.1:8880; KOKORO_PORT to change)
Kokoro-82M is Apache-2.0.
"""

import io
import json
import os
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools", "kokoro")
kokoro = Kokoro(os.path.join(ROOT, "kokoro-v1.0.onnx"), os.path.join(ROOT, "voices-v1.0.bin"))
VOICES = set(kokoro.get_voices())
lock = threading.Lock()  # one synthesis at a time: the ONNX session already uses every CPU core


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, body, ctype="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.rstrip("/") in ("/health", "/v1/audio/voices"):
            return self._send(200, json.dumps({"status": "ok", "voices": sorted(VOICES)}).encode())
        self._send(404, b'{"error":"not found"}')

    def do_POST(self):
        if self.path.rstrip("/") != "/v1/audio/speech":
            return self._send(404, b'{"error":"not found"}')
        try:
            req = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            text = str(req.get("input", "")).strip()[:2000]
            voice = str(req.get("voice", "af_heart"))
            speed = min(max(float(req.get("speed", 1.0)), 0.5), 2.0)
            if not text:
                return self._send(400, b'{"error":"input is required"}')
            if voice not in VOICES:
                return self._send(400, json.dumps({"error": f"unknown voice {voice}"}).encode())
            with lock:
                audio, sr = kokoro.create(text, voice=voice, speed=speed, lang="en-gb" if voice.startswith("b") else "en-us")
            buf = io.BytesIO()
            sf.write(buf, audio, sr, format="WAV", subtype="PCM_16")
            self._send(200, buf.getvalue(), "audio/wav")
        except Exception as err:  # noqa: BLE001 — report any synthesis error to the caller
            self._send(500, json.dumps({"error": str(err)[:300]}).encode())

    def log_message(self, fmt, *args):  # keep the terminal quiet
        pass


if __name__ == "__main__":
    port = int(os.environ.get("KOKORO_PORT", "8880"))
    print(f"Kokoro TTS on http://127.0.0.1:{port} ({len(VOICES)} voices)", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
