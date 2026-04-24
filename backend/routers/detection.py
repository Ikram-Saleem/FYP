"""
detection.py  –  /detect-rust router
--------------------------------------
Accepts a multipart image upload, runs HSV-based rust detection,
and returns rust percentage, severity label, and a base64 processed image.
"""

from fastapi import APIRouter, File, UploadFile, HTTPException
from pydantic import BaseModel

from utils.rust_detector import detect_rust

router = APIRouter(prefix="", tags=["Rust Detection"])


class DetectionResponse(BaseModel):
    rust_percentage: float
    severity_level: str       # "Low" | "Moderate" | "High"
    processed_image: str      # base64-encoded PNG


@router.post("/detect-rust", response_model=DetectionResponse)
async def detect_rust_endpoint(file: UploadFile = File(...)):
    """
    POST /detect-rust

    Upload a bridge image (JPG / PNG / WEBP) and receive:
    - rust_percentage  : percentage of image area classified as rust
    - severity_level   : Low (<10 %), Moderate (10–25 %), High (>25 %)
    - processed_image  : original image with red overlay highlighting rust zones (base64 PNG)
    """

    # ── Validate file type ────────────────────────────────────────────────────
    allowed_types = {"image/jpeg", "image/png", "image/webp", "image/bmp"}
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{file.content_type}'. Upload JPG, PNG, BMP, or WEBP.",
        )

    # ── Read file bytes ───────────────────────────────────────────────────────
    image_bytes = await file.read()

    # ── Run detection logic ───────────────────────────────────────────────────
    try:
        result = detect_rust(image_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Detection error: {str(exc)}")

    return DetectionResponse(**result)
