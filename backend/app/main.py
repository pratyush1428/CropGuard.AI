"""
🌱 CropGuard AI - FastAPI Application Entry Point
Explainable Multilingual AI Crop Decision Support & Advanced Farm Intelligence System
"""
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

from backend.app.config import settings
from backend.app.database import init_db
from backend.app.routers import (
    admin_dashboard, alerts, analytics, crop_suitability, diagnoses,
    early_warning, farm, iot, model, predict, riko_chat, soil_moisture, sync,
    timeline, treatments, weather
)
from backend.ml.inference import get_inference_engine

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Adds standard security headers to every outgoing API response."""
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(self), microphone=(), geolocation=()"
        response.headers["Content-Security-Policy"] = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://*.vercel.app"
        return response


@asynccontextmanager
async def lifespan(app: FastAPI):
    logging.info("Initializing CropGuard AI Database...")
    init_db()
    
    logging.info("Initializing ML Model Engine...")
    try:
        engine = get_inference_engine()
        logging.info(f"Model Engine initialized. Loaded status: {engine.is_loaded}")
    except Exception as err:
        logging.warning(f"Model engine initialization notice: {err}. Mock fallback is active.")

    yield
    logging.info("Shutting down CropGuard AI service...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="See the Disease. Save the Crop. AI Crop Health Decision Support System.",
    lifespan=lifespan
)

# Custom Security Headers Middleware
app.add_middleware(SecurityHeadersMiddleware)

# Explicit CORS configuration avoiding production wildcards
ALLOWED_ORIGINS = [
    "http://127.0.0.1:3000",
    "http://localhost:3000",
    "http://127.0.0.1:8000",
    "http://localhost:8000",
    "https://*.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(predict.router, prefix=settings.API_PREFIX)
app.include_router(model.router, prefix=settings.API_PREFIX)
app.include_router(diagnoses.router, prefix=settings.API_PREFIX)
app.include_router(analytics.router, prefix=settings.API_PREFIX)
app.include_router(alerts.router, prefix=settings.API_PREFIX)
app.include_router(weather.router, prefix=settings.API_PREFIX)
app.include_router(soil_moisture.router, prefix=settings.API_PREFIX)
app.include_router(crop_suitability.router, prefix=settings.API_PREFIX)
app.include_router(treatments.router, prefix=settings.API_PREFIX)

# Advanced Farm Intelligence Routers
app.include_router(iot.router, prefix=settings.API_PREFIX)
app.include_router(timeline.router, prefix=settings.API_PREFIX)
app.include_router(early_warning.router, prefix=settings.API_PREFIX)
app.include_router(farm.router, prefix=settings.API_PREFIX)
app.include_router(admin_dashboard.router, prefix=settings.API_PREFIX)
app.include_router(sync.router, prefix=settings.API_PREFIX)
app.include_router(riko_chat.router, prefix=settings.API_PREFIX)


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "tagline": settings.TAGLINE,
        "version": settings.VERSION,
        "provider": settings.AI_PROVIDER,
        "weather_provider": settings.WEATHER_PROVIDER
    }
