"""
CropGuard AI - Early Warning Engine Router
GET /api/early-warning
GET /api/early-warning/forecast
"""
from fastapi import APIRouter, Query
from backend.app.schemas import EarlyWarningForecastResponse
from backend.app.services.early_warning_service import generate_5_day_disease_risk_forecast

router = APIRouter(prefix="/early-warning", tags=["Early Warning Forecast"])


@router.get("", response_model=EarlyWarningForecastResponse)
@router.get("/forecast", response_model=EarlyWarningForecastResponse)
def get_early_warning_forecast(
    location: str = Query("Ranipet, Tamil Nadu"),
    temp: float = Query(29.0),
    humidity: float = Query(72.0),
    rainfall: float = Query(5.4),
    leaf_wetness: float = Query(65.0)
):
    return generate_5_day_disease_risk_forecast(location, temp, humidity, rainfall, leaf_wetness)
