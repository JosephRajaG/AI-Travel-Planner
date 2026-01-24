import { motion } from 'framer-motion'

const ItineraryMap = ({ itinerary }) => {
  // Mock map component - in production, integrate with Leaflet or Google Maps
  const attractions = []

  // Extract attractions from itinerary
  if (itinerary.days) {
    itinerary.days.forEach((day, dayIndex) => {
      ['morning', 'afternoon', 'evening'].forEach(timeSlot => {
        if (day[timeSlot]) {
          day[timeSlot].forEach(activity => {
            if (activity.location) {
              attractions.push({
                name: activity.name,
                location: activity.location,
                day: dayIndex + 1,
                coordinates: activity.coordinates || { lat: 0, lng: 0 }
              })
            }
          })
        }
      })
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Trip Map
        </h3>
        <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
          View Full Map
        </button>
      </div>

      {/* Mock Map Display */}
      <div className="bg-gradient-to-br from-blue-100 to-green-100 rounded-lg h-64 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-green-500/10"></div>

        {/* Mock Map Pins */}
        <div className="relative z-10 text-center">
          <div className="text-4xl mb-2"></div>
          <p className="text-gray-700 font-medium">{itinerary.destination}</p>
          <p className="text-sm text-gray-500">Interactive map coming soon</p>
        </div>

        {/* Mock location pins scattered around */}
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-lg"
            style={{
              top: `${20 + i * 15}%`,
              left: `${15 + i * 20}%`,
            }}
          />
        ))}
      </div>

      {/* Attractions List */}
      {attractions.length > 0 && (
        <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Key Locations</h4>
          {attractions.slice(0, 6).map((attraction, index) => (
            <div key={index} className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-gray-700">{attraction.name}</span>
              </div>
              <span className="text-gray-500 text-xs">Day {attraction.day}</span>
            </div>
          ))}
          {attractions.length > 6 && (
            <p className="text-xs text-gray-500 text-center pt-2">
              +{attractions.length - 6} more locations
            </p>
          )}
        </div>
      )}
    </motion.div>
  )
}

export default ItineraryMap
