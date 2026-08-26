"""
CropGuard AI - Analytics & Hotspot Service
"""
from sqlalchemy.orm import Session
from backend.app.models import Diagnosis

def get_dashboard_analytics(db: Session) -> dict:
    diagnoses = db.query(Diagnosis).all()
    total_scans = len(diagnoses)
    
    crop_counts = {}
    disease_counts = {}
    severity_counts = {"High": 0, "Moderate": 0, "Low": 0, "None": 0}

    for d in diagnoses:
        crop_counts[d.crop] = crop_counts.get(d.crop, 0) + 1
        disease_counts[d.disease] = disease_counts.get(d.disease, 0) + 1
        sev = d.severity or "Low"
        severity_counts[sev] = severity_counts.get(sev, 0) + 1

    return {
        "total_scans": total_scans,
        "crop_breakdown": crop_counts,
        "disease_breakdown": disease_counts,
        "severity_breakdown": severity_counts,
        "regional_hotspots": [
            {"region": "Salem District", "crop": "Tomato", "disease": "Early Blight", "cases": 14, "risk": "High"},
            {"region": "Dharmapuri", "crop": "Potato", "disease": "Late Blight", "cases": 8, "risk": "Medium"},
            {"region": "Chittoor District", "crop": "Pepper", "disease": "Bacterial Spot", "cases": 6, "risk": "Medium"}
        ]
    }
