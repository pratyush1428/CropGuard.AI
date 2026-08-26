"""
CropGuard AI - Crop Health Timeline & Scan Comparison Service
"""
from datetime import datetime, timedelta
from typing import List, Optional
from sqlalchemy.orm import Session
from backend.app.models import CropTimelineRecord
from backend.app.schemas import CropTimelineItem, ScanComparisonResponse

SEED_TIMELINE = [
    {
        "scan_id": 1,
        "farm_id": "FARM-RANIPET-01",
        "crop": "Tomato",
        "field_group": "North Field",
        "date": datetime.utcnow() - timedelta(days=6),
        "disease": "Healthy",
        "confidence": 0.98,
        "severity_percent": 0.0,
        "severity_level": "healthy",
        "risk": "Low",
        "scan_type": "quick",
        "treatment_applied": None,
        "environment_context": "Optimal 26°C, 65% humidity"
    },
    {
        "scan_id": 2,
        "farm_id": "FARM-RANIPET-01",
        "crop": "Tomato",
        "field_group": "North Field",
        "date": datetime.utcnow() - timedelta(days=3),
        "disease": "Early Blight",
        "confidence": 0.88,
        "severity_percent": 12.0,
        "severity_level": "low",
        "risk": "Low",
        "scan_type": "quick",
        "treatment_applied": "Pruned lower leaves",
        "environment_context": "Humidity increased to 78%"
    },
    {
        "scan_id": 3,
        "farm_id": "FARM-RANIPET-01",
        "crop": "Tomato",
        "field_group": "North Field",
        "date": datetime.utcnow(),
        "disease": "Early Blight",
        "confidence": 0.94,
        "severity_percent": 37.0,
        "severity_level": "moderate",
        "risk": "Medium",
        "scan_type": "advanced",
        "treatment_applied": "Copper Oxychloride 50% WP (750g)",
        "environment_context": "Temp 29°C, Humidity 72%"
    }
]


def seed_timeline_if_empty(db: Session):
    count = db.query(CropTimelineRecord).count()
    if count == 0:
        for t in SEED_TIMELINE:
            rec = CropTimelineRecord(**t)
            db.add(rec)
        db.commit()


def get_farm_timeline(db: Session, farm_id: str = "FARM-RANIPET-01") -> List[CropTimelineItem]:
    seed_timeline_if_empty(db)
    records = db.query(CropTimelineRecord).filter(CropTimelineRecord.farm_id == farm_id).order_by(CropTimelineRecord.date.asc()).all()
    if not records:
        records = db.query(CropTimelineRecord).order_by(CropTimelineRecord.date.asc()).all()
    return [CropTimelineItem.model_validate(r) for r in records]


def compare_scans(db: Session, farm_id: str = "FARM-RANIPET-01", prev_id: Optional[int] = None, curr_id: Optional[int] = None) -> ScanComparisonResponse:
    seed_timeline_if_empty(db)
    timeline = get_farm_timeline(db, farm_id)
    if len(timeline) < 2:
        prev = timeline[0] if timeline else None
        curr = timeline[0] if timeline else None
        return ScanComparisonResponse(
            previous_scan=prev,
            current_scan=curr,
            severity_change_pts=0.0,
            status="Insufficient Data",
            wording="Insufficient timeline scans available for comparison."
        )

    prev_scan = timeline[-2]
    curr_scan = timeline[-1]
    
    diff = round(curr_scan.severity_percent - prev_scan.severity_percent, 1)

    if diff < -2.0:
        status = "Improving"
        wording = f"Observed disease severity decreased by {abs(diff)} percentage points following the recorded treatment."
    elif diff > 2.0:
        status = "Worsening"
        wording = f"Visible disease severity increased by {diff} percentage points since the previous scan."
    else:
        status = "Stable"
        wording = f"Disease severity remained stable (change of {diff} percentage points)."

    return ScanComparisonResponse(
        previous_scan=prev_scan,
        current_scan=curr_scan,
        severity_change_pts=diff,
        status=status,
        wording=wording
    )
