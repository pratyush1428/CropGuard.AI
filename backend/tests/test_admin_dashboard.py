"""
CropGuard AI - Backend PyTest Suite: Agricultural Officer Admin Dashboard
"""
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_admin_district_stats():
    res = client.get("/api/admin/district-stats")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 2
    assert "district" in data[0]


def test_admin_outbreak_trends():
    res = client.get("/api/admin/outbreak-trends")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 3


def test_admin_high_risk_zones():
    res = client.get("/api/admin/high-risk-zones")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 1
