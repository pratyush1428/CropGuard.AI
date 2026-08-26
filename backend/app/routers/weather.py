"""
CropGuard AI - Weather Router
GET /api/weather
"""
from fastapi import APIRouter, Query
from backend.app.schemas import WeatherResponse
from backend.app.services.weather_risk_service import get_location_weather

router = APIRouter(prefix="/weather", tags=["Weather"])


@router.get("", response_model=WeatherResponse)
def get_weather(
    country: str = Query("India"),
    state: str = Query("Tamil Nadu"),
    district: str = Query("Ranipet"),
    city: str = Query("Ranipet")
):
    """Returns weather information for selected location."""
    return get_location_weather(country, state, district, city)
