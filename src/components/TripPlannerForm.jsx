import { useState } from 'react'
import { motion } from 'framer-motion'

const TripPlannerForm = ({ onSubmit, loading, tripType, scope, selectedState, onBack }) => {
  const [formData, setFormData] = useState({
    destination: '',
    days: 3,
    budget: 'medium',
    interests: [],
    travelType: 'couple',
    accommodation: 'medium',
    pace: 'balanced'
  })

  const isIndianTrip = tripType === 'indian'
  const currencySymbol = isIndianTrip ? '₹' : '$'
  const currencyName = isIndianTrip ? 'INR' : 'USD'

  // Get appropriate destination placeholder
  const getDestinationPlaceholder = () => {
    if (tripType === 'foreign') {
      return 'e.g., Paris, Tokyo, New York'
    }
    if (scope === 'state' && selectedState) {
      return `e.g., destinations in ${selectedState}`
    }
    if (scope === 'all_india') {
      return 'e.g., Golden Triangle, Kerala, Rajasthan'
    }
    return 'e.g., Goa, Kerala, Rajasthan'
  }

  // Get budget options based on trip type
  const getBudgetOptions = () => {
    if (isIndianTrip) {
      return [
        { value: 'low', label: 'Budget-Friendly (₹2,000-5,000/day)' },
        { value: 'medium', label: 'Moderate (₹5,000-12,000/day)' },
        { value: 'high', label: 'Luxury (₹12,000+/day)' }
      ]
    } else {
      return [
        { value: 'low', label: 'Budget-Friendly ($50-100/day)' },
        { value: 'medium', label: 'Moderate ($100-200/day)' },
        { value: 'high', label: 'Luxury ($200+/day)' }
      ]
    }
  }

  const interests = [
    { id: 'adventure', label: 'Adventure' },
    { id: 'culture', label: 'Culture & Heritage' },
    { id: 'food', label: 'Food' },
    { id: 'nature', label: 'Nature' },
    { id: 'shopping', label: 'Shopping' },
    { id: 'nightlife', label: 'Nightlife' },
    { id: 'relaxation', label: 'Relaxation' }
  ]

  const handleInterestToggle = (interestId) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interestId)
        ? prev.interests.filter(id => id !== interestId)
        : [...prev.interests, interestId]
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.destination.trim()) {
      alert('Please enter a destination')
      return
    }
    if (formData.interests.length === 0) {
      alert('Please select at least one interest')
      return
    }
    onSubmit(formData)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="card max-w-4xl mx-auto"
    >
      <div className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          Back
        </button>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Plan Your {tripType === 'indian' ? 'Indian' : 'International'} Trip
        </h2>
        <p className="text-gray-600">
          {scope === 'state' && selectedState ?
            `Exploring ${selectedState} • Costs in ${currencyName}` :
            scope === 'all_india' ?
              `Multi-state Indian journey • Costs in ${currencyName}` :
              `Tell us your preferences and we'll create the perfect itinerary • Costs in ${currencyName}`
          }
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Destination */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
            Destination
          </label>
          <input
            type="text"
            value={formData.destination}
            onChange={(e) => setFormData(prev => ({ ...prev, destination: e.target.value }))}
            placeholder={getDestinationPlaceholder()}
            className="input-field"
          />
        </div>

        {/* Days and Budget */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              Number of Days
            </label>
            <select
              value={formData.days}
              onChange={(e) => setFormData(prev => ({ ...prev, days: parseInt(e.target.value) }))}
              className="input-field"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14].map(day => (
                <option key={day} value={day}>{day} {day === 1 ? 'day' : 'days'}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              Budget Level
            </label>
            <select
              value={formData.budget}
              onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
              className="input-field"
            >
              {getBudgetOptions().map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interests */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
            Your Interests
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {interests.map((interest) => (
              <button
                key={interest.id}
                type="button"
                onClick={() => handleInterestToggle(interest.id)}
                className={`p-3 rounded-lg border-2 transition-all duration-200 text-sm font-medium ${formData.interests.includes(interest.id)
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
              >
                <div className="text-lg mb-1">{interest.icon}</div>
                {interest.label}
              </button>
            ))}
          </div>
        </div>

        {/* Travel Type and Preferences */}
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              Travel Type
            </label>
            <select
              value={formData.travelType}
              onChange={(e) => setFormData(prev => ({ ...prev, travelType: e.target.value }))}
              className="input-field"
            >
              <option value="solo">Solo</option>
              <option value="couple">Couple</option>
              <option value="family">Family</option>
              <option value="friends">Friends</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Accommodation
            </label>
            <select
              value={formData.accommodation}
              onChange={(e) => setFormData(prev => ({ ...prev, accommodation: e.target.value }))}
              className="input-field"
            >
              <option value="budget">Budget</option>
              <option value="medium">Mid-range</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Travel Pace
            </label>
            <select
              value={formData.pace}
              onChange={(e) => setFormData(prev => ({ ...prev, pace: e.target.value }))}
              className="input-field"
            >
              <option value="relaxed">Relaxed</option>
              <option value="balanced">Balanced</option>
              <option value="fast">Fast-paced</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="text-center pt-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full md:w-auto min-w-[200px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                Generating Trip...
              </div>
            ) : (
              'Generate My Trip'
            )}
          </button>
        </div>
      </form>
    </motion.div>
  )
}

export default TripPlannerForm
