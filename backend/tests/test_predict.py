"""
CropGuard AI - Backend PyTest Suite: Predict Endpoint
"""
import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient

from backend.app.main import app

client = TestClient(app)

def create_dummy_leaf_image(color=(40, 160, 40), format="JPEG") -> bytes:
    img = Image.new("RGB", (224, 224), color=color)
    buf = io.BytesIO()
    img.save(buf, format=format)
    return buf.getvalue()


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data


def test_predict_valid_image():
    img_bytes = create_dummy_leaf_image()
    files = {"file": ("leaf.jpg", img_bytes, "image/jpeg")}
    response = client.post("/api/predict", files=files)
    
    assert response.status_code == 200
    data = response.json()
    assert "crop" in data
    assert "disease" in data
    assert "confidence" in data
    assert "prediction_provider" in data
    assert "inference_time_ms" in data
    assert "alternatives" in data
    assert len(data["alternatives"]) >= 1


def test_predict_invalid_extension():
    files = {"file": ("script.sh", b"echo 123", "text/plain")}
    response = client.post("/api/predict", files=files)
    assert response.status_code == 400
    assert "Unsupported file extension" in response.json()["detail"]


def test_predict_corrupted_image():
    files = {"file": ("corrupt.jpg", b"NOT_AN_IMAGE_DATA", "image/jpeg")}
    response = client.post("/api/predict", files=files)
    assert response.status_code == 400
