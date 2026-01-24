import { useState } from 'react'
import { motion } from 'framer-motion'

const StateSelector = ({ onSelectState, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('')

  const indianStates = [
    { name: 'Andhra Pradesh', popular: ['Tirupati', 'Visakhapatnam', 'Araku Valley'] },
    { name: 'Arunachal Pradesh', popular: ['Tawang', 'Ziro', 'Bomdila'] },
    { name: 'Assam', popular: ['Guwahati', 'Kaziranga', 'Majuli'] },
    { name: 'Bihar', popular: ['Bodh Gaya', 'Nalanda', 'Patna'] },
    { name: 'Chhattisgarh', popular: ['Raipur', 'Jagdalpur', 'Chitrakoot'] },
    { name: 'Goa', popular: ['Panaji', 'Calangute', 'Old Goa'] },
    { name: 'Gujarat', popular: ['Ahmedabad', 'Dwarka', 'Rann of Kutch'] },
    { name: 'Haryana', popular: ['Gurugram', 'Kurukshetra', 'Panipat'] },
    { name: 'Himachal Pradesh', popular: ['Shimla', 'Manali', 'Dharamshala'] },
    { name: 'Jharkhand', popular: ['Ranchi', 'Jamshedpur', 'Deoghar'] },
    { name: 'Karnataka', popular: ['Bangalore', 'Mysore', 'Hampi'] },
    { name: 'Kerala', popular: ['Kochi', 'Munnar', 'Alleppey'] },
    { name: 'Madhya Pradesh', popular: ['Bhopal', 'Khajuraho', 'Ujjain'] },
    { name: 'Maharashtra', popular: ['Mumbai', 'Pune', 'Aurangabad'] },
    { name: 'Manipur', popular: ['Imphal', 'Loktak Lake', 'Kangla'] },
    { name: 'Meghalaya', popular: ['Shillong', 'Cherrapunji', 'Mawlynnong'] },
    { name: 'Mizoram', popular: ['Aizawl', 'Champhai', 'Lunglei'] },
    { name: 'Nagaland', popular: ['Kohima', 'Dimapur', 'Mon'] },
    { name: 'Odisha', popular: ['Bhubaneswar', 'Puri', 'Konark'] },
    { name: 'Punjab', popular: ['Amritsar', 'Chandigarh', 'Ludhiana'] },
    { name: 'Rajasthan', popular: ['Jaipur', 'Udaipur', 'Jodhpur'] },
    { name: 'Sikkim', popular: ['Gangtok', 'Pelling', 'Lachung'] },
    { name: 'Tamil Nadu', popular: ['Chennai', 'Madurai', 'Ooty'] },
    { name: 'Telangana', popular: ['Hyderabad', 'Warangal', 'Nizamabad'] },
    { name: 'Tripura', popular: ['Agartala', 'Udaipur', 'Kailashahar'] },
    { name: 'Uttar Pradesh', popular: ['Agra', 'Varanasi', 'Lucknow'] },
    { name: 'Uttarakhand', popular: ['Dehradun', 'Rishikesh', 'Nainital'] },
    { name: 'West Bengal', popular: ['Kolkata', 'Darjeeling', 'Sundarbans'] },
    // Union Territories
    { name: 'Andaman and Nicobar Islands', popular: ['Port Blair', 'Havelock', 'Neil Island'] },
    { name: 'Chandigarh', popular: ['Rock Garden', 'Sukhna Lake', 'Rose Garden'] },
    { name: 'Dadra and Nagar Haveli and Daman and Diu', popular: ['Daman', 'Diu', 'Silvassa'] },
    { name: 'Delhi', popular: ['Red Fort', 'India Gate', 'Qutub Minar'] },
    { name: 'Jammu and Kashmir', popular: ['Srinagar', 'Gulmarg', 'Pahalgam'] },
    { name: 'Ladakh', popular: ['Leh', 'Nubra Valley', 'Pangong Lake'] },
    { name: 'Lakshadweep', popular: ['Kavaratti', 'Agatti', 'Bangaram'] },
    { name: 'Puducherry', popular: ['French Quarter', 'Auroville', 'Paradise Beach'] }
  ]

  const filteredStates = indianStates.filter(state =>
    state.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
          Select Your State
        </h2>
        <p className="text-gray-600">
          Choose a state or union territory to explore
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <input
          type="text"
          placeholder="Search states..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field"
        />
      </div>

      {/* States Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
        {filteredStates.map((state, index) => (
          <motion.button
            key={state.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectState(state.name)}
            className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 text-left"
          >
            <div className="flex items-center mb-2">
              <h3 className="font-semibold text-gray-900">{state.name}</h3>
            </div>
            <p className="text-sm text-gray-600">
              Popular: {state.popular.join(', ')}
            </p>
          </motion.button>
        ))}
      </div>

      {filteredStates.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No states found matching "{searchTerm}"</p>
        </div>
      )}
    </motion.div>
  )
}

export default StateSelector