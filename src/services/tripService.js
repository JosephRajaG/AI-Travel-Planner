import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../config/firebase'

const TRIPS_COLLECTION = 'trips'
const USERS_COLLECTION = 'users'

const requireDb = () => {
  if (!db) {
    throw new Error('Firebase Firestore is not configured.')
  }
  return db
}

const generateShareToken = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 20)
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export const saveTripToCloud = async (itinerary, user) => {
  const firestore = requireDb()
  if (!user?.uid) {
    throw new Error('You must be signed in to save a trip to the cloud.')
  }

  const now = new Date().toISOString()
  const email = (user.email || '').toLowerCase()
  const displayName = user.displayName || email.split('@')[0] || 'Traveler'

  const payload = {
    title: itinerary.title || itinerary.destination || 'Untitled Trip',
    destination: itinerary.destination || 'Unknown Destination',
    summary: itinerary.summary || '',
    travelType: itinerary.travelType || 'solo',
    tripType: itinerary.tripType || null,
    scope: itinerary.scope || null,
    state: itinerary.state || null,
    currencySymbol: itinerary.currencySymbol || '$',
    days: itinerary.days || [],
    tips: itinerary.tips || [],
    weather: itinerary.weather || null,
    ownerId: user.uid,
    ownerEmail: email,
    ownerName: displayName,
    collaborators: [user.uid],
    collaboratorRoles: {
      [user.uid]: 'owner',
    },
    collaboratorProfiles: {
      [user.uid]: {
        uid: user.uid,
        email,
        displayName,
        photoURL: user.photoURL || null,
        role: 'owner',
        joinedAt: now,
      },
    },
    pendingInvites: [],
    pendingInviteRoles: {},
    shareToken: generateShareToken(),
    isPublicLinkEnabled: true,
    shareLinkRole: 'editor',
    version: 1,
    lastEditedBy: {
      uid: user.uid,
      displayName,
      email,
      updatedAt: now,
    },
    createdAt: now,
    updatedAt: now,
  }

  const docRef = await addDoc(collection(firestore, TRIPS_COLLECTION), payload)
  return { id: docRef.id, ...payload }
}

export const subscribeToUserTrips = (uid, onUpdate, onError) => {
  const firestore = requireDb()
  const tripsQuery = query(
    collection(firestore, TRIPS_COLLECTION),
    where('collaborators', 'array-contains', uid)
  )

  return onSnapshot(
    tripsQuery,
    { includeMetadataChanges: true },
    (snapshot) => {
      const trips = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
        _fromCache: docSnap.metadata.fromCache,
      }))
      trips.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
      onUpdate(trips, snapshot.metadata)
    },
    (error) => {
      if (onError) onError(error)
    }
  )
}

export const subscribeToTrip = (tripId, onUpdate, onError) => {
  const firestore = requireDb()
  const tripRef = doc(firestore, TRIPS_COLLECTION, tripId)

  return onSnapshot(
    tripRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(null, snapshot.metadata)
        return
      }
      onUpdate(
        {
          id: snapshot.id,
          ...snapshot.data(),
          _fromCache: snapshot.metadata.fromCache,
          _hasPendingWrites: snapshot.metadata.hasPendingWrites,
        },
        snapshot.metadata
      )
    },
    (error) => {
      if (onError) onError(error)
    }
  )
}

export const updateTripItinerary = async (tripId, updates, user) => {
  const firestore = requireDb()
  const tripRef = doc(firestore, TRIPS_COLLECTION, tripId)
  const now = new Date().toISOString()

  await updateDoc(tripRef, {
    ...updates,
    updatedAt: now,
    version: increment(1),
    lastEditedBy: {
      uid: user?.uid || 'unknown',
      displayName: user?.displayName || user?.email?.split('@')[0] || 'Collaborator',
      email: (user?.email || '').toLowerCase(),
      updatedAt: now,
    },
  })
}

export const addCollaboratorByEmail = async (tripId, targetEmail, role = 'editor') => {
  const firestore = requireDb()
  const normalizedEmail = targetEmail.trim().toLowerCase()
  if (!normalizedEmail) {
    throw new Error('Please enter an email address.')
  }

  const tripRef = doc(firestore, TRIPS_COLLECTION, tripId)
  const tripSnap = await getDoc(tripRef)
  if (!tripSnap.exists()) {
    throw new Error('Trip not found.')
  }

  const tripData = tripSnap.data()
  const now = new Date().toISOString()

  const userQuery = query(
    collection(firestore, USERS_COLLECTION),
    where('email', '==', normalizedEmail),
    limit(1)
  )
  const userDocs = await getDocs(userQuery)

  if (!userDocs.empty) {
    const userDoc = userDocs.docs[0].data()
    if (userDoc.uid === tripData.ownerId) {
      throw new Error('The trip owner is already a collaborator.')
    }

    await updateDoc(tripRef, {
      collaborators: arrayUnion(userDoc.uid),
      [`collaboratorRoles.${userDoc.uid}`]: role,
      [`collaboratorProfiles.${userDoc.uid}`]: {
        uid: userDoc.uid,
        email: normalizedEmail,
        displayName: userDoc.displayName || normalizedEmail.split('@')[0],
        photoURL: userDoc.photoURL || null,
        role,
        joinedAt: now,
      },
      updatedAt: now,
    })

    return { status: 'added', email: normalizedEmail, role }
  }

  // User hasn't signed up yet — record pending invite so it auto-claims on sign-in
  await updateDoc(tripRef, {
    pendingInvites: arrayUnion(normalizedEmail),
    [`pendingInviteRoles.${normalizedEmail}`]: role,
    updatedAt: now,
  })

  return { status: 'invited', email: normalizedEmail, role }
}

export const removeCollaborator = async (tripId, targetUid) => {
  const firestore = requireDb()
  const tripRef = doc(firestore, TRIPS_COLLECTION, tripId)
  await updateDoc(tripRef, {
    collaborators: arrayRemove(targetUid),
    [`collaboratorRoles.${targetUid}`]: deleteField(),
    [`collaboratorProfiles.${targetUid}`]: deleteField(),
    updatedAt: new Date().toISOString(),
  })
}

export const removePendingInvite = async (tripId, email) => {
  const firestore = requireDb()
  const normalized = email.trim().toLowerCase()
  const tripRef = doc(firestore, TRIPS_COLLECTION, tripId)
  await updateDoc(tripRef, {
    pendingInvites: arrayRemove(normalized),
    [`pendingInviteRoles.${normalized}`]: deleteField(),
    updatedAt: new Date().toISOString(),
  })
}

export const updateShareSettings = async (
  tripId,
  { isPublicLinkEnabled, shareLinkRole, regenerateToken = false }
) => {
  const firestore = requireDb()
  const tripRef = doc(firestore, TRIPS_COLLECTION, tripId)
  const updates = {
    updatedAt: new Date().toISOString(),
  }

  if (typeof isPublicLinkEnabled === 'boolean') {
    updates.isPublicLinkEnabled = isPublicLinkEnabled
  }
  if (shareLinkRole) {
    updates.shareLinkRole = shareLinkRole
  }
  if (regenerateToken) {
    updates.shareToken = generateShareToken()
  }

  await updateDoc(tripRef, updates)
}

export const joinTripByShareLink = async (tripId, shareToken, user) => {
  const firestore = requireDb()
  if (!user?.uid) {
    throw new Error('Sign in to join this shared trip.')
  }

  const tripRef = doc(firestore, TRIPS_COLLECTION, tripId)
  const tripSnap = await getDoc(tripRef)
  if (!tripSnap.exists()) {
    throw new Error('Shared trip not found.')
  }

  const data = tripSnap.data()
  if (data.collaborators?.includes(user.uid)) {
    return { id: tripSnap.id, ...data }
  }

  if (!data.isPublicLinkEnabled || !shareToken || data.shareToken !== shareToken) {
    throw new Error('This share link is invalid or disabled.')
  }

  const role = data.shareLinkRole === 'viewer' ? 'viewer' : 'editor'
  const now = new Date().toISOString()
  const email = (user.email || '').toLowerCase()
  const displayName = user.displayName || email.split('@')[0] || 'Collaborator'

  await updateDoc(tripRef, {
    collaborators: arrayUnion(user.uid),
    [`collaboratorRoles.${user.uid}`]: role,
    [`collaboratorProfiles.${user.uid}`]: {
      uid: user.uid,
      email,
      displayName,
      photoURL: user.photoURL || null,
      role,
      joinedAt: now,
    },
    updatedAt: now,
  })

  return { id: tripSnap.id, ...data }
}

export const deleteTrip = async (tripId) => {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, TRIPS_COLLECTION, tripId))
}

export const claimPendingInvitesForUser = async (user) => {
  if (!db || !user?.email || !user?.uid) return
  const normalizedEmail = user.email.toLowerCase()

  const pendingQuery = query(
    collection(db, TRIPS_COLLECTION),
    where('pendingInvites', 'array-contains', normalizedEmail)
  )
  const snapshot = await getDocs(pendingQuery)
  if (snapshot.empty) return

  const now = new Date().toISOString()
  await Promise.all(
    snapshot.docs.map((docSnap) => {
      const data = docSnap.data()
      const role = data.pendingInviteRoles?.[normalizedEmail] || 'editor'
      return updateDoc(docSnap.ref, {
        collaborators: arrayUnion(user.uid),
        pendingInvites: arrayRemove(normalizedEmail),
        [`collaboratorRoles.${user.uid}`]: role,
        [`collaboratorProfiles.${user.uid}`]: {
          uid: user.uid,
          email: normalizedEmail,
          displayName: user.displayName || normalizedEmail.split('@')[0],
          photoURL: user.photoURL || null,
          role,
          joinedAt: now,
        },
        updatedAt: now,
      })
    })
  )
}
