"""
CropGuard AI Backend Configuration
"""
import os
from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "CropGuard AI"
    TAGLINE: str = "See the Disease. Save the Crop."
    VERSION: str = "3.0.0"
    API_PREFIX: str = "/api"

    # AI Provider: 'model' or 'mock'
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "model")

    # Weather Provider: 'mock' or 'api'
    WEATHER_PROVIDER: str = os.getenv("WEATHER_PROVIDER", "mock")
    WEATHER_API_KEY: str = os.getenv("WEATHER_API_KEY", "")

    # Frontend Origin
    FRONTEND_ORIGIN: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")

    # SQLite Database
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/cropguard.db")

    # Image Upload Validation Limits
    MAX_UPLOAD_SIZE_MB: int = 10
    ALLOWED_EXTENSIONS: set = {"jpg", "jpeg", "png", "webp"}

    class Config:
        case_sensitive = True

settings = Settings()
