"""
CropGuard AI - Agricultural Officer / Admin Dashboard Router
GET /api/admin/district-stats
GET /api/admin/outbreak-trends
GET /api/admin/high-risk-zones
GET /api/admin/farmer-reports
"""
from typing import List, Dict, Any
from fastapi import APIRouter
from backend.app.schemas import AdminDistrictStats, AdminHighRiskZone, AdminOutbreakTrendItem
from backend.app.services.regional_risk_service import (
    get_anonymized_farmer_reports, get_district_disease_stats,
    get_high_risk_zones, get_outbreak_trends
)

router = APIRouter(prefix="/admin", tags=["Agricultural Officer Admin View"])


@router.get("/district-stats", response_model=List[AdminDistrictStats])
def get_district_stats():
    return get_district_disease_stats()


@router.get("/outbreak-trends", response_model=List[AdminOutbreakTrendItem])
def get_trends():
    return get_outbreak_trends()


@router.get("/high-risk-zones", response_model=List[AdminHighRiskZone])
def get_risk_zones():
    return get_high_risk_zones()


@router.get("/farmer-reports", response_model=List[Dict[str, Any]])
def get_farmer_reports():
    return get_anonymized_farmer_reports()
