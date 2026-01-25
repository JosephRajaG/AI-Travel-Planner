import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import HeroSection from '../components/HeroSection'
import TripPlannerForm from '../components/TripPlannerForm'
import TripTypeSelector from '../components/TripTypeSelector'
import IndianTripSelector from '../components/IndianTripSelector'
import StateSelector from '../components/StateSelector'
import { generateItinerary } from '../services/api'

const HomePage = ({ setItinerary, loading, setLoading }) => {
  const navigate = useNavigate()
  const [tripType, setTripType] = useState(null) // 'indian' or 'foreign'
  const [indianScope, setIndianScope] = useState(null) // 'all_india' or 'state'
  const [selectedState, setSelectedState] = useState(null)

  const handleSelectTripType = (type) => {
    setTripType(type)
    if (type === 'foreign') {
      // Skip Indian-specific selections for foreign trips
      setIndianScope(null)
      setSelectedState(null)
    }
  }

  const handleSelectIndianScope = (scope) => {
    setIndianScope(scope)
    if (scope === 'all_india') {
      setSelectedState(null)
    }
  }

  const handleSelectState = (state) => {
    setSelectedState(state)
  }

  const handleBack = () => {
    if (selectedState) {
      setSelectedState(null)
    } else if (indianScope) {
      setIndianScope(null)
    } else if (tripType) {
      setTripType(null)
    }
  }

  const handleGenerateTrip = async (formData) => {
    setLoading(true)
    try {
      // Add trip type context to form data
      const enhancedFormData = {
        ...formData,
        tripType,
        scope: indianScope,
        state: selectedState
      }

      const result = await generateItinerary(enhancedFormData)
      setItinerary(result)
      navigate('/itinerary')
    } catch (error) {
      console.error('Error generating itinerary:', error)
      alert('Failed to generate itinerary. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Determine which component to show
  const renderCurrentStep = () => {
    if (!tripType) {
      return <TripTypeSelector onSelectTripType={handleSelectTripType} />
    }

    if (tripType === 'indian' && !indianScope) {
      return <IndianTripSelector onSelectScope={handleSelectIndianScope} onBack={handleBack} />
    }

    if (tripType === 'indian' && indianScope === 'state' && !selectedState) {
      return <StateSelector onSelectState={handleSelectState} onBack={handleBack} />
    }

    // Show the trip planner form
    return (
      <TripPlannerForm
        onSubmit={handleGenerateTrip}
        loading={loading}
        tripType={tripType}
        scope={indianScope}
        selectedState={selectedState}
        onBack={handleBack}
      />
    )
  }

  return (
    <div className="min-h-screen">
      <HeroSection />

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10"
      >
        {renderCurrentStep()}
      </motion.div>

      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose AI Travel Planner?
            </h2>
            <p className="text-lg text-gray-600 mb-12">
              Experience personalized travel planning powered by artificial intelligence
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Personalized Itineraries",
                description: "AI-generated plans tailored to your interests, budget, and travel style"
              },
              {
                title: "Smart Recommendations",
                description: "Discover hidden gems and popular attractions based on real-time data"
              },
              {
                title: "Budget Optimization",
                description: "Get the most value from your trip with intelligent cost planning"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                className="card text-center"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage