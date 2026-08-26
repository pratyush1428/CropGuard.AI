"""
CropGuard AI - Pydantic Schemas & DTOs (Advanced Farm Intelligence)
"""
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class AlternativePrediction(BaseModel):
    disease: str
    confidence: float


class RecommendationAction(BaseModel):
    id: str
    category: str
    title_key: str
    description_key: str
    urgency: str
    default_en_title: str
    default_en_desc: str


class PredictionResponse(BaseModel):
    crop: str
    disease: str
    confidence: float
    confidence_level: str
    severity: str                       # Legacy text severity
    severity_percent: float = 37.0     # 0-100%
    severity_level: str = "moderate"   # healthy, low, moderate, high, severe
    scan_type: str = "quick"           # quick, advanced
    risk_level: str
    alternatives: List[AlternativePrediction] = []
    prediction_provider: str
    model_name: str
    model_version: str
    inference_time_ms: int
    gradcam_heatmap_url: Optional[str] = None
    is_low_confidence: bool = False
    is_unsupported_image: bool = False
    weather_risk: Optional[str] = None
    recommendations: List[RecommendationAction] = []
    diagnosis_id: Optional[int] = None


class ModelStatusResponse(BaseModel):
    provider: str
    model_loaded: bool
    model_name: str
    model_version: str
    number_of_classes: int
    is_fallback_active: bool
    provider_status_text: str


class ClassMetric(BaseModel):
    class_name: str = Field(..., alias="class")
    precision: float
    recall: float
    f1: float
    support: int


class ModelMetricsResponse(BaseModel):
    model_name: str
    model_version: str
    framework: str
    image_size: int
    number_of_classes: int
    dataset: str
    test_accuracy: Optional[float] = None
    macro_precision: Optional[float] = None
    macro_recall: Optional[float] = None
    macro_f1: Optional[float] = None
    weighted_f1: Optional[float] = None
    total_test_samples: Optional[int] = None
    confusion_matrix_url: Optional[str] = None
    training_loss_url: Optional[str] = None
    training_accuracy_url: Optional[str] = None
    class_metrics: List[Dict[str, Any]] = []
    limitations: List[str] = []


class DiagnosisRecord(BaseModel):
    id: int
    crop: str
    disease: str
    confidence: float
    confidence_level: str
    severity: str
    severity_percent: Optional[float] = 37.0
    severity_level: Optional[str] = "moderate"
    scan_type: Optional[str] = "quick"
    risk_level: str
    prediction_provider: str
    model_name: str
    model_version: str
    inference_time_ms: int
    location: Optional[str] = "Ranipet, Tamil Nadu, India"
    weather_temp: Optional[float] = 29.0
    weather_humidity: Optional[float] = 72.0
    soil_moisture_pct: Optional[float] = 24.0
    created_at: datetime

    class Config:
        from_attributes = True


class AlertRecord(BaseModel):
    id: int
    crop: str
    disease: str
    location: str
    alert_type: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class WeatherResponse(BaseModel):
    location: str
    country: str
    state: str
    district: str
    city: str
    temperature_c: float
    humidity_pct: float
    rainfall_mm: float
    wind_speed_kmh: float
    pressure_hpa: float
    uv_index: int
    cloud_cover_pct: float
    condition: str
    last_updated: str
    data_source: str


class SoilMoistureCreate(BaseModel):
    value_pct: float = Field(..., ge=0.0, le=100.0)
    location: Optional[str] = "Ranipet, Tamil Nadu"
    source: Optional[str] = "User Entered"


class SoilMoistureResponse(BaseModel):
    id: int
    value_pct: float
    status: str
    source: str
    location: str
    recommendation: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class IoTSensorReadingCreate(BaseModel):
    farm_id: Optional[str] = "FARM-RANIPET-01"
    device_id: Optional[str] = "ESP32-GATEWAY-01"
    soil_moisture: float = Field(..., ge=0.0, le=100.0)
    temperature: float = Field(..., ge=-10.0, le=60.0)
    humidity: float = Field(..., ge=0.0, le=100.0)
    leaf_wetness: float = Field(..., ge=0.0, le=100.0)
    water_level: float = Field(..., ge=0.0, le=100.0)
    source: Optional[str] = "manual"  # demo, manual, iot_device


class IoTSensorReadingResponse(BaseModel):
    id: int
    farm_id: str
    device_id: str
    timestamp: datetime
    soil_moisture: float
    temperature: float
    humidity: float
    leaf_wetness: float
    water_level: float
    source: str
    advisories: List[str] = []

    class Config:
        from_attributes = True


class CropTimelineItem(BaseModel):
    id: int
    scan_id: Optional[int]
    farm_id: str
    crop: str
    field_group: str
    date: datetime
    disease: str
    confidence: float
    severity_percent: float
    severity_level: str
    risk: str
    scan_type: str
    treatment_applied: Optional[str]
    environment_context: Optional[str]

    class Config:
        from_attributes = True


class CropSuitabilityItem(BaseModel):
    crop: str
    suitability_score: float
    suitability_status: str
    best_season: str
    preferred_temp_range: str
    preferred_moisture_range: str
    soil_type: str
    water_requirement: str
    growing_duration_days: str
    recommendation_reason: str


class ScanComparisonResponse(BaseModel):
    previous_scan: Optional[CropTimelineItem] = None
    current_scan: Optional[CropTimelineItem] = None
    severity_change_pts: float
    status: str  # Improving, Stable, Worsening, Insufficient Data
    wording: str


class TreatmentProductSchema(BaseModel):
    id: int
    product_name: str
    active_ingredient: str
    crop: str
    target_disease: str
    category: str
    region: str
    label_rate: float
    rate_unit: str
    maximum_rate: Optional[float] = None
    application_method: str
    safety_notes: str
    compatibility_status: str
    source: str

    class Config:
        from_attributes = True


class TreatmentCalculateRequest(BaseModel):
    product_id: Optional[int] = None
    crop: str
    disease: str
    area: float = Field(..., gt=0.0)
    area_unit: str = "Acres"
    user_product_name: Optional[str] = None
    user_active_ingredient: Optional[str] = None
    user_label_rate: Optional[float] = None
    user_rate_unit: Optional[str] = None


class TreatmentCalculateResponse(BaseModel):
    selected_area: float
    area_unit: str
    product_name: str
    active_ingredient: str
    label_rate: float
    rate_unit: str
    calculated_quantity: float
    quantity_unit: str
    source_label: str
    compatibility_status: str
    safety_warning: str


class TreatmentPlanSaveRequest(BaseModel):
    diagnosis_id: Optional[int] = None
    crop: str
    disease: str
    product_name: str
    active_ingredient: str
    area: float
    area_unit: str
    label_rate: float
    rate_unit: str
    calculated_quantity: float
    quantity_unit: str
    source: str


class TreatmentPlanResponse(BaseModel):
    id: int
    diagnosis_id: Optional[int]
    crop: str
    disease: str
    product_name: str
    active_ingredient: str
    area: float
    area_unit: str
    label_rate: float
    rate_unit: str
    calculated_quantity: float
    quantity_unit: str
    source: str
    created_at: datetime

    class Config:
        from_attributes = True


class EarlyWarningDayForecast(BaseModel):
    day_number: int
    date_str: str
    risk_level: str
    predicted_temp: float
    predicted_humidity: float
    predicted_rainfall: float
    leaf_wetness_risk: str
    advisory: str


class EarlyWarningForecastResponse(BaseModel):
    location: str
    current_overall_risk: str
    five_day_forecast: List[EarlyWarningDayForecast]
    active_warnings: List[str]


class FarmHealthScoreResponse(BaseModel):
    farm_id: str
    health_score: float
    health_status: str
    factors: List[Dict[str, Any]]
    explanation: str


class AdminDistrictStats(BaseModel):
    district: str
    total_cases: int
    tomato_early_blight_cases: int
    potato_late_blight_cases: int
    high_risk_cases: int
    trend_status: str


class AdminOutbreakTrendItem(BaseModel):
    period: str
    case_count: int
    high_risk_count: int


class AdminHighRiskZone(BaseModel):
    district: str
    risk_level: str
    active_outbreak_disease: str
    affected_farmers_count: int
    recommendation: str


class SyncPayloadItem(BaseModel):
    client_record_id: str
    payload_type: str
    payload_json: str


class SyncBatchRequest(BaseModel):
    items: List[SyncPayloadItem]


class SyncBatchResponse(BaseModel):
    synced_count: int
    failed_count: int
    status: str
