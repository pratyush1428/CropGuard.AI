"""
CropGuard AI - Offline Sync Router
POST /api/sync
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app.schemas import SyncBatchRequest, SyncBatchResponse
from backend.app.services.offline_sync_service import process_sync_batch

router = APIRouter(prefix="/sync", tags=["Offline Sync"])


@router.post("", response_model=SyncBatchResponse)
def sync_offline_batch(batch: SyncBatchRequest, db: Session = Depends(get_db)):
    return process_sync_batch(db, batch)
