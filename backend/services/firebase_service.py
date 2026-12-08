import json
import os
from pathlib import Path
from typing import Any, Dict, Optional

import firebase_admin
from firebase_admin import auth, credentials, firestore

BACKEND_DIR = Path(__file__).resolve().parent.parent


class FirebaseAuthError(Exception):
    """Raised when Firebase ID token verification fails or Firebase Admin is unavailable."""

    def __init__(self, message: str, status_code: int = 401):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


_firebase_app: Optional[firebase_admin.App] = None


def initialize_firebase() -> Optional[firebase_admin.App]:
    """
    Initialize Firebase Admin SDK once using environment configuration.

    Supported configuration methods (checked in order):
    1. FIREBASE_SERVICE_ACCOUNT_JSON: raw JSON string of the service account
    2. FIREBASE_SERVICE_ACCOUNT_PATH: path to serviceAccountKey.json
    3. GOOGLE_APPLICATION_CREDENTIALS: standard GCP credential path
    4. FIREBASE_PROJECT_ID: uses Application Default Credentials with projectId
    """
    global _firebase_app

    if _firebase_app is not None:
        return _firebase_app

    if firebase_admin._apps:
        _firebase_app = firebase_admin.get_app()
        return _firebase_app

    service_account_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON")
    service_account_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH")
    google_app_creds = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    project_id = os.getenv("FIREBASE_PROJECT_ID")

    resolved_sa_path = None
    if service_account_path:
        candidate = Path(service_account_path)
        if candidate.exists():
            resolved_sa_path = str(candidate)
        elif (BACKEND_DIR / service_account_path).exists():
            resolved_sa_path = str(BACKEND_DIR / service_account_path)

    try:
        if service_account_json:
            cert_dict = json.loads(service_account_json)
            cred = credentials.Certificate(cert_dict)
            _firebase_app = firebase_admin.initialize_app(cred)
        elif resolved_sa_path:
            cred = credentials.Certificate(resolved_sa_path)
            _firebase_app = firebase_admin.initialize_app(cred)
        elif google_app_creds and os.path.exists(google_app_creds):
            cred = credentials.ApplicationDefault()
            _firebase_app = firebase_admin.initialize_app(cred)
        elif project_id:
            _firebase_app = firebase_admin.initialize_app(options={"projectId": project_id})
        else:
            return None
    except Exception as exc:
        print(f"Warning: Failed to initialize Firebase Admin SDK: {exc}")
        return None

    return _firebase_app


def is_firebase_configured() -> bool:
    """Return True if Firebase Admin SDK has been initialized."""
    return initialize_firebase() is not None


def get_firestore_client():
    """Return a Firestore client if Firebase Admin SDK is configured, else None."""
    app = initialize_firebase()
    if app is None:
        return None
    return firestore.client(app=app)


def verify_firebase_token(id_token: str) -> Dict[str, Any]:
    """
    Verify a Firebase ID token and return normalized user claims.

    Raises FirebaseAuthError if Firebase Admin is not configured or token is invalid.
    """
    app = initialize_firebase()
    if app is None:
        raise FirebaseAuthError(
            "Firebase Admin SDK is not configured on the backend.",
            status_code=503,
        )

    if not id_token or not id_token.strip():
        raise FirebaseAuthError("Empty Firebase ID token.", status_code=401)

    try:
        decoded = auth.verify_id_token(id_token, app=app, check_revoked=False)
    except auth.ExpiredIdTokenError as exc:
        raise FirebaseAuthError("Firebase ID token has expired.", status_code=401) from exc
    except auth.RevokedIdTokenError as exc:
        raise FirebaseAuthError("Firebase ID token has been revoked.", status_code=401) from exc
    except auth.InvalidIdTokenError as exc:
        raise FirebaseAuthError("Invalid Firebase ID token.", status_code=401) from exc
    except Exception as exc:
        raise FirebaseAuthError(f"Failed to verify Firebase ID token: {exc}", status_code=401) from exc

    firebase_info = decoded.get("firebase", {})
    return {
        "uid": decoded["uid"],
        "email": (decoded.get("email") or "").lower(),
        "name": decoded.get("name") or decoded.get("email", "").split("@")[0] or "Traveler",
        "picture": decoded.get("picture"),
        "email_verified": bool(decoded.get("email_verified", False)),
        "provider": firebase_info.get("sign_in_provider", "password"),
        "claims": decoded,
    }
