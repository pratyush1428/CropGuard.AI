"""
CropGuard AI - Prediction Router
POST /api/predict
Supports Quick Scan & Advanced Multi-Image Diagnosis
"""
import io
import time
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from PIL import Image
from sqlalchemy.orm import Session

from backend.app.config import settings
from backend.app.database import get_db
from backend.app.models import Diagnosis
from backend.app.schemas import PredictionResponse
from backend.app.services.model_prediction_service import get_prediction_provider
from backend.app.services.recommendation_service import generate_recommendations
from backend.app.services.risk_service import evaluate_environmental_risk
from backend.app.services.severity_service import calculate_disease_severity

router = APIRouter(prefix="/predict", tags=["Prediction Engine"])


@router.post("", response_model=PredictionResponse)
async def predict_image(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file must have a filename.")

    ext = file.filename.split(".")[-1].lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file extension .{ext}. Allowed: {settings.ALLOWED_EXTENSIONS}")

    image_bytes = await file.read()
    if len(image_bytes) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File exceeds maximum size limit of {settings.MAX_UPLOAD_SIZE_MB}MB.")

    start_time = time.time()

    try:
        pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image payload. Unable to decode image file.")

    # Model inference provider call
    provider = get_prediction_provider()
    prediction_result = provider.predict(pil_img)
    inference_ms = int((time.time() - start_time) * 1000)

    # Independent rule-based severity calculation (0-100%)
    sev_data = calculate_disease_severity(prediction_result["disease"])

    # Environmental risk context
    weather_risk = evaluate_environmental_risk(prediction_result["disease"])

    # Structured recommendations
    recommendations = generate_recommendations(prediction_result["disease"], prediction_result["severity"])

    # Persist diagnosis record to SQLite database
    db_record = Diagnosis(
        image_filename=file.filename,
        crop=prediction_result["crop"],
        disease=prediction_result["disease"],
        confidence=prediction_result["confidence"],
        confidence_level=prediction_result["confidence_level"],
        severity=prediction_result["severity"],
        severity_percent=sev_data["severity_percent"],
        severity_level=sev_data["severity_level"],
        scan_type="quick",
        risk_level=prediction_result["risk_level"],
        weather_risk=weather_risk,
        prediction_provider=prediction_result["prediction_provider"],
        model_name=prediction_result["model_name"],
        model_version=prediction_result["model_version"],
        inference_time_ms=inference_ms,
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)

    return PredictionResponse(
        crop=prediction_result["crop"],
        disease=prediction_result["disease"],
        confidence=prediction_result["confidence"],
        confidence_level=prediction_result["confidence_level"],
        severity=prediction_result["severity"],
        severity_percent=sev_data["severity_percent"],
        severity_level=sev_data["severity_level"],
        scan_type="quick",
        risk_level=prediction_result["risk_level"],
        alternatives=prediction_result.get("alternatives", []),
        prediction_provider=prediction_result["prediction_provider"],
        model_name=prediction_result["model_name"],
        model_version=prediction_result["model_version"],
        inference_time_ms=inference_ms,
        gradcam_heatmap_url=prediction_result.get("gradcam_heatmap_url"),
        is_low_confidence=prediction_result.get("is_low_confidence", False),
        is_unsupported_image=prediction_result.get("is_unsupported_image", False),
        weather_risk=weather_risk,
        recommendations=recommendations,
        diagnosis_id=db_record.id,
    )
