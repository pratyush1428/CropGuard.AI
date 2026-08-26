"""
CropGuard AI - Backend PyTest Suite: Timeline & Scan Comparison Engine
"""
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_get_farm_timeline():
    res = client.get("/api/timeline/FARM-RANIPET-01")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert "severity_percent" in data[0]


def test_scan_comparison():
    res = client.get("/api/timeline/FARM-RANIPET-01/comparison")
    assert res.status_code == 200
    data = res.json()
    assert "status" in data
    assert "severity_change_pts" in data
    assert "wording" in data
