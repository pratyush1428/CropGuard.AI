"""
CropGuard AI - Prediction Provider Interface
Abstract class defining the prediction contract.
"""
from abc import ABC, abstractmethod
from typing import Any, Dict
from PIL import Image

class PredictionProvider(ABC):
    @abstractmethod
    def predict(self, pil_image: Image.Image) -> Dict[str, Any]:
        """Runs image prediction and returns structured result dictionary."""
        pass
