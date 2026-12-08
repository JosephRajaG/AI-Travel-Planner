# Cloud Firestore Schema & Real-Time Collaboration Design

## Collections

### 1. `users/{uid}`
Stores authenticated user profiles synced on Google Sign-In or Email/Password login.

| Field | Type | Description |
| --- | --- | --- |
| `uid` | `string` | Firebase Auth UID (document ID) |
| `email` | `string` | Lowercased email address (used for collaborator lookup) |
| `displayName` | `string` | User's display name |
| `photoURL` | `string \| null` | Profile avatar URL (e.g., from Google Sign-In) |
| `provider` | `string` | `"google.com"` or `"password"` |
| `createdAt` | `string (ISO-8601)` | First sign-in timestamp |
| `updatedAt` | `string (ISO-8601)` | Last profile update timestamp |
| `lastLoginAt` | `string (ISO-8601)` | Most recent sign-in timestamp |

---

### 2. `trips/{tripId}`
Stores cloud-saved itineraries, share settings, and multi-user collaborator metadata for real-time `onSnapshot` sync and offline IndexedDB caching.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Auto-generated Firestore document ID |
| `ownerId` | `string` | UID of the trip creator |
| `ownerEmail` | `string` | Lowercased email of the trip creator |
| `ownerName` | `string` | Display name of the trip creator |
| `title` | `string` | Trip title (defaults to `destination`) |
| `destination` | `string` | Destination name |
| `summary` | `string` | Overview paragraph of the itinerary |
| `travelType` | `string` | `solo`, `couple`, `family`, `friends` |
| `tripType` | `string \| null` | `indian` or `foreign` |
| `scope` | `string \| null` | `all_india` or `state` |
| `state` | `string \| null` | Selected Indian state if applicable |
| `currencySymbol` | `string` | Currency symbol (`₹` or `$`) |
| `days` | `Array<Day>` | Day-by-day itinerary (`theme`, `estimatedCost`, `notes`, `morning[]`, `afternoon[]`, `evening[]`) |
| `tips` | `Array<string>` | Local travel tips |
| `weather` | `map \| null` | Optional weather snapshot |
| `collaborators` | `Array<string>` | Array of Firebase UIDs (includes `ownerId` + collaborators) for `array-contains` queries & security rules |
| `collaboratorRoles` | `map<uid, role>` | Role per UID: `"owner"`, `"editor"`, or `"viewer"` |
| `collaboratorProfiles` | `map<uid, Profile>` | Cached `{ uid, email, displayName, photoURL, role, joinedAt }` per collaborator |
| `pendingInvites` | `Array<string>` | Lowercased emails of invited users who have not yet signed up/logged in |
| `pendingInviteRoles` | `map<email, role>` | Role to assign when a pending invitee signs in |
| `shareToken` | `string` | Secret token used in live share URLs (`/trip/{tripId}?share={shareToken}`) |
| `isPublicLinkEnabled` | `boolean` | Whether anyone with the live link can join & collaborate |
| `shareLinkRole` | `string` | Role granted to live-link joiners (`"editor"` or `"viewer"`) |
| `version` | `number` | Monotonically incremented revision number |
| `lastEditedBy` | `map` | `{ uid, displayName, email, updatedAt }` |
| `createdAt` | `string (ISO-8601)` | Creation timestamp |
| `updatedAt` | `string (ISO-8601)` | Last modification timestamp |

## Real-Time Sync & Offline Persistence
- **Frontend Offline Access**: Firestore is initialized with `persistentLocalCache({ tabManager: persistentMultipleTabManager() })` so saved and shared trips remain readable and queue edits offline in IndexedDB.
- **Live Collaboration**: `ItineraryPage` subscribes to `onSnapshot(doc(db, 'trips', tripId))` so edits made by any collaborator (adding/editing/deleting activities, updating day themes or notes) appear immediately for all connected users.
- **Backend Verification**: Every protected FastAPI endpoint (`/auth/me`, `/trips/*`) verifies the caller's Firebase ID token via `FirebaseAuthMiddleware`.
