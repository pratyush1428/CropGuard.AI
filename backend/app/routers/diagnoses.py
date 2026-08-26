"""
CropGuard AI - Diagnoses History Router
GET /api/diagnoses
GET /api/diagnoses/{id}
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import Diagnosis
from backend.app.schemas import DiagnosisRecord
from backend.app.services.disease_database_service import get_disease_info
from backend.app.services.treatment_service import get_saved_treatment_plan_for_diagnosis

router = APIRouter(prefix="/diagnoses", tags=["Diagnosis History"])


@router.get("", response_model=List[DiagnosisRecord])
def get_diagnoses_history(
    crop: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    query = db.query(Diagnosis)
    if crop:
        query = query.filter(Diagnosis.crop.ilike(f"%{crop}%"))
    return query.order_by(Diagnosis.created_at.desc()).offset(offset).limit(limit).all()


@router.get("/{diagnosis_id}")
def get_diagnosis_detail_by_id(diagnosis_id: int, db: Session = Depends(get_db)):
    record = db.query(Diagnosis).filter(Diagnosis.id == diagnosis_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Diagnosis record not found")

    disease_info = get_disease_info(record.disease)
    treatment_plan = get_saved_treatment_plan_for_diagnosis(db, diagnosis_id)

    return {
        "record": DiagnosisRecord.model_validate(record),
        "disease_info": disease_info,
        "saved_treatment_plan": treatment_plan
    }
