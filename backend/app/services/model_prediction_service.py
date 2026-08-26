"""
CropGuard AI - Real Model Prediction Provider
Integrates PyTorch EfficientNet-B0 inference engine with automatic Mock fallback.
"""
import logging
from typing import Any, Dict
from PIL import Image

from backend.app.config import settings
from backend.app.services.mock_prediction_service import MockPredictionProvider
from backend.app.services.prediction_provider import PredictionProvider
from backend.ml.inference import get_inference_engine

class ModelPredictionProvider(PredictionProvider):
    def __init__(self):
        self.mock_fallback = MockPredictionProvider()
        try:
            self.engine = get_inference_engine()
        except Exception as e:
            logging.error(f"Failed to initialize ModelInferenceEngine: {e}")
            self.engine = None

    def predict(self, pil_image: Image.Image) -> Dict[str, Any]:
        """Performs real computer vision inference or falls back to Mock provider on failure."""
        if self.engine is None or not self.engine.is_loaded:
            logging.warning("Real ML model not active or loaded. Falling back to MockPredictionProvider.")
            result = self.mock_fallback.predict(pil_image)
            result["prediction_provider"] = "mock"
            return result

        try:
            result = self.engine.predict(pil_image, top_k=3)
            return result
        except Exception as err:
            logging.error(f"Real model inference error encountered: {err}. Triggering Mock fallback.")
            result = self.mock_fallback.predict(pil_image)
            result["prediction_provider"] = "mock"
            return result


def get_prediction_provider() -> PredictionProvider:
    if settings.AI_PROVIDER.lower() == "mock":
        return MockPredictionProvider()
    return ModelPredictionProvider()
