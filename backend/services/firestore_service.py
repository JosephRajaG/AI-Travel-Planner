from datetime import datetime, timezone
import secrets
from typing import Any, Dict, List, Optional

from firebase_admin import auth as firebase_auth
from firebase_admin import firestore as admin_firestore

from services.firebase_service import get_firestore_client


class FirestoreServiceError(Exception):
    """Raised for Firestore persistence or authorization errors."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _serialize_doc(doc_snapshot) -> Dict[str, Any]:
    data = doc_snapshot.to_dict() or {}
    data["id"] = doc_snapshot.id
    return data


class FirestoreService:
    """Manages user profiles, saved trips, and real-time collaborator access in Cloud Firestore."""

    USERS_COLLECTION = "users"
    TRIPS_COLLECTION = "trips"

    def _require_db(self):
        db = get_firestore_client()
        if db is None:
            raise FirestoreServiceError(
                "Cloud Firestore is not configured on the backend.",
                status_code=503,
            )
        return db

    def upsert_user_profile(self, user: Dict[str, Any]) -> Dict[str, Any]:
        db = self._require_db()
        uid = user["uid"]
        email = (user.get("email") or "").lower()
        now = _utc_now_iso()

        user_ref = db.collection(self.USERS_COLLECTION).document(uid)
        snapshot = user_ref.get()

        profile_data = {
            "uid": uid,
            "email": email,
            "displayName": user.get("name") or email.split("@")[0] or "Traveler",
            "photoURL": user.get("picture"),
            "provider": user.get("provider", "password"),
            "lastLoginAt": now,
            "updatedAt": now,
        }
        if not snapshot.exists:
            profile_data["createdAt"] = now

        user_ref.set(profile_data, merge=True)

        if email:
            self._claim_pending_invites(db, uid, email, profile_data["displayName"], profile_data["photoURL"])

        updated = user_ref.get()
        return updated.to_dict() or profile_data

    def _claim_pending_invites(
        self,
        db,
        uid: str,
        email: str,
        display_name: str,
        photo_url: Optional[str],
    ) -> None:
        now = _utc_now_iso()
        pending_query = db.collection(self.TRIPS_COLLECTION).where(
            "pendingInvites", "array_contains", email
        )
        for doc in pending_query.stream():
            trip = doc.to_dict() or {}
            pending_roles = trip.get("pendingInviteRoles", {})
            assigned_role = pending_roles.get(email, "editor")
            doc.reference.update(
                {
                    "collaborators": admin_firestore.ArrayUnion([uid]),
                    "pendingInvites": admin_firestore.ArrayRemove([email]),
                    f"collaboratorRoles.{uid}": assigned_role,
                    f"collaboratorProfiles.{uid}": {
                        "uid": uid,
                        "email": email,
                        "displayName": display_name,
                        "photoURL": photo_url,
                        "role": assigned_role,
                        "joinedAt": now,
                    },
                    "updatedAt": now,
                }
            )

    def create_trip(self, trip_data: Dict[str, Any], user: Dict[str, Any]) -> Dict[str, Any]:
        db = self._require_db()
        uid = user["uid"]
        email = (user.get("email") or "").lower()
        display_name = user.get("name") or email.split("@")[0] or "Traveler"
        now = _utc_now_iso()

        trip_ref = db.collection(self.TRIPS_COLLECTION).document()
        payload = {
            **trip_data,
            "ownerId": uid,
            "ownerEmail": email,
            "ownerName": display_name,
            "title": trip_data.get("title") or trip_data.get("destination") or "Untitled Trip",
            "collaborators": [uid],
            "collaboratorRoles": {uid: "owner"},
            "collaboratorProfiles": {
                uid: {
                    "uid": uid,
                    "email": email,
                    "displayName": display_name,
                    "photoURL": user.get("picture"),
                    "role": "owner",
                    "joinedAt": now,
                }
            },
            "pendingInvites": [],
            "pendingInviteRoles": {},
            "shareToken": secrets.token_urlsafe(16),
            "isPublicLinkEnabled": bool(trip_data.get("isPublicLinkEnabled", True)),
            "shareLinkRole": trip_data.get("shareLinkRole", "editor"),
            "version": 1,
            "lastEditedBy": {
                "uid": uid,
                "displayName": display_name,
                "email": email,
                "updatedAt": now,
            },
            "createdAt": now,
            "updatedAt": now,
        }

        trip_ref.set(payload)
        return {"id": trip_ref.id, **payload}

    def list_user_trips(self, uid: str) -> List[Dict[str, Any]]:
        db = self._require_db()
        docs = (
            db.collection(self.TRIPS_COLLECTION)
            .where("collaborators", "array_contains", uid)
            .stream()
        )
        trips = [_serialize_doc(doc) for doc in docs]
        trips.sort(key=lambda item: item.get("updatedAt", ""), reverse=True)
        return trips

    def get_trip(self, trip_id: str, uid: str, share_token: Optional[str] = None) -> Dict[str, Any]:
        db = self._require_db()
        doc = db.collection(self.TRIPS_COLLECTION).document(trip_id).get()
        if not doc.exists:
            raise FirestoreServiceError("Trip not found.", status_code=404)

        data = _serialize_doc(doc)
        is_collaborator = uid in data.get("collaborators", [])
        valid_share = (
            share_token
            and data.get("isPublicLinkEnabled", False)
            and share_token == data.get("shareToken")
        )

        if not is_collaborator and not valid_share:
            raise FirestoreServiceError("You do not have access to this trip.", status_code=403)

        return data

    def update_trip(self, trip_id: str, updates: Dict[str, Any], user: Dict[str, Any]) -> Dict[str, Any]:
        db = self._require_db()
        uid = user["uid"]
        trip_ref = db.collection(self.TRIPS_COLLECTION).document(trip_id)
        doc = trip_ref.get()
        if not doc.exists:
            raise FirestoreServiceError("Trip not found.", status_code=404)

        data = doc.to_dict() or {}
        role = (data.get("collaboratorRoles") or {}).get(uid)
        if uid != data.get("ownerId") and role not in ("owner", "editor"):
            raise FirestoreServiceError("You need editor permissions to modify this trip.", status_code=403)

        allowed_fields = {
            "title",
            "destination",
            "summary",
            "days",
            "tips",
            "weather",
            "travelType",
            "tripType",
            "scope",
            "state",
            "currencySymbol",
        }
        filtered_updates = {k: v for k, v in updates.items() if k in allowed_fields}
        now = _utc_now_iso()
        filtered_updates["updatedAt"] = now
        filtered_updates["version"] = int(data.get("version", 1)) + 1
        filtered_updates["lastEditedBy"] = {
            "uid": uid,
            "displayName": user.get("name") or user.get("email") or "Traveler",
            "email": user.get("email", ""),
            "updatedAt": now,
        }

        trip_ref.update(filtered_updates)
        return _serialize_doc(trip_ref.get())

    def delete_trip(self, trip_id: str, uid: str) -> None:
        db = self._require_db()
        trip_ref = db.collection(self.TRIPS_COLLECTION).document(trip_id)
        doc = trip_ref.get()
        if not doc.exists:
            raise FirestoreServiceError("Trip not found.", status_code=404)

        data = doc.to_dict() or {}
        if data.get("ownerId") != uid:
            raise FirestoreServiceError("Only the trip owner can delete this trip.", status_code=403)

        trip_ref.delete()

    def add_collaborator(
        self,
        trip_id: str,
        target_email: str,
        role: str,
        acting_user: Dict[str, Any],
    ) -> Dict[str, Any]:
        db = self._require_db()
        if role not in ("editor", "viewer"):
            raise FirestoreServiceError("Role must be 'editor' or 'viewer'.", status_code=400)

        normalized_email = target_email.strip().lower()
        if not normalized_email:
            raise FirestoreServiceError("Collaborator email is required.", status_code=400)

        trip_ref = db.collection(self.TRIPS_COLLECTION).document(trip_id)
        doc = trip_ref.get()
        if not doc.exists:
            raise FirestoreServiceError("Trip not found.", status_code=404)

        data = doc.to_dict() or {}
        if data.get("ownerId") != acting_user["uid"]:
            raise FirestoreServiceError("Only the trip owner can manage collaborators.", status_code=403)

        now = _utc_now_iso()
        target_profile = self._lookup_user_by_email(db, normalized_email)

        if target_profile:
            target_uid = target_profile["uid"]
            if target_uid == data.get("ownerId"):
                raise FirestoreServiceError("Owner is already part of this trip.", status_code=400)

            trip_ref.update(
                {
                    "collaborators": admin_firestore.ArrayUnion([target_uid]),
                    f"collaboratorRoles.{target_uid}": role,
                    f"collaboratorProfiles.{target_uid}": {
                        "uid": target_uid,
                        "email": normalized_email,
                        "displayName": target_profile.get("displayName", normalized_email.split("@")[0]),
                        "photoURL": target_profile.get("photoURL"),
                        "role": role,
                        "joinedAt": now,
                    },
                    "updatedAt": now,
                }
            )
        else:
            trip_ref.update(
                {
                    "pendingInvites": admin_firestore.ArrayUnion([normalized_email]),
                    f"pendingInviteRoles.{normalized_email}": role,
                    "updatedAt": now,
                }
            )

        return _serialize_doc(trip_ref.get())

    def remove_collaborator(self, trip_id: str, target_uid: str, acting_user: Dict[str, Any]) -> Dict[str, Any]:
        db = self._require_db()
        trip_ref = db.collection(self.TRIPS_COLLECTION).document(trip_id)
        doc = trip_ref.get()
        if not doc.exists:
            raise FirestoreServiceError("Trip not found.", status_code=404)

        data = doc.to_dict() or {}
        owner_id = data.get("ownerId")
        if target_uid == owner_id:
            raise FirestoreServiceError("Cannot remove the trip owner.", status_code=400)

        if acting_user["uid"] != owner_id and acting_user["uid"] != target_uid:
            raise FirestoreServiceError("Not authorized to remove this collaborator.", status_code=403)

        trip_ref.update(
            {
                "collaborators": admin_firestore.ArrayRemove([target_uid]),
                f"collaboratorRoles.{target_uid}": admin_firestore.DELETE_FIELD,
                f"collaboratorProfiles.{target_uid}": admin_firestore.DELETE_FIELD,
                "updatedAt": _utc_now_iso(),
            }
        )
        return _serialize_doc(trip_ref.get())

    def join_trip_by_share_token(self, share_token: str, user: Dict[str, Any]) -> Dict[str, Any]:
        db = self._require_db()
        matches = list(
            db.collection(self.TRIPS_COLLECTION)
            .where("shareToken", "==", share_token)
            .limit(1)
            .stream()
        )
        if not matches:
            raise FirestoreServiceError("Invalid or expired share link.", status_code=404)

        doc = matches[0]
        data = doc.to_dict() or {}
        if not data.get("isPublicLinkEnabled", False):
            raise FirestoreServiceError("Live link sharing has been disabled for this trip.", status_code=403)

        uid = user["uid"]
        if uid not in data.get("collaborators", []):
            assigned_role = data.get("shareLinkRole", "editor")
            if assigned_role not in ("editor", "viewer"):
                assigned_role = "viewer"
            now = _utc_now_iso()
            doc.reference.update(
                {
                    "collaborators": admin_firestore.ArrayUnion([uid]),
                    f"collaboratorRoles.{uid}": assigned_role,
                    f"collaboratorProfiles.{uid}": {
                        "uid": uid,
                        "email": (user.get("email") or "").lower(),
                        "displayName": user.get("name") or "Collaborator",
                        "photoURL": user.get("picture"),
                        "role": assigned_role,
                        "joinedAt": now,
                    },
                    "updatedAt": now,
                }
            )

        return _serialize_doc(doc.reference.get())

    def _lookup_user_by_email(self, db, email: str) -> Optional[Dict[str, Any]]:
        docs = list(
            db.collection(self.USERS_COLLECTION).where("email", "==", email).limit(1).stream()
        )
        if docs:
            return docs[0].to_dict()

        try:
            user_record = firebase_auth.get_user_by_email(email)
            return {
                "uid": user_record.uid,
                "email": (user_record.email or email).lower(),
                "displayName": user_record.display_name or email.split("@")[0],
                "photoURL": user_record.photo_url,
            }
        except Exception:
            return None
