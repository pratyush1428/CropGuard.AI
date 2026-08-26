"""
CropGuard AI - Alerts Router
"""
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import Alert
from backend.app.schemas import AlertRecord

router = APIRouter(prefix="/alerts", tags=["Alerts"])

@router.get("", response_model=List[AlertRecord])
def get_alerts(db: Session = Depends(get_db)):
    return db.query(Alert).order_by(Alert.created_at.desc()).limit(50).all()
