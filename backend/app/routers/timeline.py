"""
CropGuard AI - Crop Health Timeline Router
GET /api/timeline/{farm_id}
GET /api/timeline/{farm_id}/comparison
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, Path, Query
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas import CropTimelineItem, ScanComparisonResponse
from backend.app.services.crop_timeline_service import compare_scans, get_farm_timeline

router = APIRouter(prefix="/timeline", tags=["Crop Health Timeline"])


@router.get("/{farm_id}", response_model=List[CropTimelineItem])
def get_timeline(farm_id: str = Path(...), db: Session = Depends(get_db)):
    return get_farm_timeline(db, farm_id)


@router.get("/{farm_id}/comparison", response_model=ScanComparisonResponse)
def get_comparison(
    farm_id: str = Path(...),
    prev_id: Optional[int] = Query(None),
    curr_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    return compare_scans(db, farm_id, prev_id, curr_id)
