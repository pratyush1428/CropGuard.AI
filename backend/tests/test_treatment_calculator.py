"""
CropGuard AI - Backend PyTest Suite: Safe Area-Based Treatment Quantity Calculator
"""
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_get_treatments_for_disease():
    res = client.get("/api/diseases/Early%20Blight/treatments?crop=Tomato")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 1
    assert "product_name" in data[0]
    assert "label_rate" in data[0]


def test_calculate_1_5_acres():
    # 1.5 Acres * 500 g/acre = 750 g (0.75 kg)
    payload = {
        "crop": "Tomato",
        "disease": "Early Blight",
        "area": 1.5,
        "area_unit": "Acres"
    }
    res = client.post("/api/treatment/calculate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["selected_area"] == 1.5
    assert data["calculated_quantity"] > 0
    assert "Verified" in data["source_label"] or "User" in data["source_label"]


def test_negative_area_rejection():
    payload = {
        "crop": "Tomato",
        "disease": "Early Blight",
        "area": -1.5,
        "area_unit": "Acres"
    }
    res = client.post("/api/treatment/calculate", json=payload)
    assert res.status_code == 422


def test_user_provided_label_mode():
    payload = {
        "crop": "Tomato",
        "disease": "Early Blight",
        "area": 2.0,
        "area_unit": "Acres",
        "user_product_name": "Custom Bio-Fungicide",
        "user_active_ingredient": "Bacillus Subtilis",
        "user_label_rate": 250.0,
        "user_rate_unit": "ml/acre"
    }
    res = client.post("/api/treatment/calculate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["product_name"] == "Custom Bio-Fungicide"
    assert data["calculated_quantity"] == 500.0  # 2.0 * 250
    assert data["source_label"] == "Based on User-Provided Product Label"
