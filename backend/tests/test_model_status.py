"""
CropGuard AI - Backend PyTest Suite: Model Status & Metrics
"""
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_get_model_status():
    response = client.get("/api/model/status")
    assert response.status_code == 200
    data = response.json()
    assert "provider" in data
    assert "model_name" in data
    assert data["number_of_classes"] == 9
    assert "provider_status_text" in data


def test_get_model_metrics():
    response = client.get("/api/model/metrics")
    assert response.status_code == 200
    data = response.json()
    assert data["model_name"] == "EfficientNet-B0"
    assert data["number_of_classes"] == 9
    assert "test_accuracy" in data
    assert "macro_f1" in data
