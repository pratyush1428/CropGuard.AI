"""
CropGuard AI - ML Preprocessing Pipeline
"""
import numpy as np
from PIL import Image

try:
    import torch
    from torchvision import transforms
    HAS_TORCH = True
except Exception:
    HAS_TORCH = False

IMAGE_SIZE = 224
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def get_train_transforms():
    if not HAS_TORCH:
        return None
    return transforms.Compose([
        transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=15),
        transforms.ColorJitter(brightness=0.1, contrast=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])


def get_eval_transforms():
    if not HAS_TORCH:
        return None
    return transforms.Compose([
        transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])


def preprocess_image_pil(image: Image.Image) -> Image.Image:
    """Standardizes input PIL image to 224x224 RGB."""
    if image.mode != "RGB":
        image = image.convert("RGB")
    return image.resize((IMAGE_SIZE, IMAGE_SIZE), Image.Resampling.BILINEAR)


def preprocess_image_tensor(image: Image.Image):
    """Preprocesses a PIL image into a normalized float tensor ready for model inference."""
    image_rgb = preprocess_image_pil(image)
    if HAS_TORCH:
        transform = get_eval_transforms()
        tensor = transform(image_rgb).unsqueeze(0)  # Shape: [1, 3, 224, 224]
        return tensor
    else:
        # Fallback numpy array shape [1, 3, 224, 224]
        arr = np.array(image_rgb, dtype=np.float32) / 255.0
        arr = (arr - np.array(IMAGENET_MEAN)) / np.array(IMAGENET_STD)
        arr = np.transpose(arr, (2, 0, 1))
        return np.expand_dims(arr, axis=0)
