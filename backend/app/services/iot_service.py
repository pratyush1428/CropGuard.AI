"""
CropGuard AI - IoT Sensor Service
Manages sensor readings (demo, manual, iot_device).
"""
from datetime import datetime
from typing import List
from sqlalchemy.orm import Session
from backend.app.models import IoTSensorReading
from backend.app.schemas import IoTSensorReadingCreate, IoTSensorReadingResponse
from backend.app.services.iot_advisory_service import generate_iot_advisories

def seed_iot_readings_if_empty(db: Session):
    count = db.query(IoTSensorReading).count()
    if count == 0:
        demo = IoTSensorReading(
            farm_id="FARM-RANIPET-01",
            device_id="ESP32-GATEWAY-01",
            timestamp=datetime.utcnow(),
            soil_moisture=41.0,
            temperature=29.0,
            humidity=72.0,
            leaf_wetness=65.0,
            water_level=80.0,
            source="demo"
        )
        db.add(demo)
        db.commit()


def save_iot_reading(db: Session, payload: IoTSensorReadingCreate) -> IoTSensorReadingResponse:
    record = IoTSensorReading(
        farm_id=payload.farm_id or "FARM-RANIPET-01",
        device_id=payload.device_id or "ESP32-GATEWAY-01",
        timestamp=datetime.utcnow(),
        soil_moisture=payload.soil_moisture,
        temperature=payload.temperature,
        humidity=payload.humidity,
        leaf_wetness=payload.leaf_wetness,
        water_level=payload.water_level,
        source=payload.source or "manual"
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    advisories = generate_iot_advisories(
        record.soil_moisture, record.temperature, record.humidity,
        record.leaf_wetness, record.water_level
    )

    res = IoTSensorReadingResponse.model_validate(record)
    res.advisories = advisories
    return res


def get_latest_iot_reading(db: Session, farm_id: str = "FARM-RANIPET-01") -> IoTSensorReadingResponse:
    seed_iot_readings_if_empty(db)
    record = db.query(IoTSensorReading).filter(IoTSensorReading.farm_id == farm_id).order_by(IoTSensorReading.timestamp.desc()).first()
    if not record:
        record = db.query(IoTSensorReading).order_by(IoTSensorReading.timestamp.desc()).first()

    advisories = generate_iot_advisories(
        record.soil_moisture, record.temperature, record.humidity,
        record.leaf_wetness, record.water_level
    )
    res = IoTSensorReadingResponse.model_validate(record)
    res.advisories = advisories
    return res


def get_iot_history(db: Session, farm_id: str = "FARM-RANIPET-01", limit: int = 20) -> List[IoTSensorReadingResponse]:
    seed_iot_readings_if_empty(db)
    records = db.query(IoTSensorReading).filter(IoTSensorReading.farm_id == farm_id).order_by(IoTSensorReading.timestamp.desc()).limit(limit).all()
    results = []
    for r in records:
        adv = generate_iot_advisories(r.soil_moisture, r.temperature, r.humidity, r.leaf_wetness, r.water_level)
        item = IoTSensorReadingResponse.model_validate(r)
        item.advisories = adv
        results.append(item)
    return results
