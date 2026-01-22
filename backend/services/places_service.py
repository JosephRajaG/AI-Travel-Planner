import os
import asyncio
import aiohttp
from typing import List, Dict, Any, Optional

class PlacesService:
    def __init__(self):
        self.google_api_key = os.getenv("GOOGLE_PLACES_API_KEY")
        self.base_url = "https://maps.googleapis.com/maps/api/place"
    
    def is_available(self) -> bool:
        return self.google_api_key is not None
    
    async def get_places(
        self, 
        destination: str, 
        place_type: str = "tourist_attraction"
    ) -> List[Dict[str, Any]]:
        
        if not self.is_available():
            return self._get_mock_places(destination, place_type)
        
        try:
            # First, get place_id for the destination
            place_id = await self._get_place_id(destination)
            if not place_id:
                return self._get_mock_places(destination, place_type)
            
            # Then search for nearby places
            places = await self._search_nearby_places(place_id, place_type)
            return places
            
        except Exception as e:
            print(f"Places API error: {e}")
            return self._get_mock_places(destination, place_type)
    
    async def _get_place_id(self, destination: str) -> Optional[str]:
        """Get place_id for the destination"""
        url = f"{self.base_url}/findplacefromtext/json"
        params = {
            "input": destination,
            "inputtype": "textquery",
            "fields": "place_id,geometry",
            "key": self.google_api_key
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params) as response:
                data = await response.json()
                
                if data.get("status") == "OK" and data.get("candidates"):
                    return data["candidates"][0]["place_id"]
                
                return None
    
    async def _search_nearby_places(
        self, 
        place_id: str, 
        place_type: str
    ) -> List[Dict[str, Any]]:
        """Search for places near the destination"""
        
        # First get location details
        details_url = f"{self.base_url}/details/json"
        details_params = {
            "place_id": place_id,
            "fields": "geometry",
            "key": self.google_api_key
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(details_url, params=details_params) as response:
                details_data = await response.json()
                
                if details_data.get("status") != "OK":
                    return []
                
                location = details_data["result"]["geometry"]["location"]
                
                # Now search nearby
                nearby_url = f"{self.base_url}/nearbysearch/json"
                nearby_params = {
                    "location": f"{location['lat']},{location['lng']}",
                    "radius": 10000,  # 10km radius
                    "type": place_type,
                    "key": self.google_api_key
                }
                
                async with session.get(nearby_url, params=nearby_params) as nearby_response:
                    nearby_data = await nearby_response.json()
                    
                    if nearby_data.get("status") == "OK":
                        return self._format_places(nearby_data.get("results", []))
                    
                    return []
    
    def _format_places(self, raw_places: List[Dict]) -> List[Dict[str, Any]]:
        """Format Google Places API response"""
        formatted_places = []
        
        for place in raw_places[:20]:  # Limit to 20 places
            formatted_place = {
                "name": place.get("name", ""),
                "rating": place.get("rating", 0),
                "vicinity": place.get("vicinity", ""),
                "types": place.get("types", []),
                "price_level": place.get("price_level"),
                "place_id": place.get("place_id", ""),
                "photos": []
            }
            
            # Add photo references if available
            if place.get("photos"):
                for photo in place["photos"][:2]:  # Max 2 photos
                    photo_url = f"{self.base_url}/photo"
                    photo_params = {
                        "maxwidth": 400,
                        "photoreference": photo["photo_reference"],
                        "key": self.google_api_key
                    }
                    formatted_place["photos"].append(f"{photo_url}?{self._build_query_string(photo_params)}")
            
            formatted_places.append(formatted_place)
        
        return formatted_places
    
    def _build_query_string(self, params: Dict[str, Any]) -> str:
        """Build query string from parameters"""
        return "&".join([f"{k}={v}" for k, v in params.items()])
    
    def _get_mock_places(self, destination: str, place_type: str) -> List[Dict[str, Any]]:
        """Generate mock places data when API is unavailable"""
        
        place_templates = {
            "tourist_attraction": [
                {"name": f"{destination} Historic Center", "rating": 4.5, "types": ["tourist_attraction", "establishment"]},
                {"name": f"{destination} Art Museum", "rating": 4.3, "types": ["museum", "tourist_attraction"]},
                {"name": f"{destination} Central Park", "rating": 4.4, "types": ["park", "tourist_attraction"]},
                {"name": f"{destination} Cathedral", "rating": 4.6, "types": ["church", "tourist_attraction"]},
                {"name": f"{destination} Market Square", "rating": 4.2, "types": ["tourist_attraction", "establishment"]}
            ],
            "restaurant": [
                {"name": f"Traditional {destination} Cuisine", "rating": 4.4, "types": ["restaurant", "food"]},
                {"name": f"{destination} Bistro", "rating": 4.2, "types": ["restaurant", "food"]},
                {"name": f"Local Food Market", "rating": 4.3, "types": ["restaurant", "market"]},
                {"name": f"{destination} Fine Dining", "rating": 4.7, "types": ["restaurant", "food"]},
                {"name": f"Street Food Corner", "rating": 4.1, "types": ["restaurant", "food"]}
            ],
            "lodging": [
                {"name": f"{destination} Grand Hotel", "rating": 4.5, "types": ["lodging", "establishment"]},
                {"name": f"Boutique Inn {destination}", "rating": 4.3, "types": ["lodging", "establishment"]},
                {"name": f"{destination} Hostel", "rating": 4.0, "types": ["lodging", "establishment"]},
                {"name": f"Luxury Resort {destination}", "rating": 4.8, "types": ["lodging", "establishment"]}
            ]
        }
        
        templates = place_templates.get(place_type, place_templates["tourist_attraction"])
        
        mock_places = []
        for i, template in enumerate(templates):
            mock_place = {
                "name": template["name"],
                "rating": template["rating"],
                "vicinity": f"{destination} city center",
                "types": template["types"],
                "price_level": 2,
                "place_id": f"mock_place_{i}_{destination.lower().replace(' ', '_')}",
                "photos": []
            }
            mock_places.append(mock_place)
        
        return mock_places