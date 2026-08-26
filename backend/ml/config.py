"""
CropGuard AI - Phase 3 ML Configuration
Centralized configuration for EfficientNet-B0 model training, preprocessing, and inference.
"""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DATA_DIR = DATA_DIR / "processed"
TRAIN_DIR = DATA_DIR / "train"
VAL_DIR = DATA_DIR / "validation"
TEST_DIR = DATA_DIR / "test"

ARTIFACTS_DIR = BASE_DIR / "artifacts"
ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

# Hyperparameters
MODEL_NAME = "EfficientNet-B0"
MODEL_VERSION = "1.0.0"
FRAMEWORK = "PyTorch"
IMAGE_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 20
LEARNING_RATE = 1e-3
FINE_TUNE_LR = 1e-4
RANDOM_SEED = 42

# Reproducible Splits
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15

# Initial Supported Classes (9 Classes)
CLASSES = [
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Tomato___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___healthy",
    "Pepper___Bacterial_spot",
    "Pepper___healthy",
]

NUM_CLASSES = len(CLASSES)

# Mapping from raw class names to user-friendly Display Names & Crops
CLASS_METADATA = {
    "Tomato___Early_blight": {"crop": "Tomato", "disease": "Early Blight", "severity": "Moderate", "risk": "Medium"},
    "Tomato___Late_blight": {"crop": "Tomato", "disease": "Late Blight", "severity": "High", "risk": "High"},
    "Tomato___Leaf_Mold": {"crop": "Tomato", "disease": "Leaf Mold", "severity": "Low", "risk": "Low"},
    "Tomato___healthy": {"crop": "Tomato", "disease": "Healthy", "severity": "None", "risk": "Low"},
    "Potato___Early_blight": {"crop": "Potato", "disease": "Early Blight", "severity": "Moderate", "risk": "Medium"},
    "Potato___Late_blight": {"crop": "Potato", "disease": "Late Blight", "severity": "High", "risk": "High"},
    "Potato___healthy": {"crop": "Potato", "disease": "Healthy", "severity": "None", "risk": "Low"},
    "Pepper___Bacterial_spot": {"crop": "Pepper", "disease": "Bacterial Spot", "severity": "High", "risk": "High"},
    "Pepper___healthy": {"crop": "Pepper", "disease": "Healthy", "severity": "None", "risk": "Low"},
}

MODEL_FILE = ARTIFACTS_DIR / "cropguard_efficientnet_b0_v1.pt"
CLASS_NAMES_FILE = ARTIFACTS_DIR / "class_names.json"
METADATA_FILE = ARTIFACTS_DIR / "model_metadata.json"
METRICS_FILE = ARTIFACTS_DIR / "metrics.json"
CLASSIFICATION_REPORT_FILE = ARTIFACTS_DIR / "classification_report.csv"
CONFUSION_MATRIX_FILE = ARTIFACTS_DIR / "confusion_matrix.png"
TRAINING_LOSS_FILE = ARTIFACTS_DIR / "training_loss.png"
TRAINING_ACCURACY_FILE = ARTIFACTS_DIR / "training_accuracy.png"
