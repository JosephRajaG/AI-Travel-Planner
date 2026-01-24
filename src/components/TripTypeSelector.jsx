import { motion } from 'framer-motion'

const TripTypeSelector = ({ onSelectTripType }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="card max-w-2xl mx-auto"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Choose Your Travel Experience
        </h2>
        <p className="text-gray-600">
          Select the type of trip you'd like to plan
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectTripType('indian')}
          className="p-6 border-2 border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 text-left group"
        >
          <div className="flex items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Indian Trips</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Explore the incredible diversity of India - from the Himalayas to Kerala backwaters,
            from Rajasthan's palaces to Goa's beaches.
          </p>
          <div className="flex items-center text-sm text-gray-500">
            <span>Costs in ₹ (INR) • Local experiences</span>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectTripType('foreign')}
          className="p-6 border-2 border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 text-left group"
        >
          <div className="flex items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Foreign Trips</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Discover amazing destinations around the world - from European cities
            to Asian adventures, from American landmarks to exotic islands.
          </p>
          <div className="flex items-center text-sm text-gray-500">
            <span>Costs in $ (USD) • International experiences</span>
          </div>
        </motion.button>
      </div>
    </motion.div>
  )
}

export default TripTypeSelector
