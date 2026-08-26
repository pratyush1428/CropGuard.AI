"""
CropGuard AI - Offline Sync Service
Processes offline queue items submitted when network connectivity returns.
"""
from typing import List
from sqlalchemy.orm import Session
from backend.app.models import SyncQueueItem
from backend.app.schemas import SyncBatchRequest, SyncBatchResponse

def process_sync_batch(db: Session, batch: SyncBatchRequest) -> SyncBatchResponse:
    synced_count = 0
    failed_count = 0

    for item in batch.items:
        try:
            record = SyncQueueItem(
                client_record_id=item.client_record_id,
                payload_type=item.payload_type,
                payload_json=item.payload_json,
                status="synced"
            )
            db.add(record)
            synced_count += 1
        except Exception:
            failed_count += 1

    db.commit()

    return SyncBatchResponse(
        synced_count=synced_count,
        failed_count=failed_count,
        status="synced" if failed_count == 0 else "partial_success"
    )
