import os
import json
import asyncio
from typing import List, Dict, Any, Optional
import aiohttp

class AIService:
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY")
        self.base_url = "https://api.groq.com/openai/v1/chat/completions"
        
    def is_available(self) -> bool:
        return self.api_key is not None
    
    async def generate_itinerary(
        self,
        destination: str,
        days: int,
        budget: str,
        interests: List[str],
        travel_type: str,
        accommodation: str,
        pace: str,
        trip_type: str = None,
        scope: str = None,
        state: str = None
    ) -> Dict[str, Any]:
        
        if not self.is_available():
            return self._generate_fallback_itinerary(
                destination, days, budget, interests, travel_type, accommodation, pace, trip_type, scope, state
            )
        
        try:
            prompt = self._create_itinerary_prompt(
                destination, days, budget, interests, travel_type, accommodation, pace, trip_type, scope, state
            )
            
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            
            payload = {
                "model": "llama-3.1-8b-instant",  # Updated Groq model
                "messages": [
                    {
                        "role": "system",
                        "content": "You are an expert Indian travel planner with deep knowledge of tourist attractions, local spots, and hidden gems across India. Always provide specific, real location names and detailed itineraries. Respond with valid JSON only."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "temperature": 0.7,
                "max_tokens": 4000
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.post(self.base_url, headers=headers, json=payload) as response:
                    if response.status == 200:
                        result = await response.json()
                        content = result["choices"][0]["message"]["content"]
                        
                        try:
                            # Clean the response - sometimes AI adds extra text
                            content = content.strip()
                            if content.startswith('```json'):
                                content = content[7:]
                            if content.endswith('```'):
                                content = content[:-3]
                            content = content.strip()
                            
                            # Try to find JSON in the response
                            start_idx = content.find('{')
                            end_idx = content.rfind('}') + 1
                            if start_idx != -1 and end_idx > start_idx:
                                json_content = content[start_idx:end_idx]
                                itinerary = json.loads(json_content)
                                print(f"Successfully parsed AI response for {days} days")
                                return itinerary
                            else:
                                raise json.JSONDecodeError("No valid JSON found", content, 0)
                                
                        except json.JSONDecodeError as e:
                            print(f"Failed to parse AI response as JSON: {e}")
                            print(f"AI Response content: {content[:500]}...")
                            return self._generate_fallback_itinerary(
                                destination, days, budget, interests, travel_type, accommodation, pace, trip_type, scope, state
                            )
                    else:
                        print(f"Groq API error: {response.status}")
                        return self._generate_fallback_itinerary(
                            destination, days, budget, interests, travel_type, accommodation, pace, trip_type, scope, state
                        )
                
        except Exception as e:
            print(f"AI service error: {e}")
            return self._generate_fallback_itinerary(
                destination, days, budget, interests, travel_type, accommodation, pace, trip_type, scope, state
            )
    
    def _create_itinerary_prompt(
        self,
        destination: str,
        days: int,
        budget: str,
        interests: List[str],
        travel_type: str,
        accommodation: str,
        pace: str,
        trip_type: str = None,
        scope: str = None,
        state: str = None
    ) -> str:
        
        is_indian_trip = trip_type == 'indian'
        currency_symbol = '₹' if is_indian_trip else '$'
        currency_name = 'INR' if is_indian_trip else 'USD'
        
        budget_ranges = {
            "low": "₹2,000-5,000 per day" if is_indian_trip else "$50-100 per day",
            "medium": "₹5,000-12,000 per day" if is_indian_trip else "$100-200 per day", 
            "high": "₹12,000+ per day" if is_indian_trip else "$200+ per day"
        }
        
        location_context = ""
        if is_indian_trip:
            if scope == 'state' and state:
                location_context = f"Focus ONLY on locations within {state}, India. Do not include destinations from other states."
            elif scope == 'all_india':
                location_context = "Include destinations across multiple Indian states, ensuring geographical feasibility."
            else:
                location_context = "Focus on Indian destinations only."
        else:
            location_context = "Include international destinations outside India."
        
        return f"""
You are creating a detailed travel itinerary. Respond with ONLY a valid JSON object, no other text.

Create a {days}-day travel itinerary for: {destination}

**CRITICAL REQUIREMENTS:**
1. Use ONLY real, specific tourist attractions (e.g., "Ooty Lake", "Doddabetta Peak", "Rose Garden")
2. NO generic names like "Local Market" or "Heritage Site"
3. For each location mentioned in destination, include 2-3 specific attractions per day
4. Each day must have morning, afternoon, and evening activities
5. Include real costs in {currency_symbol}
6. RESPOND WITH ONLY JSON - NO MARKDOWN, NO EXPLANATIONS

**Trip Context:**
- Locations: {destination}
- Duration: {days} days
- Budget: {budget} ({budget_ranges.get(budget, budget)})
- Trip Type: {trip_type or 'general'}
- State Focus: {state or 'Multi-state'}
- Interests: {', '.join(interests)}
- Travel Style: {travel_type}

**Location Requirements:**
{location_context}

**For Tamil Nadu destinations like Ooty, Kodaikanal, Coimbatore, Chennai, include specific places like:**
- Ooty: Ooty Lake, Doddabetta Peak, Rose Garden, Botanical Garden, Tea Museum
- Kodaikanal: Kodai Lake, Coaker's Walk, Bryant Park, Pillar Rocks, Silver Cascade Falls
- Coimbatore: Marudamalai Temple, VOC Park, Brookefields Mall, Race Course
- Chennai: Marina Beach, Kapaleeshwarar Temple, Fort St. George, Express Avenue Mall

{{
  "destination": "{destination}",
  "travelType": "{travel_type}",
  "tripType": "{trip_type or 'general'}",
  "scope": "{scope or 'general'}",
  "state": "{state or ''}",
  "currencySymbol": "{currency_symbol}",
  "summary": "Brief trip overview",
  "days": [
    {{
      "theme": "Day 1: [Location] Exploration",
      "morning": [
        {{
          "name": "Specific Real Attraction Name",
          "description": "What visitors will experience here",
          "location": "Exact location with area/district",
          "duration": "2-3 hours",
          "cost": 200,
          "rating": "4.5",
          "tips": "Best time to visit and practical advice"
        }}
      ],
      "afternoon": [
        {{
          "name": "Another Real Attraction",
          "description": "Experience description",
          "location": "Specific location",
          "duration": "2-3 hours", 
          "cost": 300,
          "rating": "4.3",
          "tips": "Visitor tips"
        }}
      ],
      "evening": [
        {{
          "name": "Evening Attraction/Restaurant",
          "description": "Evening activity description",
          "location": "Location details",
          "duration": "2 hours",
          "cost": 400,
          "rating": "4.4",
          "tips": "Evening-specific advice"
        }}
      ],
      "estimatedCost": 900,
      "notes": "Day summary and travel notes"
    }}
  ],
  "tips": ["Practical travel tips for the region"]
}}

Generate {days} complete days with real attractions for each location mentioned in: {destination}
"""
    
    def _generate_fallback_itinerary(
        self,
        destination: str,
        days: int,
        budget: str,
        interests: List[str],
        travel_type: str,
        accommodation: str,
        pace: str,
        trip_type: str = None,
        scope: str = None,
        state: str = None
    ) -> Dict[str, Any]:
        """Generate a basic itinerary when AI service is unavailable"""
        
        is_indian_trip = trip_type == 'indian'
        currency_symbol = '₹' if is_indian_trip else '$'
        
        # Budget multipliers based on trip type
        budget_multipliers = {"low": 0.5, "medium": 1.0, "high": 2.0} if is_indian_trip else {"low": 0.7, "medium": 1.0, "high": 1.5}
        base_cost = (3000 if budget == 'low' else 7000 if budget == 'medium' else 15000) if is_indian_trip else (70 if budget == 'low' else 120 if budget == 'medium' else 200)

        # Enhanced Tamil Nadu specific locations
        if is_indian_trip and scope == 'state' and state == 'Tamil Nadu':
            activity_templates = [
                # Ooty attractions
                {"name": "Ooty Lake", "location": "Ooty", "type": "nature", "description": "Scenic artificial lake perfect for boating"},
                {"name": "Doddabetta Peak", "location": "Ooty", "type": "nature", "description": "Highest peak in Nilgiris with panoramic views"},
                {"name": "Rose Garden", "location": "Ooty", "type": "nature", "description": "Beautiful rose garden with thousands of varieties"},
                {"name": "Botanical Garden", "location": "Ooty", "type": "nature", "description": "Historic botanical garden with rare plants"},
                {"name": "Tea Museum", "location": "Ooty", "type": "culture", "description": "Learn about tea processing and history"},
                {"name": "Nilgiri Mountain Railway", "location": "Ooty", "type": "adventure", "description": "UNESCO World Heritage toy train ride"},
                
                # Kodaikanal attractions
                {"name": "Kodai Lake", "location": "Kodaikanal", "type": "nature", "description": "Star-shaped artificial lake for boating and cycling"},
                {"name": "Coaker's Walk", "location": "Kodaikanal", "type": "nature", "description": "Scenic pedestrian path with valley views"},
                {"name": "Bryant Park", "location": "Kodaikanal", "type": "nature", "description": "Botanical garden with colorful flowers"},
                {"name": "Pillar Rocks", "location": "Kodaikanal", "type": "nature", "description": "Three giant rock pillars standing vertically"},
                {"name": "Silver Cascade Falls", "location": "Kodaikanal", "type": "nature", "description": "180-feet waterfall on Kodai-Madurai road"},
                {"name": "Pine Forest", "location": "Kodaikanal", "type": "nature", "description": "Dense pine forest perfect for photography"},
                
                # Coimbatore attractions
                {"name": "Marudamalai Temple", "location": "Coimbatore", "type": "culture", "description": "Hilltop temple dedicated to Lord Murugan"},
                {"name": "VOC Park and Zoo", "location": "Coimbatore", "type": "nature", "description": "Large park with zoo and boating facilities"},
                {"name": "Brookefields Mall", "location": "Coimbatore", "type": "shopping", "description": "Popular shopping and entertainment complex"},
                {"name": "Siruvani Waterfalls", "location": "Coimbatore", "type": "nature", "description": "Beautiful waterfalls with sweet water"},
                {"name": "Isha Yoga Center", "location": "Coimbatore", "type": "culture", "description": "Spiritual center with Adiyogi statue"},
                
                # Chennai attractions
                {"name": "Marina Beach", "location": "Chennai", "type": "relaxation", "description": "World's second-longest urban beach"},
                {"name": "Kapaleeshwarar Temple", "location": "Chennai", "type": "culture", "description": "Ancient Dravidian architecture temple"},
                {"name": "Fort St. George", "location": "Chennai", "type": "culture", "description": "First British fortress in India with museum"},
                {"name": "Express Avenue Mall", "location": "Chennai", "type": "shopping", "description": "Large shopping mall with entertainment"},
                {"name": "Santhome Cathedral", "location": "Chennai", "type": "culture", "description": "Neo-Gothic basilica built over St. Thomas tomb"},
                {"name": "Elliot's Beach", "location": "Chennai", "type": "relaxation", "description": "Cleaner beach in Besant Nagar area"}
            ]
        elif is_indian_trip and scope == 'state' and state:
            # State-specific locations
            state_locations = {
                    'Rajasthan': [
                        {"name": "City Palace", "location": "Udaipur", "type": "culture"},
                        {"name": "Amber Fort", "location": "Jaipur", "type": "culture"},
                        {"name": "Mehrangarh Fort", "location": "Jodhpur", "type": "culture"},
                        {"name": "Lake Pichola", "location": "Udaipur", "type": "nature"},
                        {"name": "Hawa Mahal", "location": "Jaipur", "type": "culture"},
                        {"name": "Thar Desert Safari", "location": "Jaisalmer", "type": "adventure"}
                    ],
                    'Kerala': [
                        {"name": "Munnar Tea Gardens", "location": "Munnar", "type": "nature"},
                        {"name": "Alleppey Backwaters", "location": "Alleppey", "type": "nature"},
                        {"name": "Fort Kochi", "location": "Kochi", "type": "culture"},
                        {"name": "Periyar Wildlife Sanctuary", "location": "Thekkady", "type": "nature"},
                        {"name": "Varkala Beach", "location": "Varkala", "type": "relaxation"}
                    ],
                    'Himachal Pradesh': [
                        {"name": "Triund Trek", "location": "Dharamshala", "type": "adventure"},
                        {"name": "Rohtang Pass", "location": "Manali", "type": "nature"},
                        {"name": "Mall Road", "location": "Shimla", "type": "shopping"},
                        {"name": "Solang Valley", "location": "Manali", "type": "adventure"},
                        {"name": "McLeod Ganj", "location": "Dharamshala", "type": "culture"}
                    ],
                    'Goa': [
                        {"name": "Calangute Beach", "location": "North Goa", "type": "relaxation"},
                        {"name": "Basilica of Bom Jesus", "location": "Old Goa", "type": "culture"},
                        {"name": "Dudhsagar Falls", "location": "Mollem", "type": "nature"},
                        {"name": "Anjuna Beach", "location": "North Goa", "type": "relaxation"},
                        {"name": "Fort Aguada", "location": "Sinquerim", "type": "culture"}
                    ]
            }
            activity_templates = state_locations.get(state, [
                {"name": f"{state} Heritage Site", "location": f"{state} city center", "type": "culture"},
                {"name": f"{state} Local Market", "location": f"{state} main area", "type": "shopping"},
                {"name": f"{state} Nature Spot", "location": f"{state} outskirts", "type": "nature"}
            ])
        elif is_indian_trip and scope != 'state':
            # All India locations
            activity_templates = [
                {"name": "Taj Mahal", "location": "Agra, Uttar Pradesh", "type": "culture"},
                {"name": "Red Fort", "location": "Delhi", "type": "culture"},
                {"name": "Gateway of India", "location": "Mumbai, Maharashtra", "type": "culture"},
                {"name": "Hawa Mahal", "location": "Jaipur, Rajasthan", "type": "culture"},
                {"name": "Backwaters Cruise", "location": "Alleppey, Kerala", "type": "nature"},
                {"name": "Golden Temple", "location": "Amritsar, Punjab", "type": "culture"},
                {"name": "Marina Beach", "location": "Chennai, Tamil Nadu", "type": "relaxation"},
                {"name": "Hampi Ruins", "location": "Karnataka", "type": "culture"},
                {"name": "Munnar Tea Gardens", "location": "Kerala", "type": "nature"},
                {"name": "Meenakshi Temple", "location": "Madurai, Tamil Nadu", "type": "culture"}
            ]
        else:
            # Foreign locations
            activity_templates = [
                {"name": "Eiffel Tower", "location": "Paris, France", "type": "culture"},
                {"name": "Times Square", "location": "New York, USA", "type": "culture"},
                {"name": "Colosseum", "location": "Rome, Italy", "type": "culture"},
                {"name": "Mount Fuji", "location": "Japan", "type": "nature"},
                {"name": "Great Wall of China", "location": "Beijing, China", "type": "culture"},
                {"name": "Big Ben", "location": "London, UK", "type": "culture"},
                {"name": "Sagrada Familia", "location": "Barcelona, Spain", "type": "culture"},
                {"name": "Machu Picchu", "location": "Peru", "type": "culture"},
                {"name": "Sydney Opera House", "location": "Sydney, Australia", "type": "culture"},
                {"name": "Statue of Liberty", "location": "New York, USA", "type": "culture"}
            ]
        
        def generate_activity(location_data, time_slot):
            cost_multiplier = 0.3 if time_slot == 'evening' else 0.4 if time_slot == 'morning' else 0.5
            activity_cost = int(base_cost * cost_multiplier * budget_multipliers[budget])
            
            # Add some variety to costs
            cost_variation = int(activity_cost * 0.2)  # ±20% variation
            import random
            activity_cost += random.randint(-cost_variation, cost_variation)
            activity_cost = max(activity_cost, 100 if is_indian_trip else 10)  # Minimum cost
            
            return {
                "name": location_data["name"],
                "description": location_data.get("description", f"Experience the beauty and culture of {location_data['name']}"),
                "location": location_data["location"],
                "duration": "2-3 hours" if time_slot != 'morning' else "3-4 hours",
                "cost": activity_cost,
                "rating": location_data.get("rating", "4.3"),
                "tips": f"Best experienced during {time_slot}. {'Arrive early to avoid crowds.' if time_slot == 'morning' else 'Perfect for photography.' if time_slot == 'afternoon' else 'Beautiful during sunset.'}"
            }
        
        # Generate days - FIXED: Ensure all days get proper activities
        generated_days = []
        selected_interests = interests if interests else ["culture", "nature"]
        
        for day_num in range(days):
            # Calculate which locations to use for this day
            locations_per_day = 3
            start_idx = (day_num * locations_per_day) % len(activity_templates)
            
            # Get 3 different locations for morning, afternoon, evening
            day_locations = []
            for i in range(locations_per_day):
                loc_idx = (start_idx + i) % len(activity_templates)
                day_locations.append(activity_templates[loc_idx])
            
            # Ensure we have unique locations for the day
            if len(set(loc["name"] for loc in day_locations)) < len(day_locations):
                # If we have duplicates, spread them out more
                day_locations = []
                for i in range(locations_per_day):
                    loc_idx = (day_num + i * len(activity_templates) // locations_per_day) % len(activity_templates)
                    day_locations.append(activity_templates[loc_idx])
            
            # Generate activities for each time slot
            morning_activity = generate_activity(day_locations[0], "morning") if len(day_locations) > 0 else None
            afternoon_activity = generate_activity(day_locations[1], "afternoon") if len(day_locations) > 1 else None
            evening_activity = generate_activity(day_locations[2], "evening") if len(day_locations) > 2 else None
            
            # Calculate daily cost
            daily_cost = 0
            if morning_activity:
                daily_cost += morning_activity["cost"]
            if afternoon_activity:
                daily_cost += afternoon_activity["cost"]
            if evening_activity:
                daily_cost += evening_activity["cost"]
            
            day = {
                "theme": f"Day {day_num + 1}: {self._get_day_theme(day_num, selected_interests, is_indian_trip, scope, state)}",
                "morning": [morning_activity] if morning_activity else [],
                "afternoon": [afternoon_activity] if afternoon_activity else [],
                "evening": [evening_activity] if evening_activity else [],
                "estimatedCost": daily_cost,
                "notes": f"Focus on {selected_interests[day_num % len(selected_interests)]} experiences with {pace} pacing"
            }
            generated_days.append(day)
            
            print(f"Generated Day {day_num + 1}: {len(day.get('morning', []))} morning, {len(day.get('afternoon', []))} afternoon, {len(day.get('evening', []))} evening activities")
        
        return {
            "destination": destination,
            "travelType": travel_type,
            "tripType": trip_type or 'general',
            "scope": scope or 'general',
            "state": state or '',
            "currencySymbol": currency_symbol,
            "summary": f"A {days}-day {travel_type} adventure in {destination}, focusing on {', '.join(selected_interests)} with {budget} budget accommodations. {f'Exploring {state}' if state else 'Multi-destination journey' if scope == 'all_india' else 'International experience' if not is_indian_trip else 'Indian cultural immersion'}.",
            "days": generated_days,
            "tips": self._get_trip_tips(is_indian_trip, scope, state, destination)
        }
    
    def _get_day_theme(self, day_num: int, interests: List[str], is_indian: bool, scope: str, state: str) -> str:
        theme = interests[day_num % len(interests)].title()
        if is_indian:
            if scope == 'state' and state:
                return f"{state} {theme} Experience"
            return f"Indian {theme} Discovery"
        return f"{theme} Exploration"
    
    def _get_trip_tips(self, is_indian: bool, scope: str, state: str, destination: str) -> List[str]:
        if is_indian:
            tips = [
                "Carry a valid ID for domestic travel and hotel check-ins",
                "Try local street food but choose busy, hygienic stalls",
                "Bargaining is common in local markets",
                "Respect local customs and dress modestly at religious sites"
            ]
            if scope == 'state' and state:
                tips.extend([
                    f"Best time to visit {state} varies by season - check local weather",
                    "Learn a few local phrases in the regional language"
                ])
            else:
                tips.extend([
                    "Book train tickets in advance for inter-state travel",
                    "Each state has unique cuisine - be adventurous with food"
                ])
            return tips
        else:
            return [
                "Check visa requirements and validity before travel",
                "Inform your bank about international travel plans", 
                "Keep copies of important documents in separate bags",
                "Research local customs and tipping practices",
                "Consider travel insurance for international trips"
            ]
    
    def enhance_with_places(self, itinerary: Dict[str, Any], places_data: List[Dict]) -> Dict[str, Any]:
        """Enhance itinerary with real places data"""
        if not places_data:
            return itinerary
        
        # This is a simplified enhancement - in production, you'd use more sophisticated matching
        for day in itinerary.get("days", []):
            for time_slot in ["morning", "afternoon", "evening"]:
                activities = day.get(time_slot, [])
                for activity in activities:
                    # Try to match with real places
                    for place in places_data[:3]:  # Use first few places
                        if any(keyword in activity["name"].lower() for keyword in ["museum", "park", "market"]):
                            activity["name"] = place.get("name", activity["name"])
                            activity["rating"] = str(place.get("rating", activity.get("rating", "4.0")))
                            if place.get("vicinity"):
                                activity["location"] = place["vicinity"]
                            break
        
        return itinerary