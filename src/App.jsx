import { Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import HomePage from './pages/HomePage'
import ItineraryPage from './pages/ItineraryPage'
import MyTripsPage from './pages/MyTripsPage'
import Navbar from './components/Navbar'
import AuthModal from './components/AuthModal'
import { AuthProvider } from './context/AuthContext'

function App() {
  const [itinerary, setItinerary] = useState(null)
  const [loading, setLoading] = useState(false)

  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <AuthModal />
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                setItinerary={setItinerary}
                loading={loading}
                setLoading={setLoading}
              />
            }
          />
          <Route
            path="/itinerary"
            element={
              <ItineraryPage
                itinerary={itinerary}
                loading={loading}
              />
            }
          />
          <Route path="/trips" element={<MyTripsPage />} />
          <Route
            path="/trip/:tripId"
            element={<ItineraryPage itinerary={itinerary} loading={loading} />}
          />
        </Routes>
      </div>
    </AuthProvider>
  )
}

export default App
