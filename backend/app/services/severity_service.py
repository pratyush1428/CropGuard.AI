"""
CropGuard AI - Disease Severity Engine (Advanced Farm Intelligence)
Centralized prototype rule-based disease severity percentage (0-100%) and level mapping engine.
Model Confidence and Disease Severity are strictly kept separate.
"""
from typing import Dict, Any, List

def calculate_disease_severity(disease_name: str, affected_area_estimate_pct: Any = None) -> Dict[str, Any]:
    """
    Calculates disease severity percentage (0-100%) and maps to severity category.
    Severity Categories:
      0% -> Healthy
      1-25% -> Low
      26-50% -> Moderate
      51-75% -> High
      76-100% -> Severe
    """
    d_lower = disease_name.lower()
    
    if "healthy" in d_lower:
        severity_percent = 0.0
    elif isinstance(affected_area_estimate_pct, (int, float)):
        severity_percent = min(100.0, max(0.0, float(affected_area_estimate_pct)))
    elif "late blight" in d_lower or "bacterial spot" in d_lower:
        severity_percent = 62.0  # High initial rule-based estimate
    elif "early blight" in d_lower or "leaf mold" in d_lower:
        severity_percent = 37.0  # Moderate initial rule-based estimate
    else:
        severity_percent = 18.0  # Low initial rule-based estimate

    # Categorize Level
    if severity_percent == 0.0:
        severity_level = "healthy"
        legacy_text = "None"
    elif severity_percent <= 25.0:
        severity_level = "low"
        legacy_text = "Low"
    elif severity_percent <= 50.0:
        severity_level = "moderate"
        legacy_text = "Moderate"
    elif severity_percent <= 75.0:
        severity_level = "high"
        legacy_text = "High"
    else:
        severity_level = "severe"
        legacy_text = "Severe"

    # Severity-based action guidance
    actions = get_severity_actions(severity_level)

    return {
        "severity_percent": severity_percent,
        "severity_level": severity_level,
        "legacy_severity": legacy_text,
        "method": "prototype_rule_based",
        "actions": actions,
        "future_segmentation_ready": True
    }


def get_severity_actions(severity_level: str) -> List[str]:
    if severity_level == "healthy":
        return [
            "Plant appears healthy. Continue normal crop hygiene and routine field inspection."
        ]
    elif severity_level == "low":
        return [
            "Monitor plant regularly (check lower leaves every 3 days).",
            "Improve crop field hygiene and clear weed hosts.",
            "Continue preventative cultural practices and maintain dry foliage."
        ]
    elif severity_level == "moderate":
        return [
            "Prune infected foliage where appropriate to reduce fungal inoculum.",
            "Increase field monitoring frequency to every 24–48 hours.",
            "Review verified treatment-planning options and check adjacent rows."
        ]
    elif severity_level == "high":
        return [
            "Isolate severely affected plants where practical.",
            "Inspect surrounding crop area for airborne spore spread.",
            "Trigger expert review recommendation and select verified bio/chemical treatment."
        ]
    else: # severe
        return [
            "Escalate immediately to regional agricultural extension officer.",
            "Flag high-risk disease outbreak alert for surrounding farm blocks.",
            "Enforce immediate field isolation to prevent catastrophic crop loss."
        ]
