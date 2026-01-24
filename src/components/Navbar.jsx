import { Link } from 'react-router-dom'

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold text-gray-900">AI Travel Planner</span>
          </Link>

          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className="text-gray-600 hover:text-primary-600 transition-colors duration-200"
            >
              Plan Trip
            </Link>
            <div className="flex items-center space-x-1 text-gray-500">
              <span className="text-sm">Discover the world</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar