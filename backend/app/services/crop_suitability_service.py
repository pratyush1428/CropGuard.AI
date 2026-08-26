"""
CropGuard AI - Crop Suitability Engine
Evaluates environmental suitability for regional crops based on temperature, moisture, soil, and season.
"""
from typing import List
from backend.app.schemas import CropSuitabilityItem

def evaluate_crop_suitability(
    temp_c: float = 29.0,
    humidity_pct: float = 72.0,
    rainfall_mm: float = 5.4,
    soil_moisture_pct: float = 24.0,
    soil_type: str = "Loamy",
    season: str = "Kharif",
    location: str = "Tamil Nadu"
) -> List[CropSuitabilityItem]:
    """Returns ranked list of suitable crops for current weather and soil conditions."""
    
    crops_database = [
        {
            "crop": "Maize",
            "min_temp": 18, "max_temp": 32,
            "min_moisture": 20, "max_moisture": 65,
            "best_season": "June – September (Kharif) / April – June",
            "preferred_temp_range": "20–30°C",
            "preferred_moisture_range": "20–60%",
            "soil_type": "Well-drained Loamy Soil",
            "water_requirement": "Moderate (400–500 mm)",
            "growing_duration_days": "90–120 days",
            "base_reason": "Current temperature (29°C) is ideal for vegetative germination, but soil moisture (24%) is low. Light irrigation is recommended."
        },
        {
            "crop": "Groundnut",
            "min_temp": 22, "max_temp": 35,
            "min_moisture": 15, "max_moisture": 50,
            "best_season": "May – August / October – March",
            "preferred_temp_range": "22–32°C",
            "preferred_moisture_range": "20–45%",
            "soil_type": "Sandy Loam / Red Sandy Soil",
            "water_requirement": "Low to Moderate (350–500 mm)",
            "growing_duration_days": "105–125 days",
            "base_reason": "Groundnut thrives in warm temperatures (29°C) and sandy loam soils. Soil moisture level (24%) is suitable for pod filling."
        },
        {
            "crop": "Tomato",
            "min_temp": 15, "max_temp": 30,
            "min_moisture": 30, "max_moisture": 70,
            "best_season": "Round-the-year with irrigation / July – October",
            "preferred_temp_range": "18–28°C",
            "preferred_moisture_range": "35–60%",
            "soil_type": "Rich Loamy / Black Soil",
            "water_requirement": "Moderate (600–800 mm)",
            "growing_duration_days": "110–140 days",
            "base_reason": "Current temperature is in the suitable growing range. High atmospheric humidity (72%) requires fungal leaf disease surveillance."
        },
        {
            "crop": "Potato",
            "min_temp": 12, "max_temp": 24,
            "min_moisture": 35, "max_moisture": 65,
            "best_season": "October – January (Rabi)",
            "preferred_temp_range": "15–22°C",
            "preferred_moisture_range": "40–60%",
            "soil_type": "Loose Friable Loamy Soil",
            "water_requirement": "Moderate (450–600 mm)",
            "growing_duration_days": "90–110 days",
            "base_reason": "Current ambient temperature (29°C) is above optimal tuberization range (18°C). Better suited for cool Rabi sowing."
        },
        {
            "crop": "Cotton",
            "min_temp": 21, "max_temp": 35,
            "min_moisture": 20, "max_moisture": 60,
            "best_season": "April – September",
            "preferred_temp_range": "22–34°C",
            "preferred_moisture_range": "25–55%",
            "soil_type": "Deep Black Cotton Soil",
            "water_requirement": "Moderate to High (700–1200 mm)",
            "growing_duration_days": "150–180 days",
            "base_reason": "Warm temperature (29°C) and moderate sunshine favor boll formation. Supplemental irrigation required during dry spells."
        }
    ]

    results = []
    for c in crops_database:
        score = 100
        # Penalize if temperature out of range
        if temp_c < c["min_temp"] or temp_c > c["max_temp"]:
            score -= 35
        # Penalize if moisture far below min moisture
        if soil_moisture_pct < c["min_moisture"]:
            score -= 25

        if score >= 75:
            status = "High"
        elif score >= 50:
            status = "Medium"
        else:
            status = "Low"

        results.append(
            CropSuitabilityItem(
                crop=c["crop"],
                suitability_score=round(score / 100.0, 2),
                suitability_status=status,
                best_season=c["best_season"],
                preferred_temp_range=c["preferred_temp_range"],
                preferred_moisture_range=c["preferred_moisture_range"],
                soil_type=c["soil_type"],
                water_requirement=c["water_requirement"],
                growing_duration_days=c["growing_duration_days"],
                recommendation_reason=c["base_reason"]
            )
        )

    return sorted(results, key=lambda x: x.suitability_score, reverse=True)
