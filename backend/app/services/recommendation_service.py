"""
CropGuard AI - Structured Recommendation Engine
"""
from typing import List
from backend.app.schemas import RecommendationAction

def get_recommendations_for_disease(crop: str, disease: str, severity: str) -> List[RecommendationAction]:
    """Generates structured treatment recommendations."""
    d_lower = disease.lower()
    
    if "healthy" in d_lower:
        return [
            RecommendationAction(
                id="rec_healthy_1",
                category="Prevention",
                title_key="rec_healthy_title_1",
                description_key="rec_healthy_desc_1",
                urgency="Low",
                default_en_title="Maintain Good Cultural Practices",
                default_en_desc="Continue regular drip irrigation, balanced N-P-K fertilization, and weekly leaf inspections."
            ),
            RecommendationAction(
                id="rec_healthy_2",
                category="Monitoring",
                title_key="rec_healthy_title_2",
                description_key="rec_healthy_desc_2",
                urgency="Low",
                default_en_title="Monitor Weather Humidity",
                default_en_desc="Ensure leaves dry quickly after morning dew to prevent fungal spore germination."
            )
        ]

    recs = [
        RecommendationAction(
            id="rec_isolate_1",
            category="Sanitation",
            title_key="rec_isolate_title",
            description_key="rec_isolate_desc",
            urgency="High" if severity == "High" else "Medium",
            default_en_title="Isolate & Prune Infected Leaves",
            default_en_desc="Carefully cut and safely dispose of severely spotted lower leaves to prevent airborne spore spread."
        ),
        RecommendationAction(
            id="rec_airflow_1",
            category="Cultural Control",
            title_key="rec_airflow_title",
            description_key="rec_airflow_desc",
            urgency="Medium",
            default_en_title="Improve Crop Air Circulation",
            default_en_desc="Increase plant spacing and stake tall branches to reduce foliage humidity."
        ),
        RecommendationAction(
            id="rec_bio_1",
            category="Biological Control",
            title_key="rec_bio_title",
            description_key="rec_bio_desc",
            urgency="Medium",
            default_en_title="Apply Organic Bio-Fungicide",
            default_en_desc="Spray Trichoderma viride or Neem bio-formulation (5ml/L water) during cool evening hours."
        )
    ]
    return recs


def generate_recommendations(disease: str, severity: str) -> List[RecommendationAction]:
    return get_recommendations_for_disease("Crop", disease, severity)
