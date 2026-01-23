import { Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import HomePage from './pages/HomePage'
import ItineraryPage from './pages/ItineraryPage'
import Navbar from './components/Navbar'

function App() {
  const [itinerary, setItinerary] = useState(null)
  const [loading, setLoading] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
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
      </Routes>
    </div>
  )
}

export default App