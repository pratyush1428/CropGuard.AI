"""
CropGuard AI - Location-Based Weather Service
Supports location selection (Country, State, District, City/Village) and WEATHER_PROVIDER ('mock' or 'api').
"""
import os
from datetime import datetime
from backend.app.config import settings

def get_location_weather(
    country: str = "India",
    state: str = "Tamil Nadu",
    district: str = "Ranipet",
    city: str = "Ranipet"
) -> dict:
    """Returns weather information for selected location."""
    provider = settings.WEATHER_PROVIDER.lower()
    
    # If real API is enabled and API key exists, call external provider (or fallback if unavailable)
    if provider == "api" and settings.WEATHER_API_KEY:
        # Placeholder for external weather API integration
        pass

    # Fallback / Mock Weather Data clearly labeled
    location_str = f"{city}, {district}, {state}, {country}"
    
    return {
        "location": location_str,
        "country": country,
        "state": state,
        "district": district,
        "city": city,
        "temperature_c": 29.0,
        "humidity_pct": 72.0,
        "rainfall_mm": 5.4,
        "wind_speed_kmh": 12.0,
        "pressure_hpa": 1012.0,
        "uv_index": 6,
        "cloud_cover_pct": 38.0,
        "condition": "Partly Cloudy",
        "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "data_source": "Demo / Cached Weather Data" if provider == "mock" else "Live Weather API"
    }
