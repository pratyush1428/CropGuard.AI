"""
CropGuard AI - Prediction Router
POST /api/predict
Supports Quick Scan & Advanced Multi-Image Diagnosis with rate limiting & server-side security checks
"""
import io
import time
import uuid
from collections import defaultdict
from typing import Dict, List
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from PIL import Image
from sqlalchemy.orm import Session

import io
import time
import uuid
from collections import defaultdict
from typing import Dict, List
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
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

# Lightweight in-memory sliding window rate limiter: IP -> timestamps
_RATE_LIMIT_STORE: Dict[str, List[float]] = defaultdict(list)
RATE_LIMIT_WINDOW_SEC = 60
MAX_REQUESTS_PER_WINDOW = 60

ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}


def check_rate_limit(request: Request):
    """Simple rate limiter to prevent API endpoint flooding."""
    client_ip = request.client.host if request.client else "127.0.0.1"
    now = time.time()
    
    # Filter timestamps outside the sliding window
    timestamps = [t for t in _RATE_LIMIT_STORE[client_ip] if now - t < RATE_LIMIT_WINDOW_SEC]
    if len(timestamps) >= MAX_REQUESTS_PER_WINDOW:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. Please wait a moment before uploading more images."
        )
    timestamps.append(now)
    _RATE_LIMIT_STORE[client_ip] = timestamps


@router.post("", response_model=PredictionResponse)
async def predict_image(
    request: Request,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Rate Limit Check
    check_rate_limit(request)

    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file must have a valid filename.")

    # 1. Server-side extension check
    ext = file.filename.split(".")[-1].lower() if "." in file.filename else ""
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file extension .{ext}. Allowed: {settings.ALLOWED_EXTENSIONS}"
        )

    # 2. MIME type check
    if file.content_type and file.content_type.lower() not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid MIME type {file.content_type}. Only JPG, PNG, and WEBP images are supported."
        )

    # 3. File size check
    image_bytes = await file.read()
    if len(image_bytes) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds maximum size limit of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    start_time = time.time()

    # 4. Image Bomb Protection & Actual Image Decoding Verification
    Image.MAX_IMAGE_PIXELS = 25_000_000  # Max 25 megapixels decompression limit
    try:
        # Verify image integrity
        img_verify = Image.open(io.BytesIO(image_bytes))
        img_verify.verify()
        
        # Re-open for conversion & dimension check
        pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        if pil_img.width > 5000 or pil_img.height > 5000:
            raise HTTPException(
                status_code=400,
                detail="Image dimensions exceed maximum allowed limit of 5000x5000 pixels."
            )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to analyze this image file. Please provide a valid, uncorrupted leaf photo."
        )

    # Generate safe internal filename to prevent path traversal
    safe_internal_filename = f"leaf_{uuid.uuid4().hex[:12]}.{ext}"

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

    # Persist diagnosis record to SQLite database safely
    db_record = Diagnosis(
        image_filename=safe_internal_filename,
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
