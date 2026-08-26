"""
CropGuard AI - Crop Suitability & Cultivation Router
GET /api/crop-suitability
GET /api/cultivation-guide
"""
from typing import List
from fastapi import APIRouter, Query
from backend.app.schemas import CropSuitabilityItem
from backend.app.services.crop_suitability_service import evaluate_crop_suitability
from backend.app.services.cultivation_guide_service import get_cultivation_guide

router = APIRouter(tags=["Crop Suitability"])


@router.get("/crop-suitability", response_model=List[CropSuitabilityItem])
def get_crop_suitability(
    temp: float = Query(29.0),
    humidity: float = Query(72.0),
    rainfall: float = Query(5.4),
    soil_moisture: float = Query(24.0),
    soil_type: str = Query("Loamy"),
    season: str = Query("Kharif"),
    location: str = Query("Tamil Nadu")
):
    return evaluate_crop_suitability(
        temp_c=temp,
        humidity_pct=humidity,
        rainfall_mm=rainfall,
        soil_moisture_pct=soil_moisture,
        soil_type=soil_type,
        season=season,
        location=location
    )


@router.get("/cultivation-guide")
def get_guide(crop: str = Query("Tomato")):
    return get_cultivation_guide(crop)
