"""
CropGuard AI - Soil Moisture Router
GET /api/soil-moisture
POST /api/soil-moisture
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas import SoilMoistureCreate, SoilMoistureResponse
from backend.app.services.soil_moisture_service import (
    create_user_soil_moisture_reading, get_latest_soil_moisture_reading
)

router = APIRouter(prefix="/soil-moisture", tags=["Soil Moisture"])


@router.get("", response_model=SoilMoistureResponse)
def get_soil_moisture(db: Session = Depends(get_db)):
    return get_latest_soil_moisture_reading(db)


@router.post("", response_model=SoilMoistureResponse)
def add_soil_moisture_reading(payload: SoilMoistureCreate, db: Session = Depends(get_db)):
    return create_user_soil_moisture_reading(db, payload)
