"""
CropGuard AI - IoT Sensor Advisory Engine
Generates crop-specific decision support advisories based on IoT sensor data.
"""
from typing import List

def generate_iot_advisories(
    soil_moisture: float,
    temperature: float,
    humidity: float,
    leaf_wetness: float,
    water_level: float,
    crop: str = "Tomato"
) -> List[str]:
    advisories = []

    # Soil Moisture Advisory
    if soil_moisture < 25.0:
        advisories.append("Soil moisture is low (below 25%) — drip irrigation may be required within 24 hours.")
    elif soil_moisture > 75.0:
        advisories.append("Soil is wet (>75%) — postpone irrigation to prevent root hypoxia and waterlogging.")

    # Leaf Wetness & Humidity Disease Advisory
    if humidity > 70.0 and leaf_wetness > 60.0:
        advisories.append("High relative humidity and prolonged leaf wetness significantly increase fungal disease outbreak risk.")

    # Water Availability Advisory
    if water_level < 30.0:
        advisories.append("Available irrigation water reservoir is low (<30%). Check water supply before initiating deep irrigation.")

    # Heat Stress Advisory
    if temperature > 32.0:
        advisories.append("Ambient air temperature exceeds optimal growth preference — monitor crop heat stress and transpiration.")

    if not advisories:
        advisories.append("Environmental sensor readings are within optimal crop growth parameters.")

    return advisories
