"""
CropGuard AI - Backend PyTest Suite: Crop Suitability & Cultivation Guides
"""
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_crop_suitability_endpoint():
    response = client.get("/api/crop-suitability?temp=29.0&humidity=72.0&soil_moisture=24.0")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 3
    first_crop = data[0]
    assert "crop" in first_crop
    assert "suitability_status" in first_crop
    assert first_crop["suitability_status"] in ["High", "Medium", "Low"]


def test_cultivation_guide_endpoint():
    response = client.get("/api/cultivation-guide?crop=Tomato")
    assert response.status_code == 200
    data = response.json()
    assert data["crop"] == "Tomato"
    assert "best_sowing_season" in data
    assert "suitable_soil" in data
