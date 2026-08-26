"""
CropGuard AI - Backend PyTest Suite: Weather & Soil Moisture
"""
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_weather_location_endpoint():
    response = client.get("/api/weather?country=India&state=Tamil+Nadu&district=Ranipet&city=Ranipet")
    assert response.status_code == 200
    data = response.json()
    assert "Ranipet" in data["location"]
    assert "temperature_c" in data
    assert "humidity_pct" in data
    assert "data_source" in data


def test_soil_moisture_get_and_post():
    # GET latest
    res_get = client.get("/api/soil-moisture")
    assert res_get.status_code == 200
    assert "value_pct" in res_get.json()

    # POST new user reading
    res_post = client.post("/api/soil-moisture", json={"value_pct": 34.0, "location": "Ranipet Field B", "source": "User Entered"})
    assert res_post.status_code == 200
    data = res_post.json()
    assert data["value_pct"] == 34.0
    assert data["status"] == "Optimal"
    assert data["source"] == "User Entered"
