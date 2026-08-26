"""
CropGuard AI - Disease Database Service
Structured disease information repository.
"""
DISEASE_KNOWLEDGE_BASE = {
    "Tomato___Early_blight": {
        "crop": "Tomato",
        "disease_name": "Early Blight (Alternaria solani)",
        "symptoms": "Concentric ring target spots on older lower leaves, leaf yellowing, stem lesions, and premature defoliation.",
        "possible_causes": "Fungal pathogen Alternaria solani surviving in crop debris, solanaceous weeds, or infected seeds.",
        "favourable_conditions": "Warm temperatures (24–29°C) combined with high relative humidity (>80%) or frequent leaf wetness from overhead irrigation.",
        "prevention": "Rotate crops with non-solanaceous crops for 2-3 years, clear crop residues, space plants for airflow, and avoid overhead watering.",
        "cultural_management": "Prune infected lower leaves up to 30 cm from ground level. Apply straw mulch to prevent soil splashing onto leaves.",
        "biological_management": "Foliar spray of Trichoderma viride or Pseudomonas fluorescens (5 g/L water) at 10-day intervals.",
        "professional_guidance": "Consult regional agricultural extension officers for certified bio-control agent strains."
    },
    "Tomato___Late_blight": {
        "crop": "Tomato",
        "disease_name": "Late Blight (Phytophthora infestans)",
        "symptoms": "Large, dark water-soaked leaf lesions with white fungal downy mold growth on leaf undersides during moist weather.",
        "possible_causes": "Oomycete pathogen Phytophthora infestans spread rapidly by wind-blown sporangia during cool wet conditions.",
        "favourable_conditions": "Cool temperatures (15–22°C) with persistent high humidity (>90%) and rain.",
        "prevention": "Plant certified disease-resistant varieties. Avoid planting near potato fields.",
        "cultural_management": "Immediately destroy severely infected plants. Ensure drip irrigation to keep foliage dry.",
        "biological_management": "Spray Bacillus subtilis bio-fungicide formulations.",
        "professional_guidance": "Late blight can destroy fields within 7-10 days. Prompt expert intervention is vital."
    },
    "Potato___Early_blight": {
        "crop": "Potato",
        "disease_name": "Early Blight (Alternaria solani)",
        "symptoms": "Dark brown spots with concentric ring patterns on mature potato foliage.",
        "possible_causes": "Spore survival in soil debris and seed tubers.",
        "favourable_conditions": "Alternating wet and dry weather with warm day temperatures.",
        "prevention": "Maintain balanced nitrogen soil fertility to reduce plant stress.",
        "cultural_management": "Remove crop remnants immediately after harvest.",
        "biological_management": "Bio-fungicidal spray of Neem extract (5ml/L).",
        "professional_guidance": "Monitor lower leaves weekly starting 45 days after planting."
    },
    "Pepper___Bacterial_spot": {
        "crop": "Pepper",
        "disease_name": "Bacterial Spot (Xanthomonas euvesicatoria)",
        "symptoms": "Small, water-soaked leaf lesions turning dark brown with yellow halos; scab-like spots on fruit.",
        "possible_causes": "Bacterial inoculum carried on infected seeds or splash-spread from crop debris.",
        "favourable_conditions": "High temperatures (25–35°C) with heavy rainfall or high humidity.",
        "prevention": "Use certified pathogen-free seeds and hot water seed treatment (50°C for 25 mins).",
        "cultural_management": "Avoid field entry when foliage is wet. Disinfect farm tools with 70% alcohol.",
        "biological_management": "Apply copper hydroxide + copper oxychloride formulations at recommended rates.",
        "professional_guidance": "Bacterial spot spreads via mechanical contact. Handle clean fields before infected areas."
    }
}


def get_disease_info(disease_key: str) -> dict:
    """Fetches disease information or returns safe default."""
    for key, data in DISEASE_KNOWLEDGE_BASE.items():
        if key.lower() in disease_key.lower() or data["crop"].lower() in disease_key.lower():
            return data

    return {
        "crop": "Crop",
        "disease_name": disease_key,
        "symptoms": "Leaf spots, chlorosis, or foliar discoloration.",
        "possible_causes": "Pathogen infection or environmental stress.",
        "favourable_conditions": "High relative humidity and leaf wetness.",
        "prevention": "Ensure good field sanitation, air circulation, and crop rotation.",
        "cultural_management": "Prune spotted lower leaves and improve plant spacing.",
        "biological_management": "Apply bio-fungicides like Trichoderma or Neem formulations.",
        "professional_guidance": "Consult a certified local agronomist for field diagnostic confirmation."
    }
