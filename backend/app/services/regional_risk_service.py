"""
CropGuard AI - Agricultural Officer Regional Analytics Service
Provides aggregated regional disease surveillance, outbreak trends, and high-risk zone detection.
No private farmer personal information is exposed.
"""
from typing import List, Dict, Any
from backend.app.schemas import AdminDistrictStats, AdminOutbreakTrendItem, AdminHighRiskZone

def get_district_disease_stats() -> List[AdminDistrictStats]:
    return [
        AdminDistrictStats(
            district="Ranipet",
            total_cases=59,
            tomato_early_blight_cases=42,
            potato_late_blight_cases=17,
            high_risk_cases=9,
            trend_status="Increasing"
        ),
        AdminDistrictStats(
            district="Vellore",
            total_cases=38,
            tomato_early_blight_cases=24,
            potato_late_blight_cases=14,
            high_risk_cases=4,
            trend_status="Stable"
        ),
        AdminDistrictStats(
            district="Kanchipuram",
            total_cases=22,
            tomato_early_blight_cases=15,
            potato_late_blight_cases=7,
            high_risk_cases=2,
            trend_status="Decreasing"
        ),
        AdminDistrictStats(
            district="Thiruvallur",
            total_cases=45,
            tomato_early_blight_cases=30,
            potato_late_blight_cases=15,
            high_risk_cases=7,
            trend_status="Increasing"
        )
    ]


def get_outbreak_trends() -> List[AdminOutbreakTrendItem]:
    return [
        AdminOutbreakTrendItem(period="Week 1", case_count=12, high_risk_count=2),
        AdminOutbreakTrendItem(period="Week 2", case_count=19, high_risk_count=4),
        AdminOutbreakTrendItem(period="Week 3", case_count=31, high_risk_count=6),
        AdminOutbreakTrendItem(period="Week 4", case_count=44, high_risk_count=9),
        AdminOutbreakTrendItem(period="Week 5", case_count=59, high_risk_count=12)
    ]


def get_high_risk_zones() -> List[AdminHighRiskZone]:
    return [
        AdminHighRiskZone(
            district="Ranipet (North Block)",
            risk_level="High",
            active_outbreak_disease="Tomato Early Blight",
            affected_farmers_count=42,
            recommendation="Issue regional extension advisory for copper bio-spray and fogging."
        ),
        AdminHighRiskZone(
            district="Thiruvallur (East Zone)",
            risk_level="High",
            active_outbreak_disease="Potato Late Blight",
            affected_farmers_count=30,
            recommendation="Deploy field surveillance team for tuber rot inspection."
        )
    ]


def get_anonymized_farmer_reports() -> List[Dict[str, Any]]:
    return [
        {"id": "REP-101", "district": "Ranipet", "crop": "Tomato", "disease": "Early Blight", "severity_percent": 37.0, "risk": "Medium", "date": "2026-08-26"},
        {"id": "REP-102", "district": "Vellore", "crop": "Potato", "disease": "Late Blight", "severity_percent": 62.0, "risk": "High", "date": "2026-08-25"},
        {"id": "REP-103", "district": "Thiruvallur", "crop": "Tomato", "disease": "Leaf Mold", "severity_percent": 18.0, "risk": "Low", "date": "2026-08-24"}
    ]
