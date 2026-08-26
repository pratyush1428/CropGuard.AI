"""
CropGuard AI - Database Models (Advanced Farm Intelligence Upgrade)
"""
from datetime import datetime
from sqlalchemy import Column, DateTime, Float, Integer, String, Text, Boolean, ForeignKey
from backend.app.database import Base

class Diagnosis(Base):
    __tablename__ = "diagnoses"

    id = Column(Integer, primary_key=True, index=True)
    image_filename = Column(String, nullable=True)
    crop = Column(String, index=True)
    disease = Column(String, index=True)
    confidence = Column(Float)
    confidence_level = Column(String)  # high, moderate, low
    severity = Column(String)          # High, Moderate, Low, None (Legacy text)
    severity_percent = Column(Float, default=37.0)  # 0-100%
    severity_level = Column(String, default="moderate")  # healthy, low, moderate, high, severe
    scan_type = Column(String, default="quick")     # quick, advanced
    risk_level = Column(String)        # High, Medium, Low
    weather_risk = Column(String, nullable=True)
    location = Column(String, default="Ranipet, Tamil Nadu, India")
    weather_temp = Column(Float, nullable=True, default=29.0)
    weather_humidity = Column(Float, nullable=True, default=72.0)
    soil_moisture_pct = Column(Float, nullable=True, default=24.0)
    treatment_applied = Column(String, nullable=True)
    follow_up_date = Column(DateTime, nullable=True)
    recommendations_json = Column(Text, nullable=True)
    prediction_provider = Column(String, default="model")
    model_name = Column(String, default="EfficientNet-B0")
    model_version = Column(String, default="1.0.0")
    inference_time_ms = Column(Integer, default=50)
    created_at = Column(DateTime, default=datetime.utcnow)


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    crop = Column(String)
    disease = Column(String)
    location = Column(String, default="Regional Outbreak Monitor")
    alert_type = Column(String)  # repeated_occurrence, weather_warning, regional_hotspot, severity_increasing, follow_up_due
    message = Column(Text)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class SoilMoistureReading(Base):
    __tablename__ = "soil_moisture_readings"

    id = Column(Integer, primary_key=True, index=True)
    value_pct = Column(Float)
    status = Column(String)  # Very Dry, Dry, Optimal, Wet, Very Wet
    source = Column(String, default="User Entered")  # User Entered, Sensor, Estimated, Demo
    location = Column(String, default="Ranipet, Tamil Nadu")
    created_at = Column(DateTime, default=datetime.utcnow)


class IoTSensorReading(Base):
    __tablename__ = "iot_sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(String, default="FARM-RANIPET-01", index=True)
    device_id = Column(String, default="ESP32-GATEWAY-01")
    timestamp = Column(DateTime, default=datetime.utcnow)
    soil_moisture = Column(Float, default=41.0)
    temperature = Column(Float, default=29.0)
    humidity = Column(Float, default=72.0)
    leaf_wetness = Column(Float, default=65.0)  # 0-100%
    water_level = Column(Float, default=80.0)   # 0-100%
    source = Column(String, default="demo")     # demo, manual, iot_device


class CropTimelineRecord(Base):
    __tablename__ = "crop_timeline"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, nullable=True)
    farm_id = Column(String, default="FARM-RANIPET-01", index=True)
    crop = Column(String)
    field_group = Column(String, default="North Field")
    date = Column(DateTime, default=datetime.utcnow)
    disease = Column(String)
    confidence = Column(Float)
    severity_percent = Column(Float)
    severity_level = Column(String)
    risk = Column(String)
    scan_type = Column(String, default="quick")
    treatment_applied = Column(String, nullable=True)
    environment_context = Column(Text, nullable=True)


class SyncQueueItem(Base):
    __tablename__ = "sync_queue"

    id = Column(Integer, primary_key=True, index=True)
    client_record_id = Column(String)
    payload_type = Column(String)  # diagnosis, iot_reading, treatment, timeline
    payload_json = Column(Text)
    status = Column(String, default="pending")  # pending, synced, failed
    created_at = Column(DateTime, default=datetime.utcnow)


class DiseaseTreatmentProduct(Base):
    __tablename__ = "treatment_products"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, index=True)
    active_ingredient = Column(String)
    crop = Column(String, index=True)
    target_disease = Column(String, index=True)
    category = Column(String, default="Chemical")
    region = Column(String, default="India")
    label_rate = Column(Float)
    rate_unit = Column(String)
    maximum_rate = Column(Float, nullable=True)
    application_method = Column(String, default="Foliar Spray")
    safety_notes = Column(Text)
    compatibility_status = Column(String, default="Verified Compatible")
    source = Column(String, default="Verified Label Database")


class SavedTreatmentPlan(Base):
    __tablename__ = "saved_treatment_plans"

    id = Column(Integer, primary_key=True, index=True)
    diagnosis_id = Column(Integer, nullable=True)
    crop = Column(String)
    disease = Column(String)
    product_name = Column(String)
    active_ingredient = Column(String)
    area = Column(Float)
    area_unit = Column(String)
    label_rate = Column(Float)
    rate_unit = Column(String)
    calculated_quantity = Column(Float)
    quantity_unit = Column(String)
    source = Column(String, default="verified_database")
    created_at = Column(DateTime, default=datetime.utcnow)
