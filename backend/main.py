from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv
import json
import asyncio
from services.ai_service import AIService
from services.places_service import PlacesService
from services.weather_service import WeatherService

load_dotenv()

app = FastAPI(title="AI Travel Planner API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
ai_service = AIService()
places_service = PlacesService()
weather_service = WeatherService()

class TripRequest(BaseModel):
    destination: str
    days: int
    budget: str  # 'low', 'medium', 'high'
    interests: List[str]
    travelType: str  # 'solo', 'couple', 'family', 'friends'
    accommodation: str  # 'budget', 'medium', 'luxury'
    pace: str  # 'relaxed', 'balanced', 'fast'
    tripType: Optional[str] = None  # 'indian', 'foreign'
    scope: Optional[str] = None  # 'all_india', 'state'
    state: Optional[str] = None  # selected state name

class PlacesRequest(BaseModel):
    destination: str
    type: Optional[str] = "tourist_attraction"

@app.get("/")
async def root():
    return {"message": "AI Travel Planner API", "status": "running"}

@app.post("/generate-itinerary")
async def generate_itinerary(request: TripRequest):
    try:
        # Generate AI-powered itinerary
        itinerary = await ai_service.generate_itinerary(
            destination=request.destination,
            days=request.days,
            budget=request.budget,
            interests=request.interests,
            travel_type=request.travelType,
            accommodation=request.accommodation,
            pace=request.pace,
            trip_type=request.tripType,
            scope=request.scope,
            state=request.state
        )
        
        # Enhance with real places data if available
        try:
            places_data = await places_service.get_places(request.destination)
            itinerary = ai_service.enhance_with_places(itinerary, places_data)
        except Exception as e:
            print(f"Places service error: {e}")
        
        # Add weather information if available
        try:
            weather_data = await weather_service.get_weather(request.destination)
            if weather_data:
                itinerary["weather"] = weather_data
        except Exception as e:
            print(f"Weather service error: {e}")
        
        return itinerary
        
    except Exception as e:
        print(f"Error generating itinerary: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/places")
async def get_places(destination: str, type: str = "tourist_attraction"):
    try:
        places = await places_service.get_places(destination, type)
        return {"places": places}
    except Exception as e:
        print(f"Error fetching places: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/weather")
async def get_weather(destination: str):
    try:
        weather = await weather_service.get_weather(destination)
        return weather
    except Exception as e:
        print(f"Error fetching weather: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "services": {
            "ai": ai_service.is_available(),
            "places": places_service.is_available(),
            "weather": weather_service.is_available()
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)