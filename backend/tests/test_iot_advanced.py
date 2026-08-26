"""
CropGuard AI - Backend PyTest Suite: IoT Smart Farming Engine
"""
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_iot_latest_endpoint():
    res = client.get("/api/iot/latest?farm_id=FARM-RANIPET-01")
    assert res.status_code == 200
    data = res.json()
    assert "soil_moisture" in data
    assert "temperature" in data
    assert "advisories" in data


def test_iot_post_manual_reading():
    payload = {
        "farm_id": "FARM-RANIPET-01",
        "soil_moisture": 22.0,
        "temperature": 34.0,
        "humidity": 82.0,
        "leaf_wetness": 75.0,
        "water_level": 25.0,
        "source": "manual"
    }
    res = client.post("/api/iot/readings", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["soil_moisture"] == 22.0
    assert data["source"] == "manual"
    assert len(data["advisories"]) >= 2
