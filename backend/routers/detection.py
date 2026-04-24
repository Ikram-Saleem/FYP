"""
detection.py  –  /detect-rust router
--------------------------------------
Accepts a multipart image upload, validates it with CLIP AI gatekeeper,
runs HSV-based rust detection, and returns rust percentage, severity label,
and a base64 processed image.
"""

from fastapi import APIRouter, File, UploadFile, HTTPException
from pydantic import BaseModel

from utils.ai_gatekeeper import validate_bridge_image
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

    Flow:
    1. Validate file type (JPG, PNG, WEBP, BMP)
    2. Use CLIP AI gatekeeper to confirm the image contains a steel bridge
    3. If not a bridge, reject with 400 error
    4. If it is a bridge, proceed with HSV-based rust detection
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

    # ── AI GATEKEEPER: Validate that image contains a steel bridge ───────────
    try:
        gatekeeper_result = validate_bridge_image(image_bytes)
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Image validation error: {str(exc)}"
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Gatekeeper processing error: {str(exc)}"
        )

    # ── Check gatekeeper result ──────────────────────────────────────────────
    if not gatekeeper_result["is_bridge"]:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Invalid image: This does not appear to be a bridge image. "
                f"Top prediction: '{gatekeeper_result['top_label']}' "
                f"(confidence: {gatekeeper_result['top_score']:.2%}). "
                f"Please upload a clear image of a steel bridge."
            )
        )

    # ── HSV RUST DETECTION: Process the validated bridge image ───────────────
    try:
        result = detect_rust(image_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Detection error: {str(exc)}")

    return DetectionResponse(**result)
