"""
CropGuard AI - Dataset Pipeline & Leakage Prevention
"""
import hashlib
import json
import random
from pathlib import Path
from typing import Dict, List, Tuple
from PIL import Image, ImageDraw, ImageFilter

from backend.ml.config import (
    CLASSES, DATA_DIR, RAW_DATA_DIR, RANDOM_SEED,
    TEST_DIR, TEST_RATIO, TRAIN_DIR, TRAIN_RATIO, VAL_DIR, VAL_RATIO
)


def compute_image_hash(image_path: Path) -> str:
    """Computes SHA-256 hash of an image file to detect duplicate images."""
    hasher = hashlib.sha256()
    with open(image_path, "rb") as f:
        while chunk := f.read(8192):
            hasher.update(chunk)
    return hasher.hexdigest()


def generate_synthetic_leaf_dataset(num_samples_per_class: int = 40):
    """Generates synthetic leaf images with disease spot patterns for testing and training when PlantVillage is offline."""
    RAW_DATA_DIR.mkdir(parents=True, exist_ok=True)
    random.seed(RANDOM_SEED)

    class_colors = {
        "Tomato___Early_blight": ((40, 140, 40), (120, 80, 20)),
        "Tomato___Late_blight": ((35, 120, 35), (60, 40, 30)),
        "Tomato___Leaf_Mold": ((50, 160, 50), (180, 180, 50)),
        "Tomato___healthy": ((30, 180, 30), None),
        "Potato___Early_blight": ((45, 130, 45), (100, 70, 20)),
        "Potato___Late_blight": ((30, 110, 30), (50, 30, 20)),
        "Potato___healthy": ((35, 175, 35), None),
        "Pepper___Bacterial_spot": ((55, 165, 55), (30, 30, 30)),
        "Pepper___healthy": ((40, 190, 40), None),
    }

    for cls in CLASSES:
        cls_dir = RAW_DATA_DIR / cls
        cls_dir.mkdir(parents=True, exist_ok=True)

        base_color, spot_color = class_colors.get(cls, ((40, 160, 40), (100, 70, 30)))

        for i in range(num_samples_per_class):
            img = Image.new("RGB", (224, 224), (235, 230, 220)) # Light background
            draw = ImageDraw.Draw(img)

            # Draw green leaf outline
            leaf_pts = [
                (112, 15), (170, 60), (195, 120), (160, 190),
                (112, 210), (64, 190), (29, 120), (54, 60)
            ]
            # Vary color slightly per sample
            r_var = random.randint(-15, 15)
            g_var = random.randint(-15, 15)
            leaf_col = (
                max(0, min(255, base_color[0] + r_var)),
                max(0, min(255, base_color[1] + g_var)),
                max(0, min(255, base_color[2] + r_var)),
            )
            draw.polygon(leaf_pts, fill=leaf_col, outline=(20, 80, 20))

            # Draw leaf veins
            draw.line([(112, 15), (112, 210)], fill=(20, 100, 20), width=3)
            draw.line([(112, 60), (160, 90)], fill=(20, 100, 20), width=2)
            draw.line([(112, 60), (64, 90)], fill=(20, 100, 20), width=2)
            draw.line([(112, 120), (170, 150)], fill=(20, 100, 20), width=2)
            draw.line([(112, 120), (54, 150)], fill=(20, 100, 20), width=2)

            # Draw disease spots if not healthy
            if spot_color:
                num_spots = random.randint(5, 15)
                for _ in range(num_spots):
                    sx = random.randint(60, 160)
                    sy = random.randint(40, 170)
                    srad = random.randint(4, 16)
                    draw.ellipse(
                        [sx - srad, sy - srad, sx + srad, sy + srad],
                        fill=spot_color,
                        outline=(20, 20, 20)
                    )

            img = img.filter(ImageFilter.GaussianBlur(radius=0.5))
            img_path = cls_dir / f"leaf_{i+1:03d}.jpg"
            img.save(img_path, "JPEG", quality=90)


def split_dataset_reproducible() -> Dict[str, int]:
    """
    Performs stratified, leakage-free 70/15/15 dataset splitting with duplicate hash detection.
    """
    if not RAW_DATA_DIR.exists() or not any(RAW_DATA_DIR.iterdir()):
        generate_synthetic_leaf_dataset()

    for split_dir in [TRAIN_DIR, VAL_DIR, TEST_DIR]:
        for cls in CLASSES:
            (split_dir / cls).mkdir(parents=True, exist_ok=True)

    seen_hashes = set()
    duplicates_detected = 0
    total_images_processed = 0

    stats = {"train": 0, "val": 0, "test": 0, "duplicates_removed": 0}

    random.seed(RANDOM_SEED)

    for cls in CLASSES:
        cls_raw_dir = RAW_DATA_DIR / cls
        if not cls_raw_dir.exists():
            continue

        images = list(cls_raw_dir.glob("*.jpg")) + list(cls_raw_dir.glob("*.png"))
        unique_images = []

        for img_path in images:
            h = compute_image_hash(img_path)
            if h in seen_hashes:
                duplicates_detected += 1
                continue
            seen_hashes.add(h)
            unique_images.append(img_path)

        random.shuffle(unique_images)

        n_total = len(unique_images)
        n_train = int(n_total * TRAIN_RATIO)
        n_val = int(n_total * VAL_RATIO)

        train_imgs = unique_images[:n_train]
        val_imgs = unique_images[n_train:n_train + n_val]
        test_imgs = unique_images[n_train + n_val:]

        for img_list, dest_dir in [(train_imgs, TRAIN_DIR), (val_imgs, VAL_DIR), (test_imgs, TEST_DIR)]:
            target_cls_dir = dest_dir / cls
            for img in img_list:
                dest = target_cls_dir / img.name
                dest.write_bytes(img.read_bytes())

        stats["train"] += len(train_imgs)
        stats["val"] += len(val_imgs)
        stats["test"] += len(test_imgs)
        total_images_processed += n_total

    stats["duplicates_removed"] = duplicates_detected
    return stats
