import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Cloud, CloudOff, Compass, LogIn, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, loading, backendVerified, openAuthModal, logout } = useAuth()
  const location = useLocation()
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Compass className="w-6 h-6 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">AI Travel Planner</span>
          </Link>

          <div className="flex items-center space-x-4 sm:space-x-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors duration-200 ${
                location.pathname === '/'
                  ? 'text-primary-600'
                  : 'text-gray-600 hover:text-primary-600'
              }`}
            >
              Plan Trip
            </Link>

            <Link
              to="/trips"
              className={`text-sm font-medium transition-colors duration-200 ${
                location.pathname === '/trips'
                  ? 'text-primary-600'
                  : 'text-gray-600 hover:text-primary-600'
              }`}
            >
              My Trips
            </Link>

            <span
              className={`hidden sm:inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
              title={
                isOnline
                  ? 'Connected to Cloud Firestore'
                  : 'Offline mode: cached trips remain accessible'
              }
            >
              {isOnline ? <Cloud className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
              <span>{isOnline ? 'Cloud Sync' : 'Offline'}</span>
            </span>

            {!loading &&
              (user ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        className="w-8 h-8 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-bold">
                        {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="hidden md:block leading-tight">
                      <p className="text-sm font-medium text-gray-900 flex items-center space-x-1">
                        <span>{user.displayName || user.email?.split('@')[0]}</span>
                        {backendVerified && (
                          <ShieldCheck
                            className="w-3.5 h-3.5 text-emerald-600"
                            title="ID token verified by FastAPI backend"
                          />
                        )}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={logout}
                    className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    title="Sign out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={openAuthModal}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
              ))}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
