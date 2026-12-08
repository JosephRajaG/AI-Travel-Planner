from typing import Any, Dict, Optional, Set

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from services.firebase_service import FirebaseAuthError, verify_firebase_token

PUBLIC_PATHS: Set[str] = {
    "/",
    "/health",
    "/docs",
    "/redoc",
    "/openapi.json",
}

OPTIONAL_AUTH_PATHS: Set[str] = {
    "/generate-itinerary",
    "/places",
    "/weather",
}


class FirebaseAuthMiddleware(BaseHTTPMiddleware):
    """
    FastAPI middleware that verifies Firebase ID tokens from the
    `Authorization: Bearer <token>` header and attaches `request.state.user`.

    - Public and optional-auth routes allow unauthenticated requests unless a
      Bearer header is provided (in which case it is still verified).
    - All protected routes require a valid Firebase ID token.
    """

    async def dispatch(self, request: Request, call_next):
        request.state.user = None

        if request.method == "OPTIONS":
            return await call_next(request)

        path = request.url.path.rstrip("/") or "/"
        auth_header = request.headers.get("Authorization")

        if auth_header:
            scheme, _, token = auth_header.partition(" ")
            if scheme.lower() != "bearer" or not token.strip():
                return JSONResponse(
                    status_code=401,
                    content={"detail": "Invalid Authorization header format. Expected 'Bearer <token>'."},
                )

            try:
                request.state.user = verify_firebase_token(token.strip())
            except FirebaseAuthError as exc:
                return JSONResponse(
                    status_code=exc.status_code,
                    content={"detail": exc.message},
                )
        elif path not in PUBLIC_PATHS and path not in OPTIONAL_AUTH_PATHS:
            return JSONResponse(
                status_code=401,
                content={"detail": "Authentication required. Missing Bearer token."},
            )

        return await call_next(request)


async def get_current_user(request: Request) -> Dict[str, Any]:
    """FastAPI dependency returning the verified Firebase user from middleware."""
    user = getattr(request.state, "user", None)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required.")
    return user


async def get_optional_user(request: Request) -> Optional[Dict[str, Any]]:
    """FastAPI dependency returning the verified Firebase user if present, else None."""
    return getattr(request.state, "user", None)
