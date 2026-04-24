"""
rust_detector.py
----------------
Core rust detection logic using HSV color thresholding and morphological operations.
Based on the detection algorithm developed in code2.ipynb.
"""

import cv2
import numpy as np
import base64


def detect_rust(image_bytes: bytes) -> dict:
    """
    Detect rust regions in a bridge image using HSV thresholding.

    Algorithm:
    1. Decode the uploaded image bytes into a NumPy array.
    2. Convert the image from BGR to HSV color space.
    3. Apply two HSV threshold ranges to capture the full rust color spectrum:
       - Range 1: Hue 0–10 (deep orange-red rust)
       - Range 2: Hue 10–25 (light orange-brown rust)
    4. Combine both masks using bitwise OR.
    5. Apply morphological CLOSE then OPEN operations to remove noise and fill gaps.
    6. Calculate rust percentage = (rust pixels / total pixels) * 100.
    7. Generate a red-highlighted overlay image.

    Parameters
    ----------
    image_bytes : bytes
        Raw image bytes from the uploaded file.

    Returns
    -------
    dict
        {
            rust_percentage: float,
            severity_level: "Low" | "Moderate" | "High",
            processed_image: base64 encoded PNG string
        }
    """

    # ── Step 1: Decode image from bytes ──────────────────────────────────────
    nparr = np.frombuffer(image_bytes, np.uint8)
    image_bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if image_bgr is None:
        raise ValueError("Could not decode image. Please upload a valid image file.")

    # ── Step 2: Convert BGR → HSV ─────────────────────────────────────────────
    hsv = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2HSV)

    # ── Step 3: Define TWO HSV Rust Ranges ───────────────────────────────────
    # Why two ranges?
    # Rust spans a wide hue band in HSV space.
    # Range 1 captures deep red-orange rust (hue 0–10).
    # Range 2 captures lighter brown-orange rust (hue 10–25).
    # Using a single range would miss one portion of the rust spectrum.

    lower_rust1 = np.array([0, 50, 50])
    upper_rust1 = np.array([10, 255, 255])

    lower_rust2 = np.array([10, 50, 50])
    upper_rust2 = np.array([25, 255, 255])

    mask1 = cv2.inRange(hsv, lower_rust1, upper_rust1)
    mask2 = cv2.inRange(hsv, lower_rust2, upper_rust2)

    # ── Step 4: Combine masks ─────────────────────────────────────────────────
    rust_mask = cv2.bitwise_or(mask1, mask2)

    # ── Step 5: Morphological Cleanup ────────────────────────────────────────
    # MORPH_CLOSE fills small holes/gaps within rust blobs.
    # MORPH_OPEN removes small isolated noise pixels outside rust areas.
    kernel = np.ones((5, 5), np.uint8)
    rust_mask = cv2.morphologyEx(rust_mask, cv2.MORPH_CLOSE, kernel)
    rust_mask = cv2.morphologyEx(rust_mask, cv2.MORPH_OPEN, kernel)

    # ── Step 6: Calculate Rust Percentage ────────────────────────────────────
    rust_pixels = int(np.count_nonzero(rust_mask))
    total_pixels = rust_mask.size
    rust_percentage = (rust_pixels / total_pixels) * 100

    # ── Step 7: Severity Classification ──────────────────────────────────────
    if rust_percentage < 10:
        severity_level = "Low"
    elif rust_percentage < 25:
        severity_level = "Moderate"
    else:
        severity_level = "High"

    # ── Step 8: Generate Highlighted Overlay ─────────────────────────────────
    # Create a red-colored mask overlay on the original image.
    colored_mask = np.zeros_like(image_bgr)
    # Apply bright red (BGR: 0,0,255) where rust is detected
    colored_mask[rust_mask == 255] = (0, 0, 255)

    # Blend original image with colored rust mask (alpha = 0.5 for visibility)
    overlay = cv2.addWeighted(image_bgr, 1.0, colored_mask, 0.5, 0)

    # ── Step 9: Encode processed image to base64 PNG ─────────────────────────
    _, buffer = cv2.imencode(".png", overlay)
    processed_image_b64 = base64.b64encode(buffer).decode("utf-8")

    return {
        "rust_percentage": round(float(rust_percentage), 2),
        "severity_level": severity_level,
        "processed_image": processed_image_b64,
    }
