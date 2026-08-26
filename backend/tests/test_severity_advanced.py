"""
CropGuard AI - Backend PyTest Suite: Severity Engine & Level Mapping
"""
from backend.app.services.severity_service import calculate_disease_severity, get_severity_actions

def test_severity_calculation_healthy():
    res = calculate_disease_severity("Tomato Healthy")
    assert res["severity_percent"] == 0.0
    assert res["severity_level"] == "healthy"


def test_severity_calculation_early_blight():
    res = calculate_disease_severity("Tomato Early Blight")
    assert res["severity_percent"] == 37.0
    assert res["severity_level"] == "moderate"
    assert len(res["actions"]) >= 2


def test_severity_calculation_late_blight():
    res = calculate_disease_severity("Potato Late Blight")
    assert res["severity_percent"] == 62.0
    assert res["severity_level"] == "high"


def test_severity_actions():
    actions = get_severity_actions("severe")
    assert len(actions) >= 2
    assert "Escalate immediately" in actions[0]
