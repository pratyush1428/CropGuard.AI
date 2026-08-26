"""
CropGuard AI - Database Infrastructure & SQLite Migrations
"""
import logging
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

from backend.app.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def run_migrations():
    """Safely adds Phase 3 metadata columns to diagnosis records without wiping database."""
    inspector = inspect(engine)
    if "diagnoses" in inspector.get_table_names():
        columns = [c["name"] for c in inspector.get_columns("diagnoses")]
        with engine.connect() as conn:
            if "prediction_provider" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN prediction_provider VARCHAR DEFAULT 'mock'"))
            if "model_name" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN model_name VARCHAR DEFAULT 'EfficientNet-B0'"))
            if "model_version" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN model_version VARCHAR DEFAULT '1.0.0'"))
            if "inference_time_ms" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN inference_time_ms INTEGER DEFAULT 45"))
            if "location" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN location VARCHAR DEFAULT 'Ranipet, Tamil Nadu, India'"))
            if "weather_temp" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN weather_temp FLOAT DEFAULT 29.0"))
            if "weather_humidity" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN weather_humidity FLOAT DEFAULT 72.0"))
            if "soil_moisture_pct" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN soil_moisture_pct FLOAT DEFAULT 24.0"))
            if "severity_percent" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN severity_percent FLOAT DEFAULT 37.0"))
            if "severity_level" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN severity_level VARCHAR DEFAULT 'moderate'"))
            if "scan_type" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN scan_type VARCHAR DEFAULT 'quick'"))
            if "treatment_applied" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN treatment_applied VARCHAR"))
            if "follow_up_date" not in columns:
                conn.execute(text("ALTER TABLE diagnoses ADD COLUMN follow_up_date DATETIME"))
            conn.commit()


def init_db():
    """Initializes tables and performs non-destructive schema migration."""
    import backend.app.models  # Ensures models are registered in Base.metadata
    Base.metadata.create_all(bind=engine)
    run_migrations()


# Auto-initialize database tables
init_db()
