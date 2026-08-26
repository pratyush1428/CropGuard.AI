"""
CropGuard AI - Mock Prediction Provider
Deterministic Phase 1 & Phase 2 demo prediction provider.
"""
import time
from typing import Any, Dict
from PIL import Image

from backend.app.services.prediction_provider import PredictionProvider
from backend.ml.explainability import (
    generate_demo_heatmap, image_to_base64_data_url, overlay_heatmap_on_image
)

class MockPredictionProvider(PredictionProvider):
    def predict(self, pil_image: Image.Image) -> Dict[str, Any]:
        start_time = time.time()
        
        # Prepare demonstration attention map
        pil_rgb = pil_image.convert("RGB").resize((224, 224))
        heatmap_np = generate_demo_heatmap(224, 224)
        overlay_img = overlay_heatmap_on_image(pil_rgb, heatmap_np)
        gradcam_url = image_to_base64_data_url(overlay_img)
        
        inference_time_ms = int((time.time() - start_time) * 1000) or 45

        return {
            "crop": "Tomato",
            "disease": "Early Blight",
            "raw_class": "Tomato___Early_blight",
            "confidence": 0.940,
            "confidence_level": "high",
            "severity": "Moderate",
            "risk_level": "Medium",
            "alternatives": [
                {"disease": "Tomato - Late Blight", "confidence": 0.035},
                {"disease": "Tomato - Leaf Mold", "confidence": 0.015},
                {"disease": "Tomato - Healthy", "confidence": 0.010}
            ],
            "prediction_provider": "mock",
            "model_name": "EfficientNet-B0 (Demo)",
            "model_version": "1.0.0-demo",
            "inference_time_ms": inference_time_ms,
            "gradcam_heatmap_url": gradcam_url
        }
