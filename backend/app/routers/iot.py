"""
CropGuard AI - IoT Smart Farming Router
POST /api/iot/readings
GET /api/iot/latest
GET /api/iot/history
"""
from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas import IoTSensorReadingCreate, IoTSensorReadingResponse
from backend.app.services.iot_service import get_iot_history, get_latest_iot_reading, save_iot_reading

router = APIRouter(prefix="/iot", tags=["IoT Smart Farming"])


@router.post("/readings", response_model=IoTSensorReadingResponse)
def add_iot_reading(payload: IoTSensorReadingCreate, db: Session = Depends(get_db)):
    return save_iot_reading(db, payload)


@router.get("/latest", response_model=IoTSensorReadingResponse)
def get_latest_reading(farm_id: str = Query("FARM-RANIPET-01"), db: Session = Depends(get_db)):
    return get_latest_iot_reading(db, farm_id)


@router.get("/history", response_model=List[IoTSensorReadingResponse])
def get_sensor_history(
    farm_id: str = Query("FARM-RANIPET-01"),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    return get_iot_history(db, farm_id, limit)
