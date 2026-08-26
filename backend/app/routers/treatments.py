"""
CropGuard AI - Treatments & Area Dosage Calculator Router
GET /api/diseases/{disease}/treatments
POST /api/treatment/calculate
POST /api/treatment/save
GET /api/treatments/{diagnosis_id}
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.schemas import (
    TreatmentCalculateRequest, TreatmentCalculateResponse,
    TreatmentPlanResponse, TreatmentPlanSaveRequest, TreatmentProductSchema
)
from backend.app.services.treatment_service import (
    calculate_treatment_quantity, get_saved_treatment_plan_for_diagnosis,
    get_verified_treatments, save_treatment_plan
)

router = APIRouter(tags=["Treatment Planning"])


@router.get("/diseases/{disease}/treatments", response_model=List[TreatmentProductSchema])
def get_treatments_for_disease(
    disease: str = Path(...),
    crop: str = "Tomato",
    db: Session = Depends(get_db)
):
    return get_verified_treatments(db, crop, disease)


@router.post("/treatment/calculate", response_model=TreatmentCalculateResponse)
def calculate_dosage(req: TreatmentCalculateRequest, db: Session = Depends(get_db)):
    try:
        return calculate_treatment_quantity(db, req)
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))


@router.post("/treatment/save", response_model=TreatmentPlanResponse)
def save_plan(req: TreatmentPlanSaveRequest, db: Session = Depends(get_db)):
    return save_treatment_plan(db, req)


@router.get("/treatments/{diagnosis_id}", response_model=Optional[TreatmentPlanResponse])
def get_plan_by_diagnosis_id(diagnosis_id: int, db: Session = Depends(get_db)):
    return get_saved_treatment_plan_for_diagnosis(db, diagnosis_id)
