from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv
from services.ai_service import AIService
from services.places_service import PlacesService
from services.weather_service import WeatherService
from services.firebase_service import initialize_firebase, is_firebase_configured
from services.firestore_service import FirestoreService, FirestoreServiceError
from middleware.auth import FirebaseAuthMiddleware, get_current_user, get_optional_user

load_dotenv()
initialize_firebase()

app = FastAPI(title="AI Travel Planner API", version="1.1.0")

# Auth middleware runs inside CORS middleware so CORS headers are applied to 401 responses too
app.add_middleware(FirebaseAuthMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
ai_service = AIService()
places_service = PlacesService()
weather_service = WeatherService()
firestore_service = FirestoreService()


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


class SaveTripRequest(BaseModel):
    title: Optional[str] = None
    destination: str
    summary: Optional[str] = ""
    travelType: Optional[str] = "solo"
    tripType: Optional[str] = None
    scope: Optional[str] = None
    state: Optional[str] = None
    currencySymbol: Optional[str] = "$"
    days: List[Dict[str, Any]] = Field(default_factory=list)
    tips: Optional[List[str]] = None
    weather: Optional[Dict[str, Any]] = None
    isPublicLinkEnabled: Optional[bool] = True
    shareLinkRole: Optional[str] = "editor"


class UpdateTripRequest(BaseModel):
    title: Optional[str] = None
    destination: Optional[str] = None
    summary: Optional[str] = None
    travelType: Optional[str] = None
    tripType: Optional[str] = None
    scope: Optional[str] = None
    state: Optional[str] = None
    currencySymbol: Optional[str] = None
    days: Optional[List[Dict[str, Any]]] = None
    tips: Optional[List[str]] = None
    weather: Optional[Dict[str, Any]] = None


class AddCollaboratorRequest(BaseModel):
    email: str
    role: str = "editor"  # 'editor' or 'viewer'


@app.get("/")
async def root():
    return {"message": "AI Travel Planner API", "status": "running"}


@app.get("/auth/me")
async def auth_me(user: Dict[str, Any] = Depends(get_current_user)):
    """Verify Firebase ID token via middleware and sync user profile in Firestore."""
    try:
        profile = firestore_service.upsert_user_profile(user)
        return {"user": profile, "verified": True}
    except FirestoreServiceError:
        return {
            "user": {
                "uid": user["uid"],
                "email": user["email"],
                "displayName": user["name"],
                "photoURL": user.get("picture"),
                "provider": user.get("provider", "password"),
            },
            "verified": True,
        }


@app.post("/trips")
async def create_trip(
    payload: SaveTripRequest,
    user: Dict[str, Any] = Depends(get_current_user),
):
    try:
        trip = firestore_service.create_trip(payload.model_dump(exclude_none=True), user)
        return {"trip": trip}
    except FirestoreServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)


@app.get("/trips")
async def list_trips(user: Dict[str, Any] = Depends(get_current_user)):
    try:
        trips = firestore_service.list_user_trips(user["uid"])
        return {"trips": trips}
    except FirestoreServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)


@app.post("/trips/join/{share_token}")
async def join_trip(
    share_token: str,
    user: Dict[str, Any] = Depends(get_current_user),
):
    try:
        trip = firestore_service.join_trip_by_share_token(share_token, user)
        return {"trip": trip}
    except FirestoreServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)


@app.get("/trips/{trip_id}")
async def get_trip(
    trip_id: str,
    share_token: Optional[str] = Query(default=None),
    user: Dict[str, Any] = Depends(get_current_user),
):
    try:
        trip = firestore_service.get_trip(trip_id, user["uid"], share_token=share_token)
        return {"trip": trip}
    except FirestoreServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)


@app.put("/trips/{trip_id}")
async def update_trip(
    trip_id: str,
    payload: UpdateTripRequest,
    user: Dict[str, Any] = Depends(get_current_user),
):
    try:
        trip = firestore_service.update_trip(
            trip_id, payload.model_dump(exclude_none=True), user
        )
        return {"trip": trip}
    except FirestoreServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)


@app.delete("/trips/{trip_id}")
async def delete_trip(
    trip_id: str,
    user: Dict[str, Any] = Depends(get_current_user),
):
    try:
        firestore_service.delete_trip(trip_id, user["uid"])
        return {"deleted": True, "tripId": trip_id}
    except FirestoreServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)


@app.post("/trips/{trip_id}/collaborators")
async def add_collaborator(
    trip_id: str,
    payload: AddCollaboratorRequest,
    user: Dict[str, Any] = Depends(get_current_user),
):
    try:
        trip = firestore_service.add_collaborator(
            trip_id, payload.email, payload.role, user
        )
        return {"trip": trip}
    except FirestoreServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)


@app.delete("/trips/{trip_id}/collaborators/{target_uid}")
async def remove_collaborator(
    trip_id: str,
    target_uid: str,
    user: Dict[str, Any] = Depends(get_current_user),
):
    try:
        trip = firestore_service.remove_collaborator(trip_id, target_uid, user)
        return {"trip": trip}
    except FirestoreServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)


@app.post("/generate-itinerary")
async def generate_itinerary(
    request: TripRequest,
    user: Optional[Dict[str, Any]] = Depends(get_optional_user),
):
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
            state=request.state,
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

        if user:
            itinerary["generatedByUid"] = user["uid"]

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
            "weather": weather_service.is_available(),
            "firebase_auth": is_firebase_configured(),
        },
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
