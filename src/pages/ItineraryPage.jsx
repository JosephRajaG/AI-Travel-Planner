import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import ItineraryDay from '../components/ItineraryDay'
import ItineraryMap from '../components/ItineraryMap'
import LoadingSpinner from '../components/LoadingSpinner'

const ItineraryPage = ({ itinerary, loading }) => {
  if (loading) {
    return <LoadingSpinner />
  }

  if (!itinerary) {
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

  const totalCost = itinerary.days?.reduce((sum, day) => sum + (day.estimatedCost || 0), 0) || 0
  const currencySymbol = itinerary.currencySymbol || '$'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-gray-600 hover:text-gray-900">
                Back
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                  {itinerary.destination}
                </h1>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                  <span>
                    {itinerary.days?.length || 0} days
                  </span>
                  <span>
                    {currencySymbol}{totalCost.toLocaleString()} total
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Share
              </button>
              <button className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Download PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Itinerary Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {itinerary.summary && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <h2 className="text-xl font-semibold text-gray-900 mb-3">Trip Overview</h2>
                <p className="text-gray-600">{itinerary.summary}</p>
              </motion.div>
            )}

            <div className="space-y-4">
              {itinerary.days?.map((day, index) => (
                <ItineraryDay
                  key={index}
                  day={day}
                  dayNumber={index + 1}
                  delay={index * 0.1}
                  currencySymbol={currencySymbol}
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
            <ItineraryMap itinerary={itinerary} />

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
                  <span className="font-medium">{itinerary.days?.length || 0} days</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Cost</span>
                  <span className="font-medium text-green-600">{currencySymbol}{totalCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Daily Average</span>
                  <span className="font-medium">
                    {currencySymbol}{Math.round(totalCost / (itinerary.days?.length || 1)).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Travel Style</span>
                  <span className="font-medium capitalize">{itinerary.travelType || 'N/A'}</span>
                </div>
              </div>
            </motion.div>

            {itinerary.tips && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="card"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Local Tips</h3>
                <div className="space-y-2">
                  {itinerary.tips.map((tip, index) => (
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
    </div>
  )
}

export default ItineraryPage