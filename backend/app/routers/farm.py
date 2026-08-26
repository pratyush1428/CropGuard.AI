"""
CropGuard AI - Farm Health Router
GET /api/farm/health
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas import FarmHealthScoreResponse
from backend.app.services.farm_health_service import calculate_farm_health_score

router = APIRouter(prefix="/farm", tags=["Farm Health"])


@router.get("/health", response_model=FarmHealthScoreResponse)
def get_farm_health(farm_id: str = Query("FARM-RANIPET-01"), db: Session = Depends(get_db)):
    return calculate_farm_health_score(db, farm_id)
