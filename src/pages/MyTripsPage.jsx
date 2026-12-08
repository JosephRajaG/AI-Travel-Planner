import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CloudOff, ExternalLink, LogIn, MapPin, Plus, Trash2, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { deleteTrip, subscribeToUserTrips } from '../services/tripService'

const MyTripsPage = () => {
  const { user, loading: authLoading, openAuthModal, isFirebaseConfigured } = useAuth()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (authLoading) return
    if (!user || !isFirebaseConfigured) {
      setTrips([])
      setLoading(false)
      return undefined
    }

    setLoading(true)
    const unsubscribe = subscribeToUserTrips(
      user.uid,
      (nextTrips) => {
        setTrips(nextTrips)
        setLoading(false)
        setError('')
      },
      (err) => {
        console.error('Failed to subscribe to trips:', err)
        setError('Unable to load cloud trips. Check your Firestore rules or connection.')
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [user, authLoading, isFirebaseConfigured])

  const handleDelete = async (tripId, destination) => {
    if (!window.confirm(`Delete "${destination}" from the cloud? This cannot be undone.`)) {
      return
    }
    try {
      await deleteTrip(tripId)
    } catch (err) {
      alert(err.message || 'Failed to delete trip.')
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-600 text-sm">Syncing your cloud trips...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="card text-center py-12 space-y-4">
          <Users className="w-12 h-12 text-primary-600 mx-auto" />
          <h1 className="text-2xl font-bold text-gray-900">Sign in to view your Cloud Trips</h1>
          <p className="text-gray-600 max-w-md mx-auto text-sm">
            Save AI-generated itineraries to Cloud Firestore, collaborate in real time with friends
            and family, and access your plans even when offline.
          </p>
          <div className="pt-2 flex justify-center space-x-3">
            <button
              onClick={openAuthModal}
              className="btn-primary inline-flex items-center space-x-2 py-2.5 px-5"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Create Account</span>
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
            >
              Plan a Trip
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Cloud Trips</h1>
          <p className="text-sm text-gray-600 mt-1">
            Real-time synced trips owned by you or shared with you
          </p>
        </div>
        <Link
          to="/"
          className="btn-primary inline-flex items-center justify-center space-x-2 py-2.5 px-5"
        >
          <Plus className="w-4 h-4" />
          <span>Plan New Trip</span>
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      {trips.length === 0 ? (
        <div className="card text-center py-14 space-y-4">
          <MapPin className="w-10 h-10 text-gray-400 mx-auto" />
          <h2 className="text-xl font-semibold text-gray-900">No saved trips yet</h2>
          <p className="text-gray-600 text-sm max-w-md mx-auto">
            Generate a personalized itinerary and click &ldquo;Save to Cloud&rdquo; to store it
            here and invite collaborators.
          </p>
          <Link to="/" className="btn-primary inline-block py-2.5 px-5">
            Create Your First Itinerary
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => {
            const isOwner = trip.ownerId === user.uid
            const role = trip.collaboratorRoles?.[user.uid] || (isOwner ? 'owner' : 'editor')
            const totalCost =
              trip.days?.reduce((sum, day) => sum + (Number(day.estimatedCost) || 0), 0) || 0
            const currency = trip.currencySymbol || '$'
            const collaboratorCount = trip.collaborators?.length || 1

            return (
              <div
                key={trip.id}
                className="card flex flex-col justify-between hover:shadow-xl transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-xl font-bold text-gray-900 line-clamp-1">
                      {trip.title || trip.destination}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize flex-shrink-0 ${
                        isOwner
                          ? 'bg-primary-50 text-primary-700'
                          : 'bg-purple-50 text-purple-700'
                      }`}
                    >
                      {role}
                    </span>
                  </div>

                  {trip.summary && (
                    <p className="text-sm text-gray-600 line-clamp-2">{trip.summary}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-1">
                    <span className="inline-flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{trip.days?.length || 0} days</span>
                    </span>
                    <span className="font-semibold text-emerald-600">
                      {currency}
                      {totalCost.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center space-x-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>
                        {collaboratorCount}{' '}
                        {collaboratorCount === 1 ? 'traveler' : 'travelers'}
                      </span>
                    </span>
                    {trip._fromCache && (
                      <span className="inline-flex items-center space-x-1 text-amber-600">
                        <CloudOff className="w-3.5 h-3.5" />
                        <span>Cached</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-5 mt-5 border-t border-gray-100">
                  <span className="text-xs text-gray-400">
                    {trip.lastEditedBy?.displayName
                      ? `Edited by ${trip.lastEditedBy.displayName}`
                      : 'Saved in cloud'}
                  </span>
                  <div className="flex items-center space-x-2">
                    {isOwner && (
                      <button
                        onClick={() => handleDelete(trip.id, trip.destination)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                        title="Delete trip"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <Link
                      to={`/trip/${trip.id}`}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium rounded-lg transition-colors"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyTripsPage
