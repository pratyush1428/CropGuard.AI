"""
CropGuard AI - Soil Moisture Service
Categorizes moisture percentage (Very Dry, Dry, Optimal, Wet, Very Wet) and provides recommendations.
"""
from datetime import datetime
from sqlalchemy.orm import Session
from backend.app.models import SoilMoistureReading
from backend.app.schemas import SoilMoistureCreate

def categorize_soil_moisture(pct: float) -> tuple[str, str]:
    """Returns (status, recommendation)."""
    if pct < 15.0:
        return "Very Dry", "Soil moisture is critically low (<15%). Immediate deep drip irrigation is required."
    elif pct < 30.0:
        return "Dry", "Soil moisture is low (15-30%). Irrigation is recommended within 24 hours."
    elif pct <= 60.0:
        return "Optimal", "Soil moisture is in the optimal range (30-60%) for healthy crop root growth."
    elif pct <= 80.0:
        return "Wet", "Soil is wet (60-80%). Postpone irrigation to prevent root rot and anaerobic fungal growth."
    else:
        return "Very Wet", "Soil is saturated (>80%). Ensure proper field drainage channels to prevent waterlogging."


def create_user_soil_moisture_reading(db: Session, payload: SoilMoistureCreate) -> SoilMoistureReading:
    status, _ = categorize_soil_moisture(payload.value_pct)
    record = SoilMoistureReading(
        value_pct=payload.value_pct,
        status=status,
        source=payload.source or "User Entered",
        location=payload.location or "Ranipet, Tamil Nadu",
        created_at=datetime.utcnow()
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def get_latest_soil_moisture_reading(db: Session) -> dict:
    record = db.query(SoilMoistureReading).order_by(SoilMoistureReading.created_at.desc()).first()
    if record:
        status, rec = categorize_soil_moisture(record.value_pct)
        return {
            "id": record.id,
            "value_pct": record.value_pct,
            "status": status,
            "source": record.source,
            "location": record.location,
            "recommendation": rec,
            "created_at": record.created_at
        }
    
    # Default initial fallback demo reading
    status, rec = categorize_soil_moisture(24.0)
    return {
        "id": 1,
        "value_pct": 24.0,
        "status": status,
        "source": "Estimated / Demo",
        "location": "Ranipet, Tamil Nadu",
        "recommendation": rec,
        "created_at": datetime.utcnow()
    }
