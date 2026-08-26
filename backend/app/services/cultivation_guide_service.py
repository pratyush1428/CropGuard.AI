"""
CropGuard AI - Cultivation Guidance Service
"""
CULTIVATION_GUIDES = {
    "Maize": {
        "crop": "Maize",
        "best_sowing_season": "June – July (Kharif) / October – November (Rabi)",
        "suitable_soil": "Well-drained deep loamy and red soils rich in organic matter (pH 6.5–7.5).",
        "temperature_range": "20–30°C optimal for growth and tasseling.",
        "moisture_range": "20–60% soil moisture.",
        "irrigation_requirements": "Critical stages for irrigation are flowering/tasseling and grain filling.",
        "nutrient_requirements": "N-P-K 120:60:40 kg/ha with basal bio-fertilizer Azospirillum.",
        "growing_duration": "90–120 days",
        "common_diseases": ["Early Blight", "Maydis Leaf Blight", "Stalk Rot"],
        "prevention_guidance": "Rotate with legumes, maintain seed treatment, and avoid waterlogging."
    },
    "Tomato": {
        "crop": "Tomato",
        "best_sowing_season": "May – June / November – December",
        "suitable_soil": "Well-drained sandy loam or clay loam rich in humus.",
        "temperature_range": "18–28°C optimal for fruit set.",
        "moisture_range": "35–60% soil moisture.",
        "irrigation_requirements": "Regular drip irrigation every 3–5 days. Avoid flooding leaf canopy.",
        "nutrient_requirements": "N-P-K 100:50:50 kg/ha + Micronutrient boron spray.",
        "growing_duration": "110–140 days",
        "common_diseases": ["Early Blight", "Late Blight", "Leaf Mold", "Bacterial Wilt"],
        "prevention_guidance": "Stake plants early, prune ground foliage, and clear fallen debris."
    },
    "Potato": {
        "crop": "Potato",
        "best_sowing_season": "October – November (Rabi season)",
        "suitable_soil": "Loose friable well-drained loamy soil (pH 5.2–6.4).",
        "temperature_range": "15–22°C for optimal tuber initiation.",
        "moisture_range": "40–60% soil moisture.",
        "irrigation_requirements": "Light frequent irrigation; earthing up at 30 days.",
        "nutrient_requirements": "N-P-K 120:100:100 kg/ha with well-rotted FYM.",
        "growing_duration": "90–110 days",
        "common_diseases": ["Late Blight", "Early Blight", "Black Scurf"],
        "prevention_guidance": "Use certified seed tubers and practice crop rotation."
    }
}

def get_cultivation_guide(crop: str) -> dict:
    for key, guide in CULTIVATION_GUIDES.items():
        if key.lower() in crop.lower():
            return guide

    return {
        "crop": crop,
        "best_sowing_season": "Regional monsoon or post-monsoon season",
        "suitable_soil": "Well-drained fertile loamy soil",
        "temperature_range": "20–30°C",
        "moisture_range": "30–60%",
        "irrigation_requirements": "Regular irrigation during vegetative and flowering stages.",
        "nutrient_requirements": "Balanced N-P-K fertilizer according to soil test recommendations.",
        "growing_duration": "90–120 days",
        "common_diseases": ["Foliar Leaf Spots", "Bacterial Blight"],
        "prevention_guidance": "Maintain field sanitation and seed treatment."
    }
