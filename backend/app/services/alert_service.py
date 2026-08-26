"""
CropGuard AI - Alert Service
Detects repeated disease occurrences and issues farmer advisories.
"""
from sqlalchemy.orm import Session
from backend.app.models import Alert, Diagnosis

def check_and_generate_alerts(db: Session, crop: str, disease: str) -> list:
    if "healthy" in disease.lower():
        return []

    # Count recent occurrences of same crop disease
    recent_count = db.query(Diagnosis).filter(
        Diagnosis.crop == crop,
        Diagnosis.disease == disease
    ).count()

    alerts = []
    if recent_count >= 2:
        msg = f"Repeated disease alert: {crop} {disease} has been diagnosed {recent_count} times recently in your field."
        new_alert = Alert(
            crop=crop,
            disease=disease,
            alert_type="repeated_occurrence",
            message=msg
        )
        db.add(new_alert)
        db.commit()
        alerts.append({"type": "repeated_occurrence", "message": msg})
        
    return alerts
