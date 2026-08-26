"""
CropGuard AI - Early Warning Engine & 5-Day Environmental Disease Risk Forecast
"""
from datetime import datetime, timedelta
from typing import List
from backend.app.schemas import EarlyWarningDayForecast, EarlyWarningForecastResponse

def generate_5_day_disease_risk_forecast(
    location: str = "Ranipet, Tamil Nadu",
    current_temp: float = 29.0,
    current_humidity: float = 72.0,
    current_rainfall: float = 5.4,
    current_leaf_wetness: float = 65.0
) -> EarlyWarningForecastResponse:
    today = datetime.now()
    
    # 5-day forecast simulation based on weather microclimate trends
    forecast_days = [
        {
            "day_number": 1,
            "delta_days": 0,
            "temp": current_temp,
            "humidity": current_humidity,
            "rainfall": current_rainfall,
            "leaf_wetness": current_leaf_wetness,
            "risk": "Medium",
            "advisory": "Moderate humidity. Perform visual lower leaf inspection."
        },
        {
            "day_number": 2,
            "delta_days": 1,
            "temp": 28.0,
            "humidity": 84.0,
            "rainfall": 12.0,
            "leaf_wetness": 85.0,
            "risk": "High",
            "advisory": "High humidity (84%) and heavy leaf wetness. Avoid overhead sprinkler irrigation."
        },
        {
            "day_number": 3,
            "delta_days": 2,
            "temp": 27.5,
            "humidity": 80.0,
            "rainfall": 8.5,
            "leaf_wetness": 75.0,
            "risk": "High",
            "advisory": "Persistent leaf wetness favours fungal sporangia germination."
        },
        {
            "day_number": 4,
            "delta_days": 3,
            "temp": 30.0,
            "humidity": 68.0,
            "rainfall": 1.0,
            "leaf_wetness": 40.0,
            "risk": "Medium",
            "advisory": "Weather clearing. Prune infected foliage and maintain spacing."
        },
        {
            "day_number": 5,
            "delta_days": 4,
            "temp": 31.5,
            "humidity": 58.0,
            "rainfall": 0.0,
            "leaf_wetness": 20.0,
            "risk": "Low",
            "advisory": "Foliar wetness risk low. Monitor soil moisture levels."
        }
    ]

    five_day = []
    for d in forecast_days:
        date_str = (today + timedelta(days=d["delta_days"])).strftime("%b %d")
        five_day.append(
            EarlyWarningDayForecast(
                day_number=d["day_number"],
                date_str=date_str,
                risk_level=d["risk"],
                predicted_temp=d["temp"],
                predicted_humidity=d["humidity"],
                predicted_rainfall=d["rainfall"],
                leaf_wetness_risk="High" if d["leaf_wetness"] > 60 else "Normal",
                advisory=d["advisory"]
            )
        )

    active_warnings = [
        "⚠ HIGH DISEASE RISK: Humidity, rainfall and leaf-wetness conditions may favour fungal disease development during the next 48 hours.",
        "⚠ SOIL MOISTURE NOTICE: Soil moisture is at 24%. Light irrigation recommended before humidity spike."
    ]

    return EarlyWarningForecastResponse(
        location=location,
        current_overall_risk="Medium",
        five_day_forecast=five_day,
        active_warnings=active_warnings
    )
