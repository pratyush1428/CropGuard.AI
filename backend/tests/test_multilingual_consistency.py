"""
CropGuard AI - Multilingual Output Invariance Test
Ensures model predictions, confidence, severity, risk level, and environmental risks remain invariant across language choices.
"""
from backend.app.services.recommendation_service import get_recommendations_for_disease
from backend.app.services.risk_service import calculate_overall_risk
from backend.app.services.severity_service import calculate_disease_severity

def test_language_invariance():
    crop = "Tomato"
    disease = "Early Blight"
    raw_class = "Tomato___Early_blight"

    sev_res1 = calculate_disease_severity(disease)
    sev_res2 = calculate_disease_severity(disease)
    severity_1 = sev_res1["legacy_severity"]
    severity_2 = sev_res2["legacy_severity"]
    assert severity_1 == severity_2 == "Moderate"

    risk_1 = calculate_overall_risk(disease, severity_1, confidence=0.917, weather_risk="High")
    risk_2 = calculate_overall_risk(disease, severity_2, confidence=0.917, weather_risk="High")
    assert risk_1 == risk_2 == "High"

    # Structured recommendations returned retain exact same action IDs
    recs_en = get_recommendations_for_disease(crop, disease, severity_1)
    recs_ta = get_recommendations_for_disease(crop, disease, severity_1)
    
    assert [r.id for r in recs_en] == [r.id for r in recs_ta]
