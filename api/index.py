from pathlib import Path
import sys

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from main import app as backend_app  # noqa: E402


class StripApiPrefixMiddleware:
    """Strip `/api` prefix so Vercel `/api/*` requests match `backend/main.py` routes."""

    def __init__(self, asgi_app):
        self.asgi_app = asgi_app

    async def __call__(self, scope, receive, send):
        if scope.get("type") in ("http", "websocket"):
            path = scope.get("path", "")
            if path == "/api":
                scope = {**scope, "path": "/", "raw_path": b"/"}
            elif path.startswith("/api/"):
                stripped = path[4:] or "/"
                scope = {**scope, "path": stripped, "raw_path": stripped.encode("utf-8")}
        await self.asgi_app(scope, receive, send)


backend_app.add_middleware(StripApiPrefixMiddleware)
app = backend_app
