import { motion } from 'framer-motion'

const LoadingSpinner = () => {
  const loadingSteps = [
    "Analyzing your preferences...",
    "Finding the best attractions...",
    "Optimizing your route...",
    "Calculating costs...",
    "Creating your perfect itinerary..."
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
      <div className="text-center max-w-md mx-auto px-4">
        {/* Loading Text */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-gray-900 mb-8"
        >
          Creating Your Perfect Trip
        </motion.h2>

        {/* Loading Steps */}
        <div className="space-y-4 mb-8">
          {loadingSteps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.5, duration: 0.5 }}
              className="flex items-center space-x-3"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{
                  delay: index * 0.5 + 0.5,
                  duration: 0.5,
                  repeat: Infinity,
                  repeatDelay: 2
                }}
                className="w-2 h-2 bg-primary-600 rounded-full"
              />
              <span className="text-gray-700 font-medium">{step}</span>
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3 mb-6 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 8, ease: "easeInOut" }}
            className="bg-gradient-to-r from-primary-600 to-purple-600 h-full rounded-full"
          />
        </div>

        <p className="text-gray-600 text-sm italic">
          We're crafting something amazing for you!
        </p>
      </div>
    </div>
  )
}

export default LoadingSpinner
