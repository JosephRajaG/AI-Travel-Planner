// Real location data for Indian and Foreign trips
export const indianLocations = {
  // Popular destinations by state
  states: {
    'Rajasthan': {
      attractions: [
        { name: 'City Palace', location: 'Udaipur', type: 'culture', rating: '4.6' },
        { name: 'Amber Fort', location: 'Jaipur', type: 'culture', rating: '4.5' },
        { name: 'Mehrangarh Fort', location: 'Jodhpur', type: 'culture', rating: '4.7' },
        { name: 'Lake Pichola', location: 'Udaipur', type: 'nature', rating: '4.4' },
        { name: 'Hawa Mahal', location: 'Jaipur', type: 'culture', rating: '4.3' },
        { name: 'Jaisalmer Fort', location: 'Jaisalmer', type: 'culture', rating: '4.5' },
        { name: 'Thar Desert Safari', location: 'Jaisalmer', type: 'adventure', rating: '4.6' },
        { name: 'Jantar Mantar', location: 'Jaipur', type: 'culture', rating: '4.2' }
      ],
      restaurants: [
        { name: 'Ambrai Restaurant', location: 'Udaipur', cuisine: 'Rajasthani', rating: '4.4' },
        { name: 'Chokhi Dhani', location: 'Jaipur', cuisine: 'Traditional', rating: '4.3' },
        { name: 'Indique', location: 'Jodhpur', cuisine: 'Indian', rating: '4.5' }
      ]
    },
    'Kerala': {
      attractions: [
        { name: 'Munnar Tea Gardens', location: 'Munnar', type: 'nature', rating: '4.5' },
        { name: 'Alleppey Backwaters', location: 'Alleppey', type: 'nature', rating: '4.6' },
        { name: 'Fort Kochi', location: 'Kochi', type: 'culture', rating: '4.4' },
        { name: 'Periyar Wildlife Sanctuary', location: 'Thekkady', type: 'nature', rating: '4.3' },
        { name: 'Varkala Beach', location: 'Varkala', type: 'relaxation', rating: '4.4' },
        { name: 'Mattancherry Palace', location: 'Kochi', type: 'culture', rating: '4.2' },
        { name: 'Kumarakom Bird Sanctuary', location: 'Kumarakom', type: 'nature', rating: '4.3' }
      ],
      restaurants: [
        { name: 'Dhe Puttu', location: 'Kochi', cuisine: 'Kerala', rating: '4.5' },
        { name: 'Rapsy Restaurant', location: 'Munnar', cuisine: 'South Indian', rating: '4.3' },
        { name: 'Thaff Restaurant', location: 'Alleppey', cuisine: 'Seafood', rating: '4.4' }
      ]
    },
    'Himachal Pradesh': {
      attractions: [
        { name: 'Triund Trek', location: 'Dharamshala', type: 'adventure', rating: '4.6' },
        { name: 'Rohtang Pass', location: 'Manali', type: 'nature', rating: '4.4' },
        { name: 'Mall Road', location: 'Shimla', type: 'shopping', rating: '4.2' },
        { name: 'Solang Valley', location: 'Manali', type: 'adventure', rating: '4.5' },
        { name: 'Hadimba Temple', location: 'Manali', type: 'culture', rating: '4.3' },
        { name: 'Kufri', location: 'Shimla', type: 'nature', rating: '4.2' },
        { name: 'McLeod Ganj', location: 'Dharamshala', type: 'culture', rating: '4.4' }
      ],
      restaurants: [
        { name: 'Johnson\'s Cafe', location: 'Manali', cuisine: 'Continental', rating: '4.4' },
        { name: 'Cafe Illiterati', location: 'McLeod Ganj', cuisine: 'Multi-cuisine', rating: '4.5' },
        { name: 'Wake & Bake', location: 'Shimla', cuisine: 'Bakery', rating: '4.3' }
      ]
    },
    'Goa': {
      attractions: [
        { name: 'Calangute Beach', location: 'North Goa', type: 'relaxation', rating: '4.2' },
        { name: 'Basilica of Bom Jesus', location: 'Old Goa', type: 'culture', rating: '4.5' },
        { name: 'Dudhsagar Falls', location: 'Mollem', type: 'nature', rating: '4.4' },
        { name: 'Anjuna Beach', location: 'North Goa', type: 'relaxation', rating: '4.3' },
        { name: 'Fort Aguada', location: 'Sinquerim', type: 'culture', rating: '4.2' },
        { name: 'Palolem Beach', location: 'South Goa', type: 'relaxation', rating: '4.5' },
        { name: 'Spice Plantation Tour', location: 'Ponda', type: 'nature', rating: '4.3' }
      ],
      restaurants: [
        { name: 'Thalassa', location: 'Vagator', cuisine: 'Greek', rating: '4.4' },
        { name: 'Fisherman\'s Wharf', location: 'Cavelossim', cuisine: 'Seafood', rating: '4.3' },
        { name: 'Vinayak Family Restaurant', location: 'Panaji', cuisine: 'Goan', rating: '4.5' }
      ]
    },
    'Tamil Nadu': {
      attractions: [
        // Ooty attractions
        { name: 'Ooty Lake', location: 'Ooty', type: 'nature', rating: '4.4', description: 'Scenic artificial lake perfect for boating' },
        { name: 'Doddabetta Peak', location: 'Ooty', type: 'nature', rating: '4.5', description: 'Highest peak in Nilgiris with panoramic views' },
        { name: 'Rose Garden', location: 'Ooty', type: 'nature', rating: '4.3', description: 'Beautiful rose garden with thousands of varieties' },
        { name: 'Botanical Garden', location: 'Ooty', type: 'nature', rating: '4.4', description: 'Historic botanical garden with rare plants' },
        { name: 'Tea Museum', location: 'Ooty', type: 'culture', rating: '4.2', description: 'Learn about tea processing and history' },
        { name: 'Nilgiri Mountain Railway', location: 'Ooty', type: 'adventure', rating: '4.6', description: 'UNESCO World Heritage toy train ride' },
        
        // Kodaikanal attractions
        { name: 'Kodai Lake', location: 'Kodaikanal', type: 'nature', rating: '4.5', description: 'Star-shaped artificial lake for boating and cycling' },
        { name: 'Coaker\'s Walk', location: 'Kodaikanal', type: 'nature', rating: '4.4', description: 'Scenic pedestrian path with valley views' },
        { name: 'Bryant Park', location: 'Kodaikanal', type: 'nature', rating: '4.3', description: 'Botanical garden with colorful flowers' },
        { name: 'Pillar Rocks', location: 'Kodaikanal', type: 'nature', rating: '4.5', description: 'Three giant rock pillars standing vertically' },
        { name: 'Silver Cascade Falls', location: 'Kodaikanal', type: 'nature', rating: '4.2', description: '180-feet waterfall on Kodai-Madurai road' },
        { name: 'Pine Forest', location: 'Kodaikanal', type: 'nature', rating: '4.4', description: 'Dense pine forest perfect for photography' },
        
        // Coimbatore attractions
        { name: 'Marudamalai Temple', location: 'Coimbatore', type: 'culture', rating: '4.5', description: 'Hilltop temple dedicated to Lord Murugan' },
        { name: 'VOC Park and Zoo', location: 'Coimbatore', type: 'nature', rating: '4.2', description: 'Large park with zoo and boating facilities' },
        { name: 'Brookefields Mall', location: 'Coimbatore', type: 'shopping', rating: '4.3', description: 'Popular shopping and entertainment complex' },
        { name: 'Race Course', location: 'Coimbatore', type: 'relaxation', rating: '4.1', description: 'Historic race course and recreational area' },
        { name: 'Siruvani Waterfalls', location: 'Coimbatore', type: 'nature', rating: '4.4', description: 'Beautiful waterfalls with sweet water' },
        { name: 'Isha Yoga Center', location: 'Coimbatore', type: 'culture', rating: '4.6', description: 'Spiritual center with Adiyogi statue' },
        
        // Chennai attractions
        { name: 'Marina Beach', location: 'Chennai', type: 'relaxation', rating: '4.2', description: 'World\'s second-longest urban beach' },
        { name: 'Kapaleeshwarar Temple', location: 'Chennai', type: 'culture', rating: '4.5', description: 'Ancient Dravidian architecture temple' },
        { name: 'Fort St. George', location: 'Chennai', type: 'culture', rating: '4.3', description: 'First British fortress in India with museum' },
        { name: 'Express Avenue Mall', location: 'Chennai', type: 'shopping', rating: '4.4', description: 'Large shopping mall with entertainment' },
        { name: 'Santhome Cathedral', location: 'Chennai', type: 'culture', rating: '4.4', description: 'Neo-Gothic basilica built over St. Thomas tomb' },
        { name: 'Elliot\'s Beach', location: 'Chennai', type: 'relaxation', rating: '4.3', description: 'Cleaner beach in Besant Nagar area' },
        
        // Other Tamil Nadu attractions
        { name: 'Meenakshi Amman Temple', location: 'Madurai', type: 'culture', rating: '4.6' },
        { name: 'Brihadeeswarar Temple', location: 'Thanjavur', type: 'culture', rating: '4.5' },
        { name: 'Mahabalipuram Shore Temple', location: 'Mahabalipuram', type: 'culture', rating: '4.4' },
        { name: 'Hogenakkal Falls', location: 'Dharmapuri', type: 'nature', rating: '4.3' }
      ],
      restaurants: [
        { name: 'Murugan Idli Shop', location: 'Chennai', cuisine: 'South Indian', rating: '4.4' },
        { name: 'Arya Bhavan', location: 'Madurai', cuisine: 'Vegetarian', rating: '4.3' },
        { name: 'Earl\'s Secret', location: 'Ooty', cuisine: 'Multi-cuisine', rating: '4.2' },
        { name: 'Tava Vegetarian Restaurant', location: 'Kodaikanal', cuisine: 'North Indian', rating: '4.3' },
        { name: 'Annapoorna', location: 'Coimbatore', cuisine: 'South Indian', rating: '4.5' }
      ]
    },
    'Karnataka': {
      attractions: [
        { name: 'Hampi Ruins', location: 'Hampi', type: 'culture', rating: '4.6' },
        { name: 'Mysore Palace', location: 'Mysore', type: 'culture', rating: '4.5' },
        { name: 'Coorg Coffee Plantations', location: 'Coorg', type: 'nature', rating: '4.4' },
        { name: 'Bangalore Palace', location: 'Bangalore', type: 'culture', rating: '4.2' },
        { name: 'Jog Falls', location: 'Shimoga', type: 'nature', rating: '4.3' },
        { name: 'Gokarna Beach', location: 'Gokarna', type: 'relaxation', rating: '4.4' },
        { name: 'Bandipur National Park', location: 'Bandipur', type: 'nature', rating: '4.3' }
      ],
      restaurants: [
        { name: 'MTR', location: 'Bangalore', cuisine: 'South Indian', rating: '4.5' },
        { name: 'RRR Restaurant', location: 'Mysore', cuisine: 'Karnataka', rating: '4.3' },
        { name: 'Mango Tree', location: 'Hampi', cuisine: 'Multi-cuisine', rating: '4.2' }
      ]
    }
  },
  
  // All India popular destinations
  allIndia: [
    { name: 'Taj Mahal', location: 'Agra, Uttar Pradesh', type: 'culture', rating: '4.7' },
    { name: 'Red Fort', location: 'Delhi', type: 'culture', rating: '4.4' },
    { name: 'Gateway of India', location: 'Mumbai, Maharashtra', type: 'culture', rating: '4.3' },
    { name: 'Hawa Mahal', location: 'Jaipur, Rajasthan', type: 'culture', rating: '4.3' },
    { name: 'Backwaters', location: 'Alleppey, Kerala', type: 'nature', rating: '4.6' },
    { name: 'Golden Temple', location: 'Amritsar, Punjab', type: 'culture', rating: '4.7' },
    { name: 'Ganga Aarti', location: 'Varanasi, Uttar Pradesh', type: 'culture', rating: '4.5' },
    { name: 'Victoria Memorial', location: 'Kolkata, West Bengal', type: 'culture', rating: '4.4' },
    { name: 'Charminar', location: 'Hyderabad, Telangana', type: 'culture', rating: '4.3' },
    { name: 'Amer Fort', location: 'Jaipur, Rajasthan', type: 'culture', rating: '4.5' }
  ]
}

export const foreignLocations = {
  // Popular international destinations
  europe: [
    { name: 'Eiffel Tower', location: 'Paris, France', type: 'culture', rating: '4.5' },
    { name: 'Colosseum', location: 'Rome, Italy', type: 'culture', rating: '4.6' },
    { name: 'Big Ben', location: 'London, UK', type: 'culture', rating: '4.4' },
    { name: 'Sagrada Familia', location: 'Barcelona, Spain', type: 'culture', rating: '4.7' },
    { name: 'Anne Frank House', location: 'Amsterdam, Netherlands', type: 'culture', rating: '4.5' }
  ],
  asia: [
    { name: 'Mount Fuji', location: 'Japan', type: 'nature', rating: '4.6' },
    { name: 'Great Wall of China', location: 'Beijing, China', type: 'culture', rating: '4.5' },
    { name: 'Angkor Wat', location: 'Siem Reap, Cambodia', type: 'culture', rating: '4.7' },
    { name: 'Petronas Towers', location: 'Kuala Lumpur, Malaysia', type: 'culture', rating: '4.4' },
    { name: 'Marina Bay Sands', location: 'Singapore', type: 'culture', rating: '4.5' }
  ],
  americas: [
    { name: 'Times Square', location: 'New York, USA', type: 'culture', rating: '4.3' },
    { name: 'Golden Gate Bridge', location: 'San Francisco, USA', type: 'culture', rating: '4.5' },
    { name: 'Machu Picchu', location: 'Peru', type: 'culture', rating: '4.8' },
    { name: 'Christ the Redeemer', location: 'Rio de Janeiro, Brazil', type: 'culture', rating: '4.6' },
    { name: 'CN Tower', location: 'Toronto, Canada', type: 'culture', rating: '4.4' }
  ]
}

// Helper function to get random locations based on criteria
export const getRandomLocations = (tripType, scope, state, interests, count = 10) => {
  let availableLocations = []
  
  if (tripType === 'indian') {
    if (scope === 'state' && state && indianLocations.states[state]) {
      availableLocations = indianLocations.states[state].attractions
    } else {
      // All India or fallback
      availableLocations = indianLocations.allIndia
      // Add state-specific locations
      Object.values(indianLocations.states).forEach(stateData => {
        availableLocations = [...availableLocations, ...stateData.attractions]
      })
    }
  } else {
    // Foreign trips
    availableLocations = [
      ...foreignLocations.europe,
      ...foreignLocations.asia,
      ...foreignLocations.americas
    ]
  }
  
  // Filter by interests if provided
  if (interests && interests.length > 0) {
    availableLocations = availableLocations.filter(location => 
      interests.includes(location.type)
    )
  }
  
  // Shuffle and return requested count
  const shuffled = [...availableLocations].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

// Helper function to get restaurants
export const getRandomRestaurants = (tripType, scope, state, count = 5) => {
  let availableRestaurants = []
  
  if (tripType === 'indian') {
    if (scope === 'state' && state && indianLocations.states[state]) {
      availableRestaurants = indianLocations.states[state].restaurants || []
    } else {
      // All India
      Object.values(indianLocations.states).forEach(stateData => {
        if (stateData.restaurants) {
          availableRestaurants = [...availableRestaurants, ...stateData.restaurants]
        }
      })
    }
  }
  
  const shuffled = [...availableRestaurants].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}