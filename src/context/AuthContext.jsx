import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider, isFirebaseConfigured } from '../config/firebase'
import { verifyBackendAuth } from '../services/api'
import { claimPendingInvitesForUser } from '../services/tripService'

const AuthContext = createContext(null)

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}

const syncUserProfile = async (firebaseUser) => {
  if (!firebaseUser || !db) return

  const now = new Date().toISOString()
  const email = (firebaseUser.email || '').toLowerCase()
  const displayName =
    firebaseUser.displayName || email.split('@')[0] || 'Traveler'
  const provider =
    firebaseUser.providerData?.[0]?.providerId || 'password'

  const userRef = doc(db, 'users', firebaseUser.uid)
  await setDoc(
    userRef,
    {
      uid: firebaseUser.uid,
      email,
      displayName,
      photoURL: firebaseUser.photoURL || null,
      provider,
      lastLoginAt: now,
      updatedAt: now,
    },
    { merge: true }
  )

  await claimPendingInvitesForUser({
    uid: firebaseUser.uid,
    email,
    displayName,
    photoURL: firebaseUser.photoURL || null,
  })
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [backendVerified, setBackendVerified] = useState(false)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      return undefined
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)

      if (firebaseUser) {
        try {
          await syncUserProfile(firebaseUser)
        } catch (err) {
          console.warn('Firestore profile sync skipped:', err.message)
        }

        try {
          const result = await verifyBackendAuth()
          setBackendVerified(Boolean(result?.verified))
        } catch {
          setBackendVerified(false)
        }
      } else {
        setBackendVerified(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const assertConfigured = () => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase is not configured. Add your VITE_FIREBASE_* keys to .env.'
      )
    }
  }

  const signInWithGoogle = useCallback(async () => {
    assertConfigured()
    const credential = await signInWithPopup(auth, googleProvider)
    return credential.user
  }, [])

  const signInWithEmail = useCallback(async (email, password) => {
    assertConfigured()
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
    return credential.user
  }, [])

  const signUpWithEmail = useCallback(async (email, password, displayName) => {
    assertConfigured()
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
    if (displayName?.trim()) {
      await updateProfile(credential.user, { displayName: displayName.trim() })
    }
    await syncUserProfile({
      ...credential.user,
      displayName: displayName?.trim() || credential.user.displayName,
    })
    setUser({ ...credential.user, displayName: displayName?.trim() || credential.user.displayName })
    return credential.user
  }, [])

  const logout = useCallback(async () => {
    if (!auth) return
    await signOut(auth)
    setBackendVerified(false)
  }, [])

  const getIdToken = useCallback(async () => {
    if (!auth?.currentUser) return null
    return auth.currentUser.getIdToken()
  }, [])

  const value = {
    user,
    loading,
    isFirebaseConfigured,
    backendVerified,
    authModalOpen,
    openAuthModal: () => setAuthModalOpen(true),
    closeAuthModal: () => setAuthModalOpen(false),
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    logout,
    getIdToken,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
