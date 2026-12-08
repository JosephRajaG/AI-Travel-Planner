import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Cloud, CloudOff, UploadCloud, LogIn, Share2, Users } from 'lucide-react'
import ItineraryDay from '../components/ItineraryDay'
import ItineraryMap from '../components/ItineraryMap'
import LoadingSpinner from '../components/LoadingSpinner'
import ShareModal from '../components/ShareModal'
import { useAuth } from '../context/AuthContext'
import {
  joinTripByShareLink,
  saveTripToCloud,
  subscribeToTrip,
  updateTripItinerary,
} from '../services/tripService'

const ItineraryPage = ({ itinerary: localItinerary, loading: generating }) => {
  const { tripId } = useParams()
  const [searchParams] = useSearchParams()
  const shareToken = searchParams.get('share')
  const navigate = useNavigate()
  const { user, loading: authLoading, openAuthModal, isFirebaseConfigured } = useAuth()

  const [cloudTrip, setCloudTrip] = useState(null)
  const [cloudLoading, setCloudLoading] = useState(Boolean(tripId))
  const [cloudError, setCloudError] = useState('')
  const [saving, setSaving] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)

  const isCloudMode = Boolean(tripId)

  // Join shared trip via live link if ?share=<token> is present and user is authenticated
  useEffect(() => {
    if (!tripId || !isFirebaseConfigured || authLoading) return undefined

    let cancelled = false
    let unsubscribe = () => {}

    const connectToTrip = async () => {
      if (!user) {
        setCloudLoading(false)
        return
      }

      setCloudLoading(true)
      setCloudError('')

      try {
        if (shareToken) {
          await joinTripByShareLink(tripId, shareToken, user)
        }
      } catch (err) {
        if (!cancelled) {
          setCloudError(err.message || 'Unable to join shared trip.')
        }
      }

      if (cancelled) return

      unsubscribe = subscribeToTrip(
        tripId,
        (tripData) => {
          if (cancelled) return
          if (!tripData) {
            setCloudError('Trip not found or has been deleted.')
            setCloudTrip(null)
          } else {
            setCloudTrip(tripData)
            setCloudError('')
          }
          setCloudLoading(false)
        },
        (err) => {
          if (cancelled) return
          console.error('Firestore trip subscription error:', err)
          setCloudError(
            'You do not have permission to view this trip, or Firestore is unreachable.'
          )
          setCloudLoading(false)
        }
      )
    }

    connectToTrip()

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [tripId, shareToken, user, authLoading, isFirebaseConfigured])

  const activeItinerary = isCloudMode ? cloudTrip : localItinerary

  const handleSaveToCloud = async () => {
    if (!user) {
      openAuthModal()
      return
    }
    if (!activeItinerary) return

    setSaving(true)
    try {
      const saved = await saveTripToCloud(activeItinerary, user)
      navigate(`/trip/${saved.id}`, { replace: true })
    } catch (err) {
      alert(err.message || 'Failed to save trip to Cloud Firestore.')
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateDay = async (dayIndex, updatedDay) => {
    if (!isCloudMode || !cloudTrip || !user) return
    const nextDays = [...(cloudTrip.days || [])]
    nextDays[dayIndex] = updatedDay

    setSaving(true)
    try {
      await updateTripItinerary(cloudTrip.id, { days: nextDays }, user)
    } catch (err) {
      alert(err.message || 'Failed to sync edit to Cloud Firestore.')
    } finally {
      setSaving(false)
    }
  }

  if (generating || (isCloudMode && (authLoading || cloudLoading))) {
    return <LoadingSpinner />
  }

  if (isCloudMode && !user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4">
        <div className="card max-w-md w-full text-center space-y-4">
          <Users className="w-12 h-12 text-primary-600 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-900">
            {shareToken ? 'You were invited to collaborate' : 'Sign in to open this trip'}
          </h2>
          <p className="text-sm text-gray-600">
            Sign in with Google or Email/Password to view and collaborate on this itinerary in real
            time.
          </p>
          <button
            onClick={openAuthModal}
            className="btn-primary inline-flex items-center justify-center space-x-2 py-2.5 px-5 mx-auto"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Continue</span>
          </button>
        </div>
      </div>
    )
  }

  if (isCloudMode && cloudError) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="card max-w-md w-full text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Unable to Open Trip</h2>
          <p className="text-sm text-red-600">{cloudError}</p>
          <div className="flex justify-center space-x-3">
            <Link to="/trips" className="btn-primary py-2 px-4 text-sm">
              My Trips
            </Link>
            <Link
              to="/"
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700"
            >
              Plan New Trip
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!activeItinerary) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No itinerary found</h2>
          <Link to="/" className="btn-primary">
            Plan a New Trip
          </Link>
        </div>
      </div>
    )
  }

  const userRole = isCloudMode
    ? activeItinerary.collaboratorRoles?.[user?.uid] ||
      (activeItinerary.ownerId === user?.uid ? 'owner' : 'viewer')
    : 'owner'
  const canEdit = isCloudMode && (userRole === 'owner' || userRole === 'editor')
  const collaboratorCount = activeItinerary.collaborators?.length || 1

  const totalCost =
    activeItinerary.days?.reduce((sum, day) => sum + (Number(day.estimatedCost) || 0), 0) || 0
  const currencySymbol = activeItinerary.currencySymbol || '$'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <Link to={isCloudMode ? '/trips' : '/'} className="text-gray-600 hover:text-gray-900">
                Back
              </Link>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {activeItinerary.destination}
                  </h1>
                  {isCloudMode && (
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-primary-50 text-primary-700 capitalize">
                      {userRole}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mt-1">
                  <span>{activeItinerary.days?.length || 0} days</span>
                  <span>
                    {currencySymbol}
                    {totalCost.toLocaleString()} total
                  </span>
                  {isCloudMode && (
                    <span className="inline-flex items-center space-x-1 text-xs">
                      {activeItinerary._fromCache ? (
                        <>
                          <CloudOff className="w-3.5 h-3.5 text-amber-600" />
                          <span className="text-amber-700">Offline cache</span>
                        </>
                      ) : (
                        <>
                          <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">
                            {saving ? 'Syncing...' : 'Live synced'}
                          </span>
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!isCloudMode ? (
                <button
                  onClick={handleSaveToCloud}
                  disabled={saving || !isFirebaseConfigured}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm disabled:opacity-50"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : user ? 'Save to Cloud' : 'Sign In & Save'}</span>
                </button>
              ) : (
                <button
                  onClick={() => setShareModalOpen(true)}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share ({collaboratorCount})</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                Print / PDF
              </button>
            </div>
          </div>

          {/* Live collaboration banner */}
          {isCloudMode && (
            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-primary-600" />
                <span>
                  Real-time collaboration active &middot;{' '}
                  {canEdit
                    ? 'You can edit activities, themes, and notes live'
                    : 'View-only access'}
                </span>
              </div>
              {activeItinerary.lastEditedBy?.displayName && (
                <span>
                  Last updated by <strong>{activeItinerary.lastEditedBy.displayName}</strong>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Itinerary Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {activeItinerary.summary && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <h2 className="text-xl font-semibold text-gray-900 mb-3">Trip Overview</h2>
                <p className="text-gray-600">{activeItinerary.summary}</p>
              </motion.div>
            )}

            <div className="space-y-4">
              {activeItinerary.days?.map((day, index) => (
                <ItineraryDay
                  key={index}
                  day={day}
                  dayNumber={index + 1}
                  delay={index * 0.1}
                  currencySymbol={currencySymbol}
                  editable={canEdit}
                  onUpdateDay={handleUpdateDay}
                />
              )) || (
                <div className="card text-center py-8">
                  <p className="text-gray-500">No daily itinerary available</p>
                </div>
              )}
            </div>
          </div>

          {/* Map and Summary */}
          <div className="space-y-6">
            <ItineraryMap itinerary={activeItinerary} />

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="card"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Trip Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium">{activeItinerary.days?.length || 0} days</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Cost</span>
                  <span className="font-medium text-green-600">
                    {currencySymbol}
                    {totalCost.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Daily Average</span>
                  <span className="font-medium">
                    {currencySymbol}
                    {Math.round(totalCost / (activeItinerary.days?.length || 1)).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Travel Style</span>
                  <span className="font-medium capitalize">
                    {activeItinerary.travelType || 'N/A'}
                  </span>
                </div>
              </div>
            </motion.div>

            {activeItinerary.tips && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Local Tips</h3>
                <div className="space-y-2">
                  {activeItinerary.tips.map((tip, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
                      <p className="text-sm text-gray-600">{tip}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {isCloudMode && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          trip={cloudTrip}
          currentUser={user}
        />
      )}
    </div>
  )
}

export default ItineraryPage
