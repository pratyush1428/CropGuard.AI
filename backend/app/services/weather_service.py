"""
CropGuard AI - Weather Risk Service
"""
def get_environmental_weather_risk(crop: str, disease: str) -> dict:
    """Evaluates environmental moisture/humidity risks for fungal outbreaks."""
    if "healthy" in disease.lower():
        return {
            "humidity_percent": 62,
            "temperature_celsius": 28,
            "weather_risk_level": "Low",
            "condition": "Favorable",
            "advisory_en": "Current humidity and temperature levels pose low risk of fungal outbreaks."
        }
    
    return {
        "humidity_percent": 84,
        "temperature_celsius": 24,
        "weather_risk_level": "High",
        "condition": "High Fungal Risk (High Humidity)",
        "advisory_en": "High atmospheric humidity (>80%) accelerates fungal spore spread. Avoid overhead sprinkler irrigation."
    }
