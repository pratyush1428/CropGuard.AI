"""
CropGuard AI - Backend PyTest Suite: Provider Pattern & Fallback
"""
from PIL import Image
from backend.app.services.mock_prediction_service import MockPredictionProvider
from backend.app.services.model_prediction_service import ModelPredictionProvider

def test_mock_provider():
    provider = MockPredictionProvider()
    img = Image.new("RGB", (224, 224), color=(40, 160, 40))
    res = provider.predict(img)
    
    assert res["prediction_provider"] == "mock"
    assert res["crop"] == "Tomato"
    assert res["disease"] == "Early Blight"
    assert res["confidence"] == 0.94
    assert res["gradcam_heatmap_url"].startswith("data:image/png;base64,")


def test_model_provider_fallback():
    provider = ModelPredictionProvider()
    img = Image.new("RGB", (224, 224), color=(40, 160, 40))
    res = provider.predict(img)
    
    assert "crop" in res
    assert "disease" in res
    assert "prediction_provider" in res
    assert "gradcam_heatmap_url" in res
