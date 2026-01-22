import os
import asyncio
import aiohttp
from typing import Dict, Any, Optional

class WeatherService:
    def __init__(self):
        self.api_key = os.getenv("OPENWEATHER_API_KEY")
        self.base_url = "https://api.openweathermap.org/data/2.5"
    
    def is_available(self) -> bool:
        return self.api_key is not None
    
    async def get_weather(self, destination: str) -> Optional[Dict[str, Any]]:
        if not self.is_available():
            return self._get_mock_weather(destination)
        
        try:
            # Get current weather
            current_weather = await self._get_current_weather(destination)
            
            # Get 5-day forecast
            forecast = await self._get_forecast(destination)
            
            return {
                "current": current_weather,
                "forecast": forecast,
                "destination": destination
            }
            
        except Exception as e:
            print(f"Weather API error: {e}")
            return self._get_mock_weather(destination)
    
    async def _get_current_weather(self, destination: str) -> Dict[str, Any]:
        url = f"{self.base_url}/weather"
        params = {
            "q": destination,
            "appid": self.api_key,
            "units": "metric"
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params) as response:
                data = await response.json()
                
                if response.status == 200:
                    return {
                        "temperature": data["main"]["temp"],
                        "feels_like": data["main"]["feels_like"],
                        "humidity": data["main"]["humidity"],
                        "description": data["weather"][0]["description"],
                        "icon": data["weather"][0]["icon"],
                        "wind_speed": data.get("wind", {}).get("speed", 0)
                    }
                else:
                    raise Exception(f"Weather API error: {data.get('message', 'Unknown error')}")
    
    async def _get_forecast(self, destination: str) -> list[Dict[str, Any]]:
        url = f"{self.base_url}/forecast"
        params = {
            "q": destination,
            "appid": self.api_key,
            "units": "metric",
            "cnt": 5  # 5 forecasts
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params) as response:
                data = await response.json()
                
                if response.status == 200:
                    forecast_list = []
                    for item in data["list"]:
                        forecast_list.append({
                            "date": item["dt_txt"],
                            "temperature": item["main"]["temp"],
                            "description": item["weather"][0]["description"],
                            "icon": item["weather"][0]["icon"],
                            "humidity": item["main"]["humidity"]
                        })
                    return forecast_list
                else:
                    raise Exception(f"Forecast API error: {data.get('message', 'Unknown error')}")
    
    def _get_mock_weather(self, destination: str) -> Dict[str, Any]:
        """Generate mock weather data when API is unavailable"""
        import random
        from datetime import datetime, timedelta
        
        # Mock current weather
        temperatures = [18, 22, 25, 28, 20, 16, 24]
        descriptions = ["Clear sky", "Few clouds", "Partly cloudy", "Light rain", "Sunny"]
        
        current_temp = random.choice(temperatures)
        
        current_weather = {
            "temperature": current_temp,
            "feels_like": current_temp + random.randint(-2, 3),
            "humidity": random.randint(40, 80),
            "description": random.choice(descriptions),
            "icon": "01d",  # Clear sky icon
            "wind_speed": random.randint(5, 15)
        }
        
        # Mock 5-day forecast
        forecast = []
        base_date = datetime.now()
        
        for i in range(5):
            forecast_date = base_date + timedelta(days=i)
            temp_variation = random.randint(-5, 5)
            
            forecast.append({
                "date": forecast_date.strftime("%Y-%m-%d %H:%M:%S"),
                "temperature": current_temp + temp_variation,
                "description": random.choice(descriptions),
                "icon": "01d",
                "humidity": random.randint(40, 80)
            })
        
        return {
            "current": current_weather,
            "forecast": forecast,
            "destination": destination
        }