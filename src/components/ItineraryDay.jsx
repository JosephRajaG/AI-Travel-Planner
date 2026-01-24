import { useState } from 'react'
import { motion } from 'framer-motion'

const ItineraryDay = ({ day, dayNumber, delay = 0, currencySymbol = '$' }) => {
  const [isExpanded, setIsExpanded] = useState(dayNumber === 1)

  const timeSlots = ['morning', 'afternoon', 'evening']

  const getTimeIcon = (time) => {
    switch (time) {
      case 'morning': return "Morning"
      case 'afternoon': return 'Afternoon'
      case 'evening': return 'Evening'
      default: return "Night"
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      className="card"
    >
      {/* Day Header */}
      <div
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-4">
          <div className="bg-primary-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-semibold">
            {dayNumber}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Day {dayNumber}
            </h3>
            <p className="text-gray-600">{day.theme || 'Explore & Discover'}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="flex items-center text-green-600 font-semibold">
              {currencySymbol}{day.estimatedCost || 0}
            </div>
            <div className="text-sm text-gray-500">estimated cost</div>
          </div>
          <span className="text-gray-400 text-xl">
            {isExpanded ? '−' : '+'}
          </span>
        </div>
      </div>

      {/* Day Content */}
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6 space-y-6"
        >
          {timeSlots.map((timeSlot) => {
            const activities = day[timeSlot] || []
            if (!activities.length) return null

            return (
              <div key={timeSlot} className="border-l-4 border-primary-200 pl-6">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="text-2xl">{getTimeIcon(timeSlot)}</span>
                  <h4 className="text-lg font-semibold text-gray-900 capitalize">
                    {timeSlot}
                  </h4>
                </div>

                <div className="space-y-4">
                  {activities.map((activity, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h5 className="font-semibold text-gray-900">{activity.name}</h5>
                        {activity.rating && (
                          <div className="flex items-center text-yellow-600 font-medium">
                            <span className="text-sm ml-1">Rating: {activity.rating}</span>
                          </div>
                        )}
                      </div>

                      <p className="text-gray-600 text-sm mb-3">{activity.description}</p>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        {activity.duration && (
                          <div className="flex items-center">
                            {activity.duration}
                          </div>
                        )}
                        {activity.location && (
                          <div className="flex items-center">
                            {activity.location}
                          </div>
                        )}
                        {activity.cost && (
                          <div className="flex items-center text-green-600 font-medium">
                            {currencySymbol}{activity.cost}
                          </div>
                        )}
                      </div>

                      {activity.tips && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-blue-800">
                            <span className="font-medium">Tip:</span> {activity.tips}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}

          {day.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h5 className="font-semibold text-yellow-800 mb-2">Day Notes</h5>
              <p className="text-yellow-700 text-sm">{day.notes}</p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}

export default ItineraryDay
