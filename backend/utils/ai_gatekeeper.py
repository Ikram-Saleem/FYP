"""
ai_gatekeeper.py
----------------
AI-powered image validation using CLIP (Contrastive Language-Image Pre-training).
Ensures only bridge images reach the OpenCV HSV detection pipeline.

This gatekeeper uses zero-shot classification to validate that uploaded images
are actually bridge images, rejecting cars, people, nature scenery, etc.
"""

from PIL import Image
from io import BytesIO
from transformers import pipeline

# Load CLIP zero-shot classification pipeline once at module startup
# This reduces latency on subsequent calls
classifier = None


def load_classifier():
    """Initialize the CLIP classifier pipeline."""
    global classifier
    if classifier is None:
        classifier = pipeline(
            "zero-shot-image-classification",
            model="openai/clip-vit-base-patch32"
        )
    return classifier


def validate_bridge_image(image_bytes: bytes) -> dict:
    """
    Validate that an image is of a bridge using CLIP zero-shot classification.

    Uses candidate labels to classify the image content. If the top prediction
    is NOT "a steel bridge", the image is rejected.

    Parameters
    ----------
    image_bytes : bytes
        Raw image bytes from the uploaded file.

    Returns
    -------
    dict
        {
            "is_bridge": bool,
            "top_label": str,
            "top_score": float,
            "all_scores": dict
        }

    Raises
    ------
    ValueError
        If the image cannot be decoded or CLIP inference fails.
    """

    # ── Decode image from bytes ──────────────────────────────────────────────
    try:
        image = Image.open(BytesIO(image_bytes)).convert("RGB")
    except Exception as exc:
        raise ValueError(f"Could not decode image for gatekeeper validation: {str(exc)}")

    # ── Candidate labels for zero-shot classification ────────────────────────
    candidate_labels = [
        "a steel bridge",
        "a car or truck",
        "a person",
        "a brick wall",
        "nature scenery",
    ]

    # ── Run CLIP classification ──────────────────────────────────────────────
    try:
        clf = load_classifier()
        predictions = clf(image, candidate_labels)
    except Exception as exc:
        raise ValueError(f"CLIP gatekeeper inference failed: {str(exc)}")

    # ── Parse predictions ────────────────────────────────────────────────────
    # predictions is a list of dicts: [{"score": float, "label": str}, ...]
    # sorted by score descending
    top_result = predictions[0]
    top_label = top_result["label"]
    top_score = top_result["score"]

    # ── Build full scores dictionary ─────────────────────────────────────────
    all_scores = {pred["label"]: pred["score"] for pred in predictions}

    # ── Determine if image is a bridge ───────────────────────────────────────
    is_bridge = top_label.lower() == "a steel bridge"

    return {
        "is_bridge": is_bridge,
        "top_label": top_label,
        "top_score": float(top_score),
        "all_scores": all_scores,
    }
