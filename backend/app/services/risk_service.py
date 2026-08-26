"""
CropGuard AI - Comprehensive Risk Engine
Combines disease severity, repeated occurrences, weather risk, and model confidence.
"""
def calculate_overall_risk(
    disease: str,
    severity: str,
    confidence: float,
    repeated_count: int = 0,
    weather_risk: str = "Low"
) -> str:
    """Calculates composite agricultural risk level (High, Medium, Low)."""
    if "healthy" in disease.lower() or severity == "None":
        return "Low"

    score = 0
    if severity == "High":
        score += 3
    elif severity == "Moderate":
        score += 2
    else:
        score += 1

    if weather_risk == "High":
        score += 2
    elif weather_risk == "Moderate":
        score += 1

    if repeated_count >= 2:
        score += 2

    if confidence < 0.60:
        # Low confidence increases uncertainty risk
        score += 1

    if score >= 4:
        return "High"
    elif score >= 2:
        return "Medium"
    else:
        return "Low"


def evaluate_environmental_risk(disease: str) -> str:
    if "healthy" in disease.lower():
        return "Normal microclimate. Low disease development risk."
    return "High atmospheric humidity (>80%) accelerates fungal spore spread. Avoid overhead sprinkler irrigation."
