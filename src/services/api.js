import axios from 'axios'
import { auth } from '../config/firebase'
import { getRandomLocations, getRandomRestaurants } from '../data/realLocations'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds for AI generation
})

// Attach Firebase ID token automatically when signed in
api.interceptors.request.use(async (config) => {
  if (auth?.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (err) {
      console.warn('Could not attach Firebase ID token:', err.message)
    }
  }
  return config
})

export const verifyBackendAuth = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

export const generateItinerary = async (formData) => {
  try {
    const response = await api.post('/generate-itinerary', formData)
    return response.data
  } catch (error) {
    console.error('API Error:', error)

    // Fallback mock data for development
    if (import.meta.env.DEV) {
      console.log('Using mock data for development')
      return generateMockItinerary(formData)
    }

    throw new Error(error.response?.data?.detail || error.response?.data?.message || 'Failed to generate itinerary')
  }
}

export const getPlaces = async (destination, type = 'tourist_attraction') => {
  try {
    const response = await api.get('/places', {
      params: { destination, type }
    })
    return response.data
  } catch (error) {
    console.error('Places API Error:', error)
    throw new Error('Failed to fetch places')
  }
}

export const getWeather = async (destination) => {
  try {
    const response = await api.get('/weather', {
      params: { destination }
    })
    return response.data
  } catch (error) {
    console.error('Weather API Error:', error)
    return null // Weather is optional
  }
}

// Mock data generator for development
const generateMockItinerary = (formData) => {
  const { destination, days, budget, interests, travelType, tripType, scope, state } = formData

  const isIndianTrip = tripType === 'indian'
  const currencySymbol = isIndianTrip ? '₹' : '$'

  // Budget multipliers based on trip type
  const budgetMultipliers = isIndianTrip ?
    { low: 0.5, medium: 1, high: 2 } :
    { low: 0.7, medium: 1, high: 1.5 }

  const baseCost = isIndianTrip ?
    (budget === 'low' ? 3000 : budget === 'medium' ? 7000 : 15000) :
    (budget === 'low' ? 70 : budget === 'medium' ? 120 : 200)

  // Get real locations based on trip type and scope
  const locations = getRandomLocations(tripType, scope, state, interests, days * 3)
  const restaurants = getRandomRestaurants(tripType, scope, state, days * 2)

  const generateDayActivities = (dayNum) => {
    const dayActivities = {}
    const timeSlots = ['morning', 'afternoon', 'evening']

    timeSlots.forEach((slot, index) => {
      const locationIndex = (dayNum - 1) * 3 + index
      const location = locations[locationIndex % locations.length]
      const restaurant = restaurants[(dayNum - 1 + index) % restaurants.length]

      if (slot === 'evening' && restaurant) {
        // Evening dining
        dayActivities[slot] = [{
          name: restaurant.name,
          description: `Authentic ${restaurant.cuisine} dining experience with local flavors`,
          location: restaurant.location || location?.location || `${destination} city center`,
          duration: '2 hours',
          cost: Math.round(baseCost * 0.3 * budgetMultipliers[budget]),
          rating: restaurant.rating || '4.3',
          tips: `Try the local specialties. ${slot === 'evening' ? 'Perfect for dinner with great ambiance.' : ''}`
        }]
      } else if (location) {
        // Regular attraction
        const baseCostForActivity = baseCost * (slot === 'morning' ? 0.4 : slot === 'afternoon' ? 0.5 : 0.3)
        dayActivities[slot] = [{
          name: location.name,
          description: getLocationDescription(location, tripType),
          location: location.location,
          duration: slot === 'morning' ? '3-4 hours' : slot === 'afternoon' ? '2-3 hours' : '2 hours',
          cost: Math.round(baseCostForActivity * budgetMultipliers[budget]),
          rating: location.rating,
          tips: getLocationTips(location, slot, tripType)
        }]
      } else {
        // Fallback generic activity
        dayActivities[slot] = [{
          name: `Local ${interests[0] || 'cultural'} experience`,
          description: `Explore local ${interests[0] || 'cultural'} attractions and experiences`,
          location: `${destination} area`,
          duration: '2-3 hours',
          cost: Math.round(baseCost * 0.4 * budgetMultipliers[budget]),
          rating: '4.2',
          tips: `Best visited during ${slot}. Great for ${interests[0] || 'sightseeing'}.`
        }]
      }
    })

    return dayActivities
  }

  const mockDays = Array.from({ length: days }, (_, index) => ({
    ...generateDayActivities(index + 1),
    theme: `Day ${index + 1}: ${getThemeForDay(index + 1, interests, tripType, scope, state)}`,
    estimatedCost: Math.round(baseCost + (Math.random() * baseCost * 0.3)),
    notes: getDayNotes(index + 1, tripType, scope, state, interests)
  }))

  return {
    destination: getDestinationDisplay(destination, tripType, scope, state),
    travelType,
    tripType,
    scope,
    state,
    currencySymbol,
    summary: generateSummary(days, travelType, destination, tripType, scope, state, interests, budget),
    days: mockDays,
    tips: getTipsForTrip(tripType, scope, state, destination)
  }
}

// Helper functions for generating realistic content
const getLocationDescription = (location) => {
  const descriptions = {
    culture: 'Immerse yourself in rich history and architectural marvels',
    nature: 'Experience breathtaking natural beauty and scenic landscapes',
    adventure: 'Thrilling activities and exciting outdoor experiences',
    relaxation: 'Peaceful and rejuvenating experiences',
    food: 'Authentic culinary experiences and local flavors',
    shopping: 'Explore local markets and unique shopping experiences'
  }
  return descriptions[location.type] || 'Discover unique local experiences and attractions'
}

const getLocationTips = (location, timeSlot, tripType) => {
  const timeAdvice = {
    morning: 'Visit early to avoid crowds and enjoy cooler weather',
    afternoon: 'Perfect time for photography with good lighting',
    evening: 'Beautiful during sunset with great ambiance'
  }

  const tripAdvice = tripType === 'indian' ?
    'Carry water and wear comfortable shoes' :
    'Check local customs and dress codes'

  return `${timeAdvice[timeSlot]}. ${tripAdvice}.`
}

const getThemeForDay = (dayNum, interests, tripType, scope, state) => {
  const themes = interests.length > 0 ? interests : ['culture', 'nature', 'food']
  const theme = themes[(dayNum - 1) % themes.length]

  if (tripType === 'indian') {
    if (scope === 'state' && state) {
      return `${state} ${theme.charAt(0).toUpperCase() + theme.slice(1)} Experience`
    }
    return `Indian ${theme.charAt(0).toUpperCase() + theme.slice(1)} Discovery`
  }
  return `${theme.charAt(0).toUpperCase() + theme.slice(1)} Exploration`
}

const getDayNotes = (dayNum, tripType, scope, state, interests) => {
  if (tripType === 'indian') {
    if (scope === 'state' && state) {
      return `Focused exploration of ${state}'s ${interests[0] || 'cultural'} highlights. Weather is expected to be pleasant.`
    }
    return `Day ${dayNum} showcases India's diverse ${interests[0] || 'cultural'} heritage. Local transportation recommended.`
  }
  return `Day ${dayNum} focuses on ${interests[0] || 'general'} exploration. Check local weather and customs.`
}

const getDestinationDisplay = (destination, tripType, scope, state) => {
  if (tripType === 'indian') {
    if (scope === 'state' && state) {
      return destination || state
    }
    return destination || 'India Multi-State Tour'
  }
  return destination
}

const generateSummary = (days, travelType, destination, tripType, scope, state, interests, budget) => {
  const tripTypeText = tripType === 'indian' ? 'Indian' : 'international'
  const scopeText = scope === 'state' ? `focused ${state}` : scope === 'all_india' ? 'multi-state Indian' : ''
  const budgetText = budget === 'low' ? 'budget-friendly' : budget === 'high' ? 'luxury' : 'moderate'

  return `Your ${days}-day ${travelType} ${tripTypeText} ${scopeText} adventure combines ${interests.join(', ')} experiences. This ${budgetText} itinerary offers the perfect balance of must-see attractions and authentic local experiences, tailored to your preferences.`
}

const getTipsForTrip = (tripType, scope, state) => {
  if (tripType === 'indian') {
    const baseTips = [
      'Carry a valid ID for domestic travel and hotel check-ins',
      'Try local street food but choose busy, hygienic stalls',
      'Bargaining is common in local markets',
      'Respect local customs and dress modestly at religious sites'
    ]

    if (scope === 'state' && state) {
      baseTips.push(`Best time to visit ${state} varies by season - check local weather`)
      baseTips.push(`Learn a few local phrases in the regional language`)
    } else {
      baseTips.push('Book train tickets in advance for inter-state travel')
      baseTips.push('Each state has unique cuisine - be adventurous with food')
    }

    return baseTips
  } else {
    return [
      'Check visa requirements and validity before travel',
      'Inform your bank about international travel plans',
      'Keep copies of important documents in separate bags',
      'Research local customs and tipping practices',
      'Consider travel insurance for international trips'
    ]
  }
}
