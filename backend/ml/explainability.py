"""
CropGuard AI - Explainable AI (Grad-CAM Module)
Generates model attention maps using Grad-CAM for EfficientNet-B0 and mock attention maps for demo mode.
"""
import base64
import io
import numpy as np
from PIL import Image
import matplotlib.pyplot as plt
import matplotlib.cm as cm

try:
    import torch
    import torch.nn.functional as F
    HAS_TORCH = True
except Exception:
    HAS_TORCH = False


class GradCAM:
    """Grad-CAM implementation for PyTorch EfficientNet-B0."""
    def __init__(self, model, target_layer=None):
        self.model = model
        self.model.eval()
        self.target_layer = target_layer
        self.gradients = None
        self.activations = None

        if HAS_TORCH and self.target_layer:
            self._register_hooks()

    def _register_hooks(self):
        def forward_hook(module, input, output):
            self.activations = output

        def backward_hook(module, grad_in, grad_out):
            self.gradients = grad_out[0]

        self.target_layer.register_forward_hook(forward_hook)
        self.target_layer.register_full_backward_hook(backward_hook)

    def generate_heatmap(self, input_tensor: "torch.Tensor", class_idx: int = None) -> np.ndarray:
        if not HAS_TORCH or self.gradients is None or self.activations is None:
            return generate_demo_heatmap(224, 224)

        self.model.zero_grad()
        output = self.model(input_tensor)
        if class_idx is None:
            class_idx = output.argmax(dim=1).item()

        score = output[0, class_idx]
        score.backward()

        gradients = self.gradients.data.cpu().numpy()[0]
        activations = self.activations.data.cpu().numpy()[0]

        weights = np.mean(gradients, axis=(1, 2))  # Global average pooling over spatial dimensions
        cam = np.zeros(activations.shape[1:], dtype=np.float32)

        for i, w in enumerate(weights):
            cam += w * activations[i]

        cam = np.maximum(cam, 0)
        if cam.max() > 0:
            cam = cam / cam.max()
        
        # Resize to input tensor size (224x224)
        cam_pil = Image.fromarray(cam).resize((224, 224), Image.Resampling.BILINEAR)
        return np.array(cam_pil)


def generate_demo_heatmap(width: int = 224, height: int = 224) -> np.ndarray:
    """Generates a realistic synthetic leaf lesion heatmap for demonstration mode."""
    x = np.linspace(-2, 2, width)
    y = np.linspace(-2, 2, height)
    xx, yy = np.meshgrid(x, y)
    
    # 2 focal Gaussian spots representing affected leaf lesions
    spot1 = np.exp(-((xx - 0.2)**2 + (yy - 0.1)**2) / 0.3)
    spot2 = np.exp(-((xx + 0.4)**2 + (yy + 0.5)**2) / 0.4)
    
    heatmap = spot1 * 0.8 + spot2 * 0.5
    heatmap = (heatmap - heatmap.min()) / (heatmap.max() - heatmap.min() + 1e-8)
    return heatmap


def overlay_heatmap_on_image(pil_img: Image.Image, heatmap: np.ndarray, alpha: float = 0.5) -> Image.Image:
    """Overlays a 0-1 heatmap onto a PIL image using Jet colormap."""
    pil_rgb = pil_img.convert("RGB").resize((224, 224))
    img_np = np.array(pil_rgb, dtype=np.float32) / 255.0

    try:
        colormap = matplotlib.colormaps["jet"]
    except Exception:
        colormap = plt.get_cmap("jet")
    heatmap_colored = colormap(heatmap)[:, :, :3]  # Drop alpha channel

    blended = (1 - alpha) * img_np + alpha * heatmap_colored
    blended = np.clip(blended * 255, 0, 255).astype(np.uint8)
    return Image.fromarray(blended)


def image_to_base64_data_url(pil_img: Image.Image) -> str:
    """Converts PIL Image to Base64 PNG Data URL."""
    buffered = io.BytesIO()
    pil_img.save(buffered, format="PNG")
    img_b64 = base64.b64encode(buffered.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{img_b64}"
