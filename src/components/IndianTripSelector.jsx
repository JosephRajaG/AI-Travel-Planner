import { motion } from 'framer-motion'

const IndianTripSelector = ({ onSelectScope, onBack }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="card max-w-2xl mx-auto"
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
          Indian Trip Planning
        </h2>
        <p className="text-gray-600">
          Choose how you'd like to explore India
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectScope('all_india')}
          className="p-6 border-2 border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 text-left group"
        >
          <div className="flex items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">All India Trip</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Experience the best of India across multiple states. Perfect for comprehensive
            tours covering diverse regions, cultures, and landscapes.
          </p>
          <div className="flex items-center text-sm text-gray-500">
            <span>Multi-state journey • Diverse experiences</span>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectScope('state')}
          className="p-6 border-2 border-gray-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 text-left group"
        >
          <div className="flex items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">State-wise Trip</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Deep dive into a specific state or region. Ideal for exploring local culture,
            cuisine, and attractions in detail.
          </p>
          <div className="flex items-center text-sm text-gray-500">
            <span>Focused exploration • Local immersion</span>
          </div>
        </motion.button>
      </div>
    </motion.div>
  )
}

export default IndianTripSelector
