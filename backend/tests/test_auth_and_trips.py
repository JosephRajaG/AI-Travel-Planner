import asyncio
import sys
from pathlib import Path
from typing import Any, Dict, List

import httpx
import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main  # noqa: E402
from services import firebase_service  # noqa: E402
from services.firebase_service import FirebaseAuthError  # noqa: E402


class FakeDocSnapshot:
    def __init__(self, doc_id: str, data: Dict[str, Any] | None):
        self.id = doc_id
        self._data = data
        self.exists = data is not None
        self.reference = None

    def to_dict(self):
        return dict(self._data) if self._data is not None else None


class FakeDocRef:
    def __init__(self, collection: "FakeCollection", doc_id: str):
        self.collection = collection
        self.id = doc_id

    def get(self):
        data = self.collection.store.get(self.id)
        snap = FakeDocSnapshot(self.id, data)
        snap.reference = self
        return snap

    def set(self, payload: Dict[str, Any], merge: bool = False):
        if merge and self.id in self.collection.store:
            merged = dict(self.collection.store[self.id])
            merged.update(payload)
            self.collection.store[self.id] = merged
        else:
            self.collection.store[self.id] = dict(payload)

    def update(self, updates: Dict[str, Any]):
        if self.id not in self.collection.store:
            raise KeyError(self.id)
        doc = dict(self.collection.store[self.id])
        for key, value in updates.items():
            self._apply_field_update(doc, key, value)
        self.collection.store[self.id] = doc

    def delete(self):
        self.collection.store.pop(self.id, None)

    @staticmethod
    def _apply_field_update(doc: Dict[str, Any], key: str, value: Any):
        from firebase_admin import firestore as admin_firestore

        parts = key.split(".")
        target = doc
        for part in parts[:-1]:
            if part not in target or not isinstance(target[part], dict):
                target[part] = {}
            target = target[part]

        leaf = parts[-1]
        if isinstance(value, admin_firestore.ArrayUnion):
            existing = list(target.get(leaf, []))
            for item in value.values:
                if item not in existing:
                    existing.append(item)
            target[leaf] = existing
        elif isinstance(value, admin_firestore.ArrayRemove):
            existing = list(target.get(leaf, []))
            target[leaf] = [item for item in existing if item not in value.values]
        elif value is admin_firestore.DELETE_FIELD:
            target.pop(leaf, None)
        else:
            target[leaf] = value


class FakeQuery:
    def __init__(self, collection: "FakeCollection", filters: List[tuple]):
        self.collection = collection
        self.filters = filters
        self._limit = None

    def limit(self, count: int):
        self._limit = count
        return self

    def stream(self):
        results = []
        for doc_id, data in self.collection.store.items():
            matched = True
            for field, op, val in self.filters:
                field_val = data.get(field)
                if op == "==" and field_val != val:
                    matched = False
                    break
                if op == "array_contains" and (not isinstance(field_val, list) or val not in field_val):
                    matched = False
                    break
            if matched:
                snap = FakeDocSnapshot(doc_id, data)
                snap.reference = FakeDocRef(self.collection, doc_id)
                results.append(snap)
                if self._limit and len(results) >= self._limit:
                    break
        return results


class FakeCollection:
    def __init__(self):
        self.store: Dict[str, Dict[str, Any]] = {}
        self._counter = 0

    def document(self, doc_id: str | None = None):
        if doc_id is None:
            self._counter += 1
            doc_id = f"doc_{self._counter}"
        return FakeDocRef(self, doc_id)

    def where(self, field: str, op: str, value: Any):
        return FakeQuery(self, [(field, op, value)])


class FakeFirestoreClient:
    def __init__(self):
        self.collections: Dict[str, FakeCollection] = {}

    def collection(self, name: str):
        if name not in self.collections:
            self.collections[name] = FakeCollection()
        return self.collections[name]


TOKENS = {
    "token-alice": {
        "uid": "uid_alice",
        "email": "alice@example.com",
        "name": "Alice",
        "picture": None,
        "email_verified": True,
        "provider": "google.com",
        "claims": {},
    },
    "token-bob": {
        "uid": "uid_bob",
        "email": "bob@example.com",
        "name": "Bob",
        "picture": None,
        "email_verified": True,
        "provider": "password",
        "claims": {},
    },
    "token-charlie": {
        "uid": "uid_charlie",
        "email": "charlie@example.com",
        "name": "Charlie",
        "picture": None,
        "email_verified": True,
        "provider": "password",
        "claims": {},
    },
}


class SyncASGIClient:
    """Minimal sync wrapper around httpx.AsyncClient + ASGITransport compatible with httpx 0.28+."""

    def __init__(self, app):
        self.app = app

    def request(self, method: str, url: str, **kwargs):
        async def _send():
            transport = httpx.ASGITransport(app=self.app)
            async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as ac:
                return await ac.request(method, url, **kwargs)

        return asyncio.run(_send())

    def get(self, url: str, **kwargs):
        return self.request("GET", url, **kwargs)

    def post(self, url: str, **kwargs):
        return self.request("POST", url, **kwargs)

    def put(self, url: str, **kwargs):
        return self.request("PUT", url, **kwargs)

    def delete(self, url: str, **kwargs):
        return self.request("DELETE", url, **kwargs)


@pytest.fixture
def client(monkeypatch):
    fake_db = FakeFirestoreClient()

    def fake_verify_token(token: str):
        if token in TOKENS:
            return TOKENS[token]
        raise FirebaseAuthError("Invalid Firebase ID token.", status_code=401)

    monkeypatch.setattr("middleware.auth.verify_firebase_token", fake_verify_token)
    monkeypatch.setattr("services.firestore_service.get_firestore_client", lambda: fake_db)
    monkeypatch.setattr(firebase_service, "is_firebase_configured", lambda: True)
    monkeypatch.setattr("main.is_firebase_configured", lambda: True)

    return SyncASGIClient(main.app)


def test_public_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "healthy"
    assert body["services"]["firebase_auth"] is True


def test_protected_routes_require_bearer_token(client):
    assert client.get("/auth/me").status_code == 401
    assert client.get("/trips").status_code == 401
    assert client.get("/auth/me", headers={"Authorization": "Basic abc"}).status_code == 401
    assert client.get("/auth/me", headers={"Authorization": "Bearer bad-token"}).status_code == 401


def test_auth_me_verifies_token_and_creates_profile(client):
    res = client.get("/auth/me", headers={"Authorization": "Bearer token-alice"})
    assert res.status_code == 200
    body = res.json()
    assert body["verified"] is True
    assert body["user"]["uid"] == "uid_alice"
    assert body["user"]["email"] == "alice@example.com"


def test_trip_crud_and_collaborator_permissions(client):
    alice_headers = {"Authorization": "Bearer token-alice"}
    bob_headers = {"Authorization": "Bearer token-bob"}
    charlie_headers = {"Authorization": "Bearer token-charlie"}

    # Ensure Bob and Charlie profiles exist in Firestore
    client.get("/auth/me", headers=alice_headers)
    client.get("/auth/me", headers=bob_headers)
    client.get("/auth/me", headers=charlie_headers)

    # Alice creates a trip
    create_res = client.post(
        "/trips",
        headers=alice_headers,
        json={
            "destination": "Kyoto, Japan",
            "summary": "5 days exploring temples and street food",
            "travelType": "friends",
            "currencySymbol": "$",
            "days": [{"theme": "Temples", "estimatedCost": 120, "morning": [], "afternoon": [], "evening": []}],
            "shareLinkRole": "editor",
        },
    )
    assert create_res.status_code == 200
    trip = create_res.json()["trip"]
    trip_id = trip["id"]
    share_token = trip["shareToken"]
    assert trip["ownerId"] == "uid_alice"
    assert trip["collaborators"] == ["uid_alice"]
    assert trip["collaboratorRoles"] == {"uid_alice": "owner"}

    # Bob cannot access before being added
    assert client.get(f"/trips/{trip_id}", headers=bob_headers).status_code == 403

    # Alice invites Bob as viewer
    invite_res = client.post(
        f"/trips/{trip_id}/collaborators",
        headers=alice_headers,
        json={"email": "bob@example.com", "role": "viewer"},
    )
    assert invite_res.status_code == 200
    assert "uid_bob" in invite_res.json()["trip"]["collaborators"]

    # Bob can view the trip, but cannot edit or delete it
    assert client.get(f"/trips/{trip_id}", headers=bob_headers).status_code == 200
    assert (
        client.put(
            f"/trips/{trip_id}",
            headers=bob_headers,
            json={"summary": "Unauthorized edit"},
        ).status_code
        == 403
    )
    assert client.delete(f"/trips/{trip_id}", headers=bob_headers).status_code == 403

    # Charlie joins via live share link (role = editor)
    join_res = client.post(f"/trips/join/{share_token}", headers=charlie_headers)
    assert join_res.status_code == 200
    joined_trip = join_res.json()["trip"]
    assert "uid_charlie" in joined_trip["collaborators"]
    assert joined_trip["collaboratorRoles"]["uid_charlie"] == "editor"

    # Charlie can edit the shared trip in real time
    update_res = client.put(
        f"/trips/{trip_id}",
        headers=charlie_headers,
        json={"summary": "Updated collaboratively by Charlie"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["trip"]["version"] == 2
    assert update_res.json()["trip"]["lastEditedBy"]["uid"] == "uid_charlie"

    # Both Bob and Charlie see the trip in GET /trips
    charlie_trips = client.get("/trips", headers=charlie_headers).json()["trips"]
    assert len(charlie_trips) == 1
    assert charlie_trips[0]["id"] == trip_id

    # Alice (owner) can delete the trip
    del_res = client.delete(f"/trips/{trip_id}", headers=alice_headers)
    assert del_res.status_code == 200
    assert del_res.json()["deleted"] is True


def test_optional_auth_generate_itinerary_rejects_bad_token(client):
    bad_res = client.post(
        "/generate-itinerary",
        headers={"Authorization": "Bearer bad-token"},
        json={
            "destination": "Goa",
            "days": 2,
            "budget": "medium",
            "interests": ["nature"],
            "travelType": "friends",
            "accommodation": "medium",
            "pace": "balanced",
        },
    )
    assert bad_res.status_code == 401
