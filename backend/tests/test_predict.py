"""
CropGuard AI - Backend PyTest Suite: Predict Endpoint & Security Audit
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


def test_security_headers():
    response = client.get("/api/health")
    assert response.headers.get("X-Content-Type-Options") == "nosniff"
    assert response.headers.get("X-Frame-Options") == "DENY"
    assert "strict-origin-when-cross-origin" in response.headers.get("Referrer-Policy", "")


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


def test_predict_invalid_mime_type():
    files = {"file": ("fake_leaf.jpg", b"fake binary data", "application/x-msdownload")}
    response = client.post("/api/predict", files=files)
    assert response.status_code == 400


def test_predict_corrupted_image():
    files = {"file": ("corrupt.jpg", b"NOT_AN_IMAGE_DATA", "image/jpeg")}
    response = client.post("/api/predict", files=files)
    assert response.status_code == 400
    assert "Unable to analyze" in response.json()["detail"]


def test_predict_path_traversal_filename():
    img_bytes = create_dummy_leaf_image()
    files = {"file": ("../../../../etc/passwd.jpg", img_bytes, "image/jpeg")}
    response = client.post("/api/predict", files=files)
    assert response.status_code == 200
    data = response.json()
    assert "diagnosis_id" in data


def test_predict_oversized_image():
    oversized_bytes = b"0" * (11 * 1024 * 1024)  # 11MB
    files = {"file": ("oversized.jpg", oversized_bytes, "image/jpeg")}
    response = client.post("/api/predict", files=files)
    assert response.status_code == 400
    assert "exceeds maximum size limit" in response.json()["detail"]
